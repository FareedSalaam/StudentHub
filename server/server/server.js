
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

const CANVAS_URL = "https://lbschools.instructure.com";
const PORT = process.env.PORT || 3001;

const allowedOrigins = (
  process.env.ALLOWED_ORIGINS ||
  "http://localhost:8081,http://localhost:19006"
)
  .split(",")
  .map((origin) => origin.trim());

app.disable("x-powered-by");

app.use(
  cors({
    origin(origin, callback) {
      callback(
        null,
        !origin || allowedOrigins.includes(origin)
      );
    },
  })
);

app.use(express.json({ limit: "10kb" }));

app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  next();
});

// Authentication

function requireAuth(req, res, next) {
  const authorization = req.headers.authorization || "";

  if (!authorization.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Canvas access token required.",
    });
  }

  const token = authorization.slice(7).trim();

  if (!token) {
    return res.status(401).json({
      error: "Invalid access token.",
    });
  }

  req.canvasToken = token;
  next();
}

// Canvas API requests

async function canvasRequest(url, token) {
  const parsedUrl = new URL(url);

  if (
    parsedUrl.origin !== CANVAS_URL ||
    !parsedUrl.pathname.startsWith("/api/v1/")
  ) {
    throw new Error("Invalid Canvas API URL.");
  }

  const response = await fetch(parsedUrl.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },

    redirect: "error",

    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    const error = new Error(
      `Canvas returned HTTP ${response.status}`
    );

    error.status = response.status;
    throw error;
  }

  return response;
}

async function canvasGet(path, token) {
  const response = await canvasRequest(
    `${CANVAS_URL}/api/v1${path}`,
    token
  );

  return response.json();
}

// Retrieve all pages of a Canvas API collection

async function canvasGetAll(path, token) {
  let nextUrl = `${CANVAS_URL}/api/v1${path}`;

  const results = [];
  const visited = new Set();

  while (nextUrl) {
    if (visited.has(nextUrl)) {
      throw new Error("Repeated Canvas pagination URL.");
    }

    if (visited.size >= 100) {
      throw new Error("Canvas pagination limit exceeded.");
    }

    visited.add(nextUrl);

    const response = await canvasRequest(nextUrl, token);
    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Unexpected Canvas response.");
    }

    results.push(...data);

    const linkHeader = response.headers.get("link") || "";

    const nextLink = linkHeader.match(
      /<([^>]+)>\s*;\s*rel="?next"?/i
    );

    nextUrl = nextLink
      ? new URL(nextLink[1], nextUrl).toString()
      : null;
  }

  return results;
}

// Error handling

function handleError(res, error) {
  if (error.status === 401) {
    return res.status(401).json({
      error: "Invalid or expired Canvas access token.",
    });
  }

  if (error.status === 403) {
    return res.status(403).json({
      error: "Canvas denied access.",
    });
  }

  if (error.status === 429) {
    return res.status(429).json({
      error: "Too many requests. Please try again later.",
    });
  }

  return res.status(502).json({
    error: "Unable to retrieve Canvas information.",
  });
}

// Active student courses

async function getStudentCourses(token) {
  const courses = await canvasGetAll(
    "/courses?enrollment_state=active&enrollment_type=student&per_page=100",
    token
  );

  return courses.filter(
    (course) => course.id && course.name
  );
}

// Backend health

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    message: "StudentHub backend is running.",
  });
});

// Student profile

app.get("/api/profile", requireAuth, async (req, res) => {
  try {
    const profile = await canvasGet(
      "/users/self/profile",
      req.canvasToken
    );

    res.json({
      id: profile.id,
      name: profile.name,
      short_name: profile.short_name,
      sortable_name: profile.sortable_name,
      avatar_url: profile.avatar_url,
    });
  } catch (error) {
    handleError(res, error);
  }
});

// Courses

app.get("/api/courses", requireAuth, async (req, res) => {
  try {
    const courses = await getStudentCourses(
      req.canvasToken
    );

    res.json(
      courses.map((course) => ({
        id: course.id,
        name: course.name,
        course_code: course.course_code,
      }))
    );
  } catch (error) {
    handleError(res, error);
  }
});

// Assignments

app.get("/api/assignments", requireAuth, async (req, res) => {
  try {
    const now = new Date();

    const schoolYear =
      now.getMonth() >= 7
        ? now.getFullYear()
        : now.getFullYear() - 1;

    const schoolYearStart = new Date(schoolYear, 7, 1);
    const schoolYearEnd = new Date(schoolYear + 1, 7, 1);

    const courses = await getStudentCourses(
      req.canvasToken
    );

    const results = [];

    // Process courses in small batches to reduce API load.

    const batchSize = 3;

    for (
      let index = 0;
      index < courses.length;
      index += batchSize
    ) {
      const batch = courses.slice(
        index,
        index + batchSize
      );

      const batchResults = await Promise.all(
        batch.map(async (course) => {
          const assignments = await canvasGetAll(
            `/courses/${course.id}/assignments?per_page=100&include[]=submission`,
            req.canvasToken
          );

          return assignments.map((assignment) => {
            const submission = assignment.submission;

            // Only consider the current student's submission.

            const submitted = Boolean(
              submission?.excused ||
              (
                !submission?.missing &&
                (
                  submission?.submitted_at ||
                  submission?.workflow_state === "submitted" ||
                  submission?.workflow_state === "graded"
                )
              )
            );

            const lockDate = assignment.lock_at
              ? new Date(assignment.lock_at)
              : null;

            const deadlinePassed = Boolean(
              lockDate &&
              Number.isFinite(lockDate.getTime()) &&
              lockDate.getTime() <= now.getTime()
            );

            const locked = Boolean(
              assignment.locked_for_user ||
              deadlinePassed
            );

            return {
              id: `${course.id}-${assignment.id}`,
              title: assignment.name,
              course: course.name,
              dueAt: assignment.due_at || null,
              lockAt: assignment.lock_at || null,
              points: assignment.points_possible,
              submitted,
              published: assignment.published !== false,
              locked,
              url: assignment.html_url,
            };
          });
        })
      );

      results.push(...batchResults.flat());
    }

    const assignments = results
      .filter((assignment) => {
        if (!assignment.published) return false;
        if (assignment.submitted) return false;
        if (!assignment.dueAt) return false;

        const dueDate = new Date(assignment.dueAt);

        if (!Number.isFinite(dueDate.getTime())) {
          return false;
        }

        return (
          dueDate >= schoolYearStart &&
          dueDate < schoolYearEnd
        );
      })
      .map((assignment) => {
        const dueDate = new Date(assignment.dueAt);

        const hoursUntilDue =
          (dueDate.getTime() - now.getTime()) /
          (1000 * 60 * 60);

        let status = "upcoming";

        if (hoursUntilDue < 0) {
          status = "overdue";
        } else if (hoursUntilDue <= 48) {
          status = "due-soon";
        }

        return {
          ...assignment,
          status,
        };
      })
      .sort(
        (a, b) =>
          new Date(a.dueAt).getTime() -
          new Date(b.dueAt).getTime()
      );

    res.json(assignments);
  } catch (error) {
    handleError(res, error);
  }
});

// Unknown API endpoints

app.use((req, res) => {
  res.status(404).json({
    error: "Endpoint not found.",
  });
});

// Start backend

app.listen(PORT, "127.0.0.1", () => {
  console.log(
    `StudentHub backend running on port ${PORT}`
  );
});

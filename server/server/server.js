
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

const CANVAS_URL = "https://lbschools.instructure.com";
const PORT = process.env.PORT || 3001;

const allowedOrigins = (
  process.env.ALLOWED_ORIGINS ||
  "http://localhost:8081,http://localhost:19006"
).split(",").map((origin) => origin.trim());

app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.includes(origin));
  },
}));

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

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

async function canvasGet(path, token) {
  const response = await fetch(
    `${CANVAS_URL}/api/v1${path}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    }
  );

  if (!response.ok) {
    const error = new Error(
      `Canvas returned HTTP ${response.status}`
    );

    error.status = response.status;
    throw error;
  }

  return response.json();
}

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

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    message: "StudentHub backend is running.",
  });
});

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

app.get("/api/courses", requireAuth, async (req, res) => {
  try {
    const courses = await canvasGet(
      "/courses?enrollment_state=active&per_page=100",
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

app.get("/api/assignments", requireAuth, async (req, res) => {
  try {
    const now = new Date();

    const schoolYear =
      now.getMonth() >= 7
        ? now.getFullYear()
        : now.getFullYear() - 1;

    const schoolYearStart = new Date(schoolYear, 7, 1);
    const schoolYearEnd = new Date(schoolYear + 1, 7, 1);

    const courses = await canvasGet(
      "/courses?enrollment_state=active&per_page=100",
      req.canvasToken
    );

    const results = await Promise.all(
      courses.map(async (course) => {
        const assignments = await canvasGet(
          `/courses/${course.id}/assignments?per_page=100&include[]=submission`,
          req.canvasToken
        );

        return assignments.map((assignment) => {
          const submission = assignment.submission;

          const submitted = Boolean(
            submission?.submitted_at ||
            submission?.workflow_state === "submitted" ||
            submission?.workflow_state === "graded" ||
            submission?.excused ||
            assignment.has_submitted_submissions
          );

          return {
            id: `${course.id}-${assignment.id}`,
            title: assignment.name,
            course: course.name,
            dueAt: assignment.due_at,
            lockAt: assignment.lock_at,
            points: assignment.points_possible,
            submitted,
            published: assignment.published,
            locked: Boolean(assignment.locked_for_user),
            url: assignment.html_url,
          };
        });
      })
    );

    const assignments = results
      .flat()
      .filter((assignment) => {
        if (!assignment.published) return false;
        if (assignment.submitted) return false;
        if (!assignment.dueAt) return false;

        const dueDate = new Date(assignment.dueAt);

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

app.listen(PORT, "127.0.0.1", () => {
  console.log(
    `StudentHub backend running on port ${PORT}`
  );
});

require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express(); // Create app first

app.use(cors({ origin: true }));
app.use(express.json());

const canvasUrl = process.env.CANVAS_URL?.replace(/\/$/, "");
const token = process.env.CANVAS_TOKEN;
const PORT = process.env.PORT || 3001;

if (!canvasUrl || !token) {
  console.error("Missing CANVAS_URL or CANVAS_TOKEN in .env");
  process.exit(1);
}

async function canvasGet(path) {
  const response = await fetch(`${canvasUrl}/api/v1${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Canvas returned HTTP ${response.status}`);
  }

  return response.json();
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "Student Hub backend is running!" });
});

app.get("/api/courses", async (req, res) => {
  try {
    const courses = await canvasGet(
      "/courses?enrollment_state=active&per_page=100"
    );

    res.json(
      courses.map((course) => ({
        id: course.id,
        name: course.name,
        courseCode: course.course_code,
      }))
    );
  } catch (error) {
    console.error(error.message);
    res.status(502).json({ error: "Unable to load Canvas courses." });
  }
});

app.get("/api/assignments", async (req, res) => {
  try {
    // Current school year: August 1, 2026 – July 31, 2027
    const schoolYearStart = new Date("2026-08-01T00:00:00");
    const schoolYearEnd = new Date("2027-08-01T00:00:00");

    const courses = await canvasGet(
      "/courses?enrollment_state=active&per_page=100"
    );

    const results = await Promise.all(
      courses.map(async (course) => {
        try {
          const assignments = await canvasGet(
            `/courses/${course.id}/assignments?per_page=100`
          );

          return assignments.map((assignment) => ({
            id: `${course.id}-${assignment.id}`,
            title: assignment.name,
            course: course.name,
            dueAt: assignment.due_at,
            points: assignment.points_possible,
            submitted: assignment.has_submitted_submissions,
            published: assignment.published,
          }));
        } catch (error) {
          console.error(
            `Could not load assignments for course ${course.id}:`,
            error.message
          );
          return [];
        }
      })
    );

    const now = new Date();

    const assignments = results
      .flat()
      .filter((assignment) => {
        if (!assignment.published) return false;
        if (assignment.submitted) return false;
        if (!assignment.dueAt) return false;

        const dueDate = new Date(assignment.dueAt);

        // Keep assignments with due dates inside this school year.
        if (
          dueDate < schoolYearStart ||
          dueDate >= schoolYearEnd
        ) {
          return false;
        }

        return true;
      })
      .map((assignment) => {
        const dueDate = new Date(assignment.dueAt);
        const hoursUntilDue =
          (dueDate.getTime() - now.getTime()) /
          (1000 * 60 * 60);

        let status;

        if (hoursUntilDue < 0) {
          status = "overdue";
        } else if (hoursUntilDue <= 48) {
          status = "due-soon";
        } else {
          status = "upcoming";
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
    console.error("Canvas assignments error:", error.message);

    res.status(502).json({
      error: "Unable to load Canvas assignments.",
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Student Hub backend running on port ${PORT}`);
});
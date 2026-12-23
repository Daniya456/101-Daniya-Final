
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { createClient } = require("@supabase/supabase-js");

const app = express();

app.use(cors());
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.json({ message: "Student Task Tracker API is working!" });
});

// GET all tasks
app.get("/api/tasks", async (req, res) => {
  try {
    let query = supabase.from("tasks").select("*");

    if (req.query.status) {
      query = query.eq("status", req.query.status);
    }

    const { data, error } = await query.order("id", {
      ascending: false
    });

    if (error) throw error;

    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET one task
app.get("/api/tasks/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("id", req.params.id)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Validation
function validate(body) {
  if (typeof body.title !== "string" || !body.title.trim()) {
    return "Title is required";
  }

  if (typeof body.description !== "string" || !body.description.trim()) {
    return "Description is required";
  }

  if (!["Low", "Medium", "High"].includes(body.priority)) {
    return "Invalid priority";
  }

  if (
    typeof body.due_date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(body.due_date) ||
    Number.isNaN(Date.parse(body.due_date))
  ) {
    return "Valid due date required";
  }

  if (!["Pending", "Done"].includes(body.status)) {
    return "Invalid status";
  }

  return null;
}

// POST create task
app.post("/api/tasks", async (req, res) => {
  try {
    const problem = validate(req.body);

    if (problem) {
      return res.status(400).json({ message: problem });
    }

    const { data, error } = await supabase
      .from("tasks")
      .insert([req.body])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH update task
app.patch("/api/tasks/:id", async (req, res) => {
  try {
    const allowed = [
      "title",
      "description",
      "priority",
      "due_date",
      "status"
    ];

    const updates = {};

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    if (!Object.keys(updates).length) {
      return res.status(400).json({
        message: "No valid fields provided"
      });
    }

    const { data: oldTask, error: findError } = await supabase
      .from("tasks")
      .select("*")
      .eq("id", req.params.id)
      .maybeSingle();

    if (findError) throw findError;

    if (!oldTask) {
      return res.status(404).json({ message: "Task not found" });
    }

    const problem = validate({ ...oldTask, ...updates });

    if (problem) {
      return res.status(400).json({ message: problem });
    }

    const { data, error } = await supabase
      .from("tasks")
      .update(updates)
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) throw error;

    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE task
app.delete("/api/tasks/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", req.params.id)
      .select()
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({
      message: "Task deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const express = require("express");
const router = express.Router();
const db = require("../db");

// GET: Show all tasks
router.get("/", (req, res) => {
    db.query("SELECT * FROM tasks", (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(result);
    });
});

// POST: Add new task
router.post("/", (req, res) => {
    const { title } = req.body;

    if (!title) {
        return res.status(400).json({ error: "Task title is required" });
    }

    db.query(
        "INSERT INTO tasks (title) VALUES (?)",
        [title],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                message: "Task added successfully",
                id: result.insertId,
                title: title
            });
        }
    );
});

// PUT: Update task
router.put("/:id", (req, res) => {
    const { title } = req.body;
    const { id } = req.params;

    db.query(
        "UPDATE tasks SET title = ? WHERE id = ?",
        [title, id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({ message: "Task updated successfully" });
        }
    );
});

// DELETE: Delete task
router.delete("/:id", (req, res) => {
    const { id } = req.params;

    db.query("DELETE FROM tasks WHERE id = ?", [id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json({ message: "Task deleted successfully" });
    });
});
// PATCH: Update completed status
router.patch("/:id/complete", (req, res) => {
    const { completed } = req.body;
    const { id } = req.params;

    db.query(
        "UPDATE tasks SET completed = ? WHERE id = ?",
        [completed ? 1 : 0, id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({ message: "Task status updated successfully" });
        }
    );
});
module.exports = router;

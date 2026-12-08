import express from "express";
import { rows, run } from "./db.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();

// Get the current folder location
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Allow Express to read JSON data
app.use(express.json());

// Serve the Storio HTML, CSS, images, and JavaScript files
app.use(express.static(path.resolve(__dirname, "../../public")));
// --------------------------------
// GET: LIST ALL PAGES
// --------------------------------
app.get("/api/pages", (req, res) => {
    try {
        const pages = rows(
            "SELECT id, title, url, description FROM pages ORDER BY id"
        );

        res.status(200).json({
            success: true,
            data: pages
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: "Unable to retrieve pages."
        });
    }
});

// --------------------------------
// GET: ONE PAGE BY ID
// --------------------------------
app.get("/api/pages/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            error: "Invalid page ID."
        });
    }

    try {
        const page = rows(
            "SELECT id, title, url, description FROM pages WHERE id = ?",
            [id]
        )[0];

        if (!page) {
            return res.status(404).json({
                success: false,
                error: "Page not found."
            });
        }

        res.status(200).json({
            success: true,
            data: page
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: "Unable to retrieve page."
        });
    }
});

// --------------------------------
// POST: CREATE A NEW PAGE
// --------------------------------
app.post("/api/pages", (req, res) => {
    const { title, url, description } = req.body || {};

    if (
        typeof title !== "string" || !title.trim() ||
        typeof url !== "string" || !url.trim() ||
        typeof description !== "string" || !description.trim()
    ) {
        return res.status(400).json({
            success: false,
            error: "Title, URL, and description are required."
        });
    }

    try {
        const result = run(
            "INSERT INTO pages (title, url, description) VALUES (?, ?, ?)",
            [title.trim(), url.trim(), description.trim()]
        );

        const newPage = rows(
            "SELECT id, title, url, description FROM pages WHERE id = ?",
            [Number(result.lastInsertRowid)]
        )[0];

        res.status(201).json({
            success: true,
            data: newPage
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: "Unable to create page."
        });
    }
});

// --------------------------------
// PUT: UPDATE AN EXISTING PAGE
// --------------------------------
app.put("/api/pages/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            error: "Invalid page ID."
        });
    }

    const { title, url, description } = req.body || {};

    if (
        typeof title !== "string" || !title.trim() ||
        typeof url !== "string" || !url.trim() ||
        typeof description !== "string" || !description.trim()
    ) {
        return res.status(400).json({
            success: false,
            error: "Invalid page information."
        });
    }

    try {
        const existingPage = rows(
            "SELECT id FROM pages WHERE id = ?",
            [id]
        )[0];

        if (!existingPage) {
            return res.status(404).json({
                success: false,
                error: "Page not found."
            });
        }

        run(
            "UPDATE pages SET title = ?, url = ?, description = ? WHERE id = ?",
            [title.trim(), url.trim(), description.trim(), id]
        );

        const updatedPage = rows(
            "SELECT id, title, url, description FROM pages WHERE id = ?",
            [id]
        )[0];

        res.status(200).json({
            success: true,
            data: updatedPage
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: "Unable to update page."
        });
    }
});

// --------------------------------
// DELETE: DELETE AN EXISTING PAGE
// --------------------------------
app.delete("/api/pages/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            error: "Invalid page ID."
        });
    }

    try {
        const existingPage = rows(
            "SELECT id FROM pages WHERE id = ?",
            [id]
        )[0];

        if (!existingPage) {
            return res.status(404).json({
                success: false,
                error: "Page not found."
            });
        }

        run("DELETE FROM pages WHERE id = ?", [id]);

        res.status(204).end();
    } catch (error) {
        res.status(500).json({
            success: false,
            error: "Unable to delete page."
        });
    }
});

export default app;
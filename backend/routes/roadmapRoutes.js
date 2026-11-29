// backend/routes/roadmapRoutes.js
import express from "express";
import roadmapData from "../data/roadmapData.json" assert { type: "json" };

const router = express.Router();

// Get all roadmap data
router.get("/", (req, res) => {
    res.json(roadmapData);
});

// Get roadmap by department
router.get("/:department", (req, res) => {
    const { department } = req.params;
    const roadmap = roadmapData[department];
    if (!roadmap) return res.status(404).json({ message: "Department not found" });
    res.json(roadmap);
});

export default router;

// backend/routes/adviceRoutes.js
import express from "express";
import adviceData from "../data/adviceData.json" assert { type: "json" };

const router = express.Router();

router.get("/", (req, res) => {
    res.json(adviceData);
});

export default router;

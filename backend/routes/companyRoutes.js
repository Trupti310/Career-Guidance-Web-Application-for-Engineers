// backend/routes/companyRoutes.js
import express from "express";
import companyData from "../data/companyData.json" assert { type: "json" };

const router = express.Router();

router.get("/", (req, res) => {
    res.json(companyData);
});

export default router;

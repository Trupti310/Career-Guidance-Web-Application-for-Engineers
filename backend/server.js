// ===== server.js =====
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// ===== MONGO CONNECTION (optional) =====
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/careerGuidance";
mongoose
    .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log("✅ MongoDB Connected"))
    .catch((err) => console.log("❌ MongoDB Connection Error:", err.message));

// ===== BASIC API ROUTE =====
app.get("/", (req, res) => {
    res.send("Career Guidance Backend is Running 🚀");
});

// Example endpoint for departments
app.get("/api/departments", (req, res) => {
    res.json([
        { id: 1, name: "Computer Science Engineering" },
        { id: 2, name: "Artificial Intelligence & Data Science" },
        { id: 3, name: "Artificial Intelligence & Machine Learning" },
        { id: 4, name: "Electronics & Communication Engineering" },
        { id: 5, name: "Mechanical Engineering" },
    ]);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./db";
import authRouter from "./routes/auth";
import vacationsRouter from "./routes/vacations";
import reportsRouter from "./routes/reports";
import path from "path";
import aiRouter from "./routes/ai";
import mcpRouter from "./routes/mcp";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/auth", authRouter);
app.use("/api/vacations", vacationsRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/ai", aiRouter);
app.use("/api/mcp", mcpRouter);
app.use("/images", express.static(path.join(__dirname, "..", "images")));

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Server running on port ${port}`));

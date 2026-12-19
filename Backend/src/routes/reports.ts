import { Router } from "express";
import { RowDataPacket } from "mysql2";
import { pool } from "../db";
import { verifyToken, requireAdmin } from "../middleware/auth";

const router = Router();

async function getLikesReport() {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT v.destination, COUNT(l.user_id) AS likes
     FROM vacations v
     LEFT JOIN likes l ON l.vacation_id = v.id
     GROUP BY v.id, v.destination
     ORDER BY v.start_date ASC`,
  );
  return rows.map((r) => ({
    destination: r.destination as string,
    likes: Number(r.likes),
  }));
}

router.get("/likes", verifyToken, requireAdmin, async (_req, res) => {
  res.json(await getLikesReport());
});

router.get("/likes/csv", verifyToken, requireAdmin, async (_req, res) => {
  const report = await getLikesReport();
  const lines = [
    "Destination,Likes",
    ...report.map((r) => `"${r.destination.replace(/"/g, '""')}",${r.likes}`),
  ];
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="vacations-likes.csv"',
  );
  res.send("\uFEFF" + lines.join("\r\n"));
});

export default router;

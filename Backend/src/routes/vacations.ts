import { Router } from "express";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";
import { pool } from "../db";
import { verifyToken, requireAdmin } from "../middleware/auth";

const router = Router();
const PAGE_SIZE = 9;

const REGIONS: Record<string, string[]> = {
  europe: [
    "Italy",
    "Portugal",
    "Czech Republic",
    "France",
    "Spain",
    "Greece",
    "Netherlands",
  ],
  asia: ["United Arab Emirates", "Japan", "Indonesia", "Maldives"],
  americas: ["United States"],
  africa: ["Morocco"],
};

const imagesDir = path.join(__dirname, "..", "..", "images");
fs.mkdirSync(imagesDir, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, imagesDir),
    filename: (_req, file, cb) =>
      cb(
        null,
        `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`,
      ),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = /\.(jpe?g|png|webp)$/i.test(file.originalname);
    cb(null, ok);
  },
});

function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function validateVacation(body: any, isNew: boolean): string | null {
  const { destination, description, startDate, endDate, price } = body;
  if (
    !destination ||
    !description ||
    !startDate ||
    !endDate ||
    price === undefined ||
    price === ""
  ) {
    return "All fields are required";
  }
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(startDate) || !dateRegex.test(endDate))
    return "Invalid date format";
  const priceNum = Number(price);
  if (Number.isNaN(priceNum)) return "Price must be a number";
  if (priceNum < 0) return "Price cannot be negative";
  if (priceNum > 10000) return "Price cannot exceed 10,000";
  if (endDate < startDate) return "End date cannot be before start date";
  if (isNew && startDate < todayString())
    return "Dates in the past are not allowed";
  return null;
}

router.get("/", verifyToken, async (req, res) => {
  const userId = req.user!.id;
  const page = Math.max(1, Number(req.query.page) || 1);
  const filter = String(req.query.filter || "all");

  const conditions: string[] = [];
  const whereParams: (string | number)[] = [];

  if (filter === "liked") {
    conditions.push(
      "EXISTS (SELECT 1 FROM likes lf WHERE lf.vacation_id = v.id AND lf.user_id = ?)",
    );
    whereParams.push(userId);
  } else if (filter === "active") {
    conditions.push("v.start_date <= CURDATE() AND v.end_date >= CURDATE()");
  } else if (filter === "upcoming") {
    conditions.push("v.start_date > CURDATE()");
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  const from = String(req.query.from || "");
  const to = String(req.query.to || "");
  if (dateRegex.test(from)) {
    conditions.push("v.start_date >= ?");
    whereParams.push(from);
  }
  if (dateRegex.test(to)) {
    conditions.push("v.end_date <= ?");
    whereParams.push(to);
  }

  const region = String(req.query.region || "all").toLowerCase();
  const countries = REGIONS[region];
  if (countries) {
    conditions.push(
      `(${countries.map(() => "v.destination LIKE ?").join(" OR ")})`,
    );
    countries.forEach((c) => whereParams.push(`%, ${c}`));
  }

  const where = conditions.length > 0 ? conditions.join(" AND ") : "1=1";

  const [countRows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total FROM vacations v WHERE ${where}`,
    whereParams,
  );
  const total = Number(countRows[0].total);

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT v.id, v.destination, v.description,
            v.start_date AS startDate, v.end_date AS endDate,
            v.price, v.image_file_name AS imageFileName,
            (SELECT COUNT(*) FROM likes l WHERE l.vacation_id = v.id) AS likesCount,
            EXISTS (SELECT 1 FROM likes l2 WHERE l2.vacation_id = v.id AND l2.user_id = ?) AS isLiked
     FROM vacations v
     WHERE ${where}
     ORDER BY v.start_date ASC
     LIMIT ? OFFSET ?`,
    [userId, ...whereParams, PAGE_SIZE, (page - 1) * PAGE_SIZE],
  );

  const vacations = rows.map((r) => ({
    ...r,
    likesCount: Number(r.likesCount),
    isLiked: Boolean(r.isLiked),
  }));

  res.json({
    vacations,
    total,
    page,
    totalPages: Math.ceil(total / PAGE_SIZE),
  });
});

router.post("/:id/like", verifyToken, async (req, res) => {
  if (req.user!.role !== "user") {
    res.status(403).json({ message: "Only users can like vacations" });
    return;
  }
  await pool.query(
    "INSERT IGNORE INTO likes (user_id, vacation_id) VALUES (?, ?)",
    [req.user!.id, Number(req.params.id)],
  );
  res.status(201).json({ message: "Liked" });
});

router.delete("/:id/like", verifyToken, async (req, res) => {
  if (req.user!.role !== "user") {
    res.status(403).json({ message: "Only users can unlike vacations" });
    return;
  }
  await pool.query("DELETE FROM likes WHERE user_id = ? AND vacation_id = ?", [
    req.user!.id,
    Number(req.params.id),
  ]);
  res.json({ message: "Unliked" });
});

router.get("/:id", verifyToken, async (req, res) => {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, destination, description,
            start_date AS startDate, end_date AS endDate,
            price, image_file_name AS imageFileName
     FROM vacations WHERE id = ?`,
    [Number(req.params.id)],
  );
  if (rows.length === 0) {
    res.status(404).json({ message: "Vacation not found" });
    return;
  }
  res.json(rows[0]);
});

router.post(
  "/",
  verifyToken,
  requireAdmin,
  upload.single("image"),
  async (req, res) => {
    const error = validateVacation(req.body, true);
    if (error || !req.file) {
      if (req.file) fs.unlink(req.file.path, () => {});
      res.status(400).json({ message: error ?? "Image is required" });
      return;
    }
    const { destination, description, startDate, endDate, price } = req.body;
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO vacations (destination, description, start_date, end_date, price, image_file_name)
     VALUES (?, ?, ?, ?, ?, ?)`,
      [
        destination,
        description,
        startDate,
        endDate,
        Number(price),
        req.file.filename,
      ],
    );
    res.status(201).json({ id: result.insertId });
  },
);

router.put(
  "/:id",
  verifyToken,
  requireAdmin,
  upload.single("image"),
  async (req, res) => {
    const id = Number(req.params.id);
    const error = validateVacation(req.body, false);
    if (error) {
      if (req.file) fs.unlink(req.file.path, () => {});
      res.status(400).json({ message: error });
      return;
    }
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT image_file_name FROM vacations WHERE id = ?",
      [id],
    );
    if (rows.length === 0) {
      if (req.file) fs.unlink(req.file.path, () => {});
      res.status(404).json({ message: "Vacation not found" });
      return;
    }
    const { destination, description, startDate, endDate, price } = req.body;
    const imageFileName = req.file
      ? req.file.filename
      : rows[0].image_file_name;
    await pool.query(
      `UPDATE vacations
     SET destination = ?, description = ?, start_date = ?, end_date = ?, price = ?, image_file_name = ?
     WHERE id = ?`,
      [
        destination,
        description,
        startDate,
        endDate,
        Number(price),
        imageFileName,
        id,
      ],
    );
    res.json({ message: "Vacation updated" });
  },
);

router.delete("/:id", verifyToken, requireAdmin, async (req, res) => {
  const [result] = await pool.query<ResultSetHeader>(
    "DELETE FROM vacations WHERE id = ?",
    [Number(req.params.id)],
  );
  if (result.affectedRows === 0) {
    res.status(404).json({ message: "Vacation not found" });
    return;
  }
  res.json({ message: "Vacation deleted" });
});

export default router;

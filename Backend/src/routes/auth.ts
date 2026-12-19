import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import { pool } from "../db";

const router = Router();
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createToken(id: number, role: string) {
  return jwt.sign({ id, role }, process.env.JWT_SECRET as string, {
    expiresIn: "2h",
  });
}

router.post("/register", async (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  if (!firstName || !lastName || !email || !password) {
    res.status(400).json({ message: "All fields are required" });
    return;
  }
  if (!emailRegex.test(email)) {
    res.status(400).json({ message: "Invalid email address" });
    return;
  }
  if (password.length < 4) {
    res
      .status(400)
      .json({ message: "Password must contain at least 4 characters" });
    return;
  }

  const [existing] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM users WHERE email = ?",
    [email],
  );
  if (existing.length > 0) {
    res.status(409).json({ message: "This email is already registered" });
    return;
  }

  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query<ResultSetHeader>(
    "INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)",
    [firstName, lastName, email, hash],
  );

  const token = createToken(result.insertId, "user");
  res.status(201).json({
    token,
    user: { id: result.insertId, firstName, lastName, role: "user" },
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: "All fields are required" });
    return;
  }
  if (!emailRegex.test(email)) {
    res.status(400).json({ message: "Invalid email address" });
    return;
  }
  if (password.length < 4) {
    res
      .status(400)
      .json({ message: "Password must contain at least 4 characters" });
    return;
  }

  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM users WHERE email = ?",
    [email],
  );
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password, user.password))) {
    res.status(401).json({ message: "Incorrect email or password" });
    return;
  }

  const token = createToken(user.id, user.role);
  res.json({
    token,
    user: {
      id: user.id,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
    },
  });
});

export default router;

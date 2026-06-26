import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db/pool.js";
import { sign, auth } from "../middleware/auth.js";

const r = Router();

// Бүртгүүлэх
r.post("/register", async (req, res) => {
  const { name, email, password, country, role } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: "Нэр, имэйл, нууц үг шаардлагатай" });
  try {
    const exists = await pool.query("SELECT id FROM users WHERE email=$1", [email]);
    if (exists.rows.length)
      return res.status(409).json({ error: "Энэ имэйл бүртгэлтэй байна" });

    const hash = await bcrypt.hash(password, 10);
    const allowed = ["guide", "company", "traveler"];
    const role2 = allowed.includes(role) ? role : "traveler"; // admin-г энд нээхгүй
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, country)
       VALUES ($1,$2,$3,$4,$5) RETURNING id, name, email, role, country`,
      [name, email, hash, role2, country || null]
    );
    const user = result.rows[0];
    res.json({ token: sign(user), user });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Серверийн алдаа" });
  }
});

// Нэвтрэх
r.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Имэйл, нууц үг шаардлагатай" });
  try {
    const result = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
    const user = result.rows[0];
    if (!user) return res.status(401).json({ error: "Имэйл эсвэл нууц үг буруу" });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: "Имэйл эсвэл нууц үг буруу" });

    const safe = { id: user.id, name: user.name, email: user.email, role: user.role, country: user.country };
    res.json({ token: sign(safe), user: safe });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Серверийн алдаа" });
  }
});

// Одоогийн хэрэглэгч
r.get("/me", auth, async (req, res) => {
  res.json({ user: req.user });
});

// Бүрэн профайл авах (DB-ээс шинэ мэдээлэлтэй)
r.get("/profile", auth, async (req, res) => {
  const result = await pool.query(
    `SELECT id, name, email, role, country, avatar_url,
            languages, experience_years, phone, bio, rating
     FROM users WHERE id=$1`,
    [req.user.id]
  );
  if (!result.rows.length) return res.status(404).json({ error: "Олдсонгүй" });
  res.json(result.rows[0]);
});

// Профайл засах (гайд өөрийн мэдээллээ)
r.put("/profile", auth, async (req, res) => {
  const { name, country, avatar_url, languages, experience_years, phone, bio } = req.body;
  const result = await pool.query(
    `UPDATE users SET
       name = COALESCE($1, name),
       country = $2,
       avatar_url = $3,
       languages = $4,
       experience_years = $5,
       phone = $6,
       bio = $7
     WHERE id=$8
     RETURNING id, name, email, role, country, avatar_url, languages, experience_years, phone, bio, rating`,
    [name || null, country || null, avatar_url || null, languages || null,
     experience_years ? Number(experience_years) : null, phone || null, bio || null, req.user.id]
  );
  res.json(result.rows[0]);
});

export default r;

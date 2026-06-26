import { Router } from "express";
import { pool } from "../db/pool.js";
import { auth, requireRole } from "../middleware/auth.js";

const r = Router();

// Бүх тур (газрын нэртэйгээ)
r.get("/", async (req, res) => {
  const result = await pool.query(
    `SELECT t.*, d.name AS destination_name, d.region, d.image_url AS dest_image
     FROM tours t
     JOIN destinations d ON d.id = t.destination_id
     ORDER BY t.price ASC`
  );
  res.json(result.rows);
});

// === ГИД: миний багцууд (/:id-оос өмнө байх ёстой) ===
r.get("/guide/mine", auth, requireRole("guide", "admin"), async (req, res) => {
  const result = await pool.query(
    `SELECT t.*, d.name AS destination_name, d.image_url AS dest_image,
            (SELECT COUNT(*) FROM bookings b WHERE b.tour_id = t.id) AS booking_count
     FROM tours t
     JOIN destinations d ON d.id = t.destination_id
     WHERE t.guide_id = $1
     ORDER BY t.created_at DESC`,
    [req.user.id]
  );
  res.json(result.rows);
});

// === ГИД: миний багцад ирсэн брониуд ===
r.get("/guide/bookings", auth, requireRole("guide", "admin"), async (req, res) => {
  const result = await pool.query(
    `SELECT b.*, t.title AS tour_title, u.name AS traveler_name, u.email AS traveler_email,
            d.name AS destination_name
     FROM bookings b
     JOIN tours t ON t.id = b.tour_id
     JOIN destinations d ON d.id = t.destination_id
     JOIN users u ON u.id = b.user_id
     WHERE t.guide_id = $1
     ORDER BY b.created_at DESC`,
    [req.user.id]
  );
  res.json(result.rows);
});

// === ГИД: шинэ багц үүсгэх ===
r.post("/", auth, requireRole("guide", "admin"), async (req, res) => {
  const { destination_id, title, days, price, max_people, includes, image_url } = req.body;
  if (!destination_id || !title || !price)
    return res.status(400).json({ error: "Газар, гарчиг, үнэ шаардлагатай" });
  const result = await pool.query(
    `INSERT INTO tours (destination_id, guide_id, title, days, price, max_people, includes, image_url)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [destination_id, req.user.id, title, days || 1, price, max_people || 10, includes || null, image_url || null]
  );
  res.json(result.rows[0]);
});

// === ГИД: багц засах (зөвхөн өөрийнхөө) ===
r.put("/:id", auth, requireRole("guide", "admin"), async (req, res) => {
  const { title, days, price, max_people, includes } = req.body;
  // Эзэмшил шалгах (админ бол бүгдийг засаж болно)
  const own = await pool.query("SELECT guide_id FROM tours WHERE id=$1", [req.params.id]);
  if (!own.rows.length) return res.status(404).json({ error: "Багц олдсонгүй" });
  if (req.user.role !== "admin" && own.rows[0].guide_id !== req.user.id)
    return res.status(403).json({ error: "Зөвхөн өөрийн багцаа засах боломжтой" });

  const result = await pool.query(
    `UPDATE tours SET title=$1, days=$2, price=$3, max_people=$4, includes=$5
     WHERE id=$6 RETURNING *`,
    [title, days, price, max_people, includes, req.params.id]
  );
  res.json(result.rows[0]);
});

// === ГИД: багц устгах (зөвхөн өөрийнхөө) ===
r.delete("/:id", auth, requireRole("guide", "admin"), async (req, res) => {
  const own = await pool.query("SELECT guide_id FROM tours WHERE id=$1", [req.params.id]);
  if (!own.rows.length) return res.status(404).json({ error: "Багц олдсонгүй" });
  if (req.user.role !== "admin" && own.rows[0].guide_id !== req.user.id)
    return res.status(403).json({ error: "Зөвхөн өөрийн багцаа устгах боломжтой" });

  await pool.query("DELETE FROM tours WHERE id=$1", [req.params.id]);
  res.json({ ok: true });
});

// Нэг тур
r.get("/:id", async (req, res) => {
  const result = await pool.query(
    `SELECT t.*, d.name AS destination_name, d.region, d.description AS dest_desc
     FROM tours t JOIN destinations d ON d.id = t.destination_id
     WHERE t.id=$1`,
    [req.params.id]
  );
  if (!result.rows.length) return res.status(404).json({ error: "Тур олдсонгүй" });
  res.json(result.rows[0]);
});

export default r;

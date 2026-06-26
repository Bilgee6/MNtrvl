import { Router } from "express";
import { pool } from "../db/pool.js";
import { auth } from "../middleware/auth.js";

const r = Router();

// Бронь хийх
r.post("/", auth, async (req, res) => {
  const { tour_id, people, start_date, note } = req.body;
  if (!tour_id) return res.status(400).json({ error: "Тур сонгоно уу" });

  const tour = await pool.query("SELECT price FROM tours WHERE id=$1", [tour_id]);
  if (!tour.rows.length) return res.status(404).json({ error: "Тур олдсонгүй" });

  const ppl = Number(people) || 1;
  const total = tour.rows[0].price * ppl;

  const result = await pool.query(
    `INSERT INTO bookings (user_id, tour_id, people, start_date, total_price, note)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [req.user.id, tour_id, ppl, start_date || null, total, note || null]
  );
  res.json(result.rows[0]);
});

// Миний брониуд
r.get("/mine", auth, async (req, res) => {
  const result = await pool.query(
    `SELECT b.*, t.title AS tour_title, t.days, d.name AS destination_name, d.image_url
     FROM bookings b
     JOIN tours t ON t.id = b.tour_id
     JOIN destinations d ON d.id = t.destination_id
     WHERE b.user_id=$1 ORDER BY b.created_at DESC`,
    [req.user.id]
  );
  res.json(result.rows);
});

// Бронь цуцлах
r.patch("/:id/cancel", auth, async (req, res) => {
  const result = await pool.query(
    `UPDATE bookings SET status='cancelled'
     WHERE id=$1 AND user_id=$2 RETURNING *`,
    [req.params.id, req.user.id]
  );
  if (!result.rows.length) return res.status(404).json({ error: "Бронь олдсонгүй" });
  res.json(result.rows[0]);
});

export default r;

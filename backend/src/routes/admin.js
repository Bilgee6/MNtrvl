import { Router } from "express";
import { pool } from "../db/pool.js";
import { auth, requireRole } from "../middleware/auth.js";

const r = Router();

// Бүх админ route-д эрх шаардана
r.use(auth, requireRole("admin"));

// === Статистик самбар ===
r.get("/stats", async (req, res) => {
  const [users, dests, tours, bookings, revenue] = await Promise.all([
    pool.query("SELECT COUNT(*) FROM users"),
    pool.query("SELECT COUNT(*) FROM destinations"),
    pool.query("SELECT COUNT(*) FROM tours"),
    pool.query("SELECT COUNT(*) FROM bookings"),
    pool.query("SELECT COALESCE(SUM(total_price),0) AS sum FROM bookings WHERE status != 'cancelled'"),
  ]);

  // Эрх тус бүрийн хэрэглэгчийн тоо
  const byRole = await pool.query(
    "SELECT role, COUNT(*) AS count FROM users GROUP BY role"
  );

  res.json({
    users: Number(users.rows[0].count),
    destinations: Number(dests.rows[0].count),
    tours: Number(tours.rows[0].count),
    bookings: Number(bookings.rows[0].count),
    revenue: Number(revenue.rows[0].sum),
    byRole: byRole.rows,
  });
});

// === Бүх хэрэглэгч ===
r.get("/users", async (req, res) => {
  const result = await pool.query(
    `SELECT id, name, email, role, country, created_at,
            (SELECT COUNT(*) FROM bookings b WHERE b.user_id = users.id) AS booking_count
     FROM users ORDER BY created_at DESC`
  );
  res.json(result.rows);
});

// === Хэрэглэгчийн эрх солих ===
r.patch("/users/:id/role", async (req, res) => {
  const { role } = req.body;
  if (!["traveler", "guide", "admin"].includes(role))
    return res.status(400).json({ error: "Буруу эрх" });
  const result = await pool.query(
    "UPDATE users SET role=$1 WHERE id=$2 RETURNING id, name, email, role",
    [role, req.params.id]
  );
  if (!result.rows.length) return res.status(404).json({ error: "Хэрэглэгч олдсонгүй" });
  res.json(result.rows[0]);
});

// === Бүх бронь ===
r.get("/bookings", async (req, res) => {
  const result = await pool.query(
    `SELECT b.*, u.name AS user_name, u.email AS user_email,
            t.title AS tour_title, d.name AS destination_name
     FROM bookings b
     JOIN users u ON u.id = b.user_id
     JOIN tours t ON t.id = b.tour_id
     JOIN destinations d ON d.id = t.destination_id
     ORDER BY b.created_at DESC`
  );
  res.json(result.rows);
});

// === Бронийн төлөв солих (баталгаажуулах) ===
r.patch("/bookings/:id/status", async (req, res) => {
  const { status } = req.body;
  if (!["pending", "confirmed", "cancelled"].includes(status))
    return res.status(400).json({ error: "Буруу төлөв" });
  const result = await pool.query(
    "UPDATE bookings SET status=$1 WHERE id=$2 RETURNING *",
    [status, req.params.id]
  );
  if (!result.rows.length) return res.status(404).json({ error: "Бронь олдсонгүй" });
  res.json(result.rows[0]);
});

// === Бүх зар (админ хянана) ===
r.get("/listings", async (req, res) => {
  const result = await pool.query(
    `SELECT l.*, u.name AS owner_name, u.role AS owner_role
     FROM listings l JOIN users u ON u.id = l.owner_id
     ORDER BY l.created_at DESC`
  );
  res.json(result.rows);
});

// === Зар нуух/харуулах (админ) ===
r.patch("/listings/:id/status", async (req, res) => {
  const { status } = req.body;
  if (!["active", "hidden"].includes(status))
    return res.status(400).json({ error: "Буруу төлөв" });
  const result = await pool.query(
    "UPDATE listings SET status=$1 WHERE id=$2 RETURNING *",
    [status, req.params.id]
  );
  if (!result.rows.length) return res.status(404).json({ error: "Зар олдсонгүй" });
  res.json(result.rows[0]);
});

// === Зар устгах (админ) ===
r.delete("/listings/:id", async (req, res) => {
  await pool.query("DELETE FROM listings WHERE id=$1", [req.params.id]);
  res.json({ ok: true });
});

export default r;

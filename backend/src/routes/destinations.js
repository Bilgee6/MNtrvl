import { Router } from "express";
import { pool } from "../db/pool.js";
import { auth, requireRole } from "../middleware/auth.js";

const r = Router();

// Бүх газар (хайлт, шүүлттэй)
r.get("/", async (req, res) => {
  const { q, category, region } = req.query;
  const conds = [];
  const params = [];
  if (q) {
    params.push(`%${q}%`);
    conds.push(`(name ILIKE $${params.length} OR name_en ILIKE $${params.length} OR short_desc ILIKE $${params.length})`);
  }
  if (category) {
    params.push(category);
    conds.push(`category = $${params.length}`);
  }
  if (region) {
    params.push(region);
    conds.push(`region = $${params.length}`);
  }
  const where = conds.length ? `WHERE ${conds.join(" AND ")}` : "";
  const result = await pool.query(
    `SELECT * FROM destinations ${where} ORDER BY rating DESC, id ASC`,
    params
  );
  res.json(result.rows);
});

// Нэг газар + түүний турууд
r.get("/:id", async (req, res) => {
  const { id } = req.params;
  const d = await pool.query("SELECT * FROM destinations WHERE id=$1", [id]);
  if (!d.rows.length) return res.status(404).json({ error: "Газар олдсонгүй" });
  const tours = await pool.query(
    "SELECT * FROM tours WHERE destination_id=$1 ORDER BY price ASC",
    [id]
  );
  res.json({ ...d.rows[0], tours: tours.rows });
});

// Шинэ газар нэмэх (admin)
r.post("/", auth, requireRole("admin"), async (req, res) => {
  const f = req.body;
  const result = await pool.query(
    `INSERT INTO destinations (name, name_en, region, category, short_desc, description, image_url, lat, lng, best_season, avg_price, rating)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
    [f.name, f.name_en, f.region, f.category, f.short_desc, f.description, f.image_url, f.lat, f.lng, f.best_season, f.avg_price, f.rating || 4.5]
  );
  res.json(result.rows[0]);
});

export default r;

import { Router } from "express";
import { pool } from "../db/pool.js";
import { auth, requireRole } from "../middleware/auth.js";

const r = Router();

// === Бүх идэвхтэй зар (нийтэд, аялагчид харах) ===
r.get("/", async (req, res) => {
  const result = await pool.query(
    `SELECT l.*, u.name AS owner_name, u.role AS owner_role
     FROM listings l
     JOIN users u ON u.id = l.owner_id
     WHERE l.status = 'active'
     ORDER BY l.created_at DESC`
  );
  res.json(result.rows);
});

// === Нэг зар (маршрут + зурагтай) ===
r.get("/:id", async (req, res) => {
  const l = await pool.query(
    `SELECT l.*, u.name AS owner_name, u.role AS owner_role, u.avatar_url AS owner_avatar,
            u.languages AS owner_languages, u.phone AS owner_phone, u.rating AS owner_rating
     FROM listings l JOIN users u ON u.id = l.owner_id WHERE l.id=$1`,
    [req.params.id]
  );
  if (!l.rows.length) return res.status(404).json({ error: "Зар олдсонгүй" });
  const stops = await pool.query(
    "SELECT * FROM listing_stops WHERE listing_id=$1 ORDER BY stop_order ASC", [req.params.id]
  );
  const images = await pool.query(
    "SELECT * FROM listing_images WHERE listing_id=$1 ORDER BY id ASC", [req.params.id]
  );
  res.json({ ...l.rows[0], stops: stops.rows, images: images.rows });
});

// === Миний зарууд (гайд/компани) ===
r.get("/owner/mine", auth, requireRole("guide", "company", "admin"), async (req, res) => {
  const result = await pool.query(
    `SELECT l.*,
            (SELECT COUNT(*) FROM listing_stops s WHERE s.listing_id = l.id) AS stop_count
     FROM listings l WHERE l.owner_id=$1 ORDER BY l.created_at DESC`,
    [req.user.id]
  );
  res.json(result.rows);
});

// === Шинэ зар үүсгэх (маршрут + зурагтай) ===
// body: { title, trip_type, description, price, days, cover_image,
//         stops: [{name, lat, lng, note}], images: [{image_url, caption}] }
r.post("/", auth, requireRole("guide", "company", "admin"), async (req, res) => {
  const { title, trip_type, description, price, days, cover_image, stops, images } = req.body;
  if (!title) return res.status(400).json({ error: "Гарчиг шаардлагатай" });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const lr = await client.query(
      `INSERT INTO listings (owner_id, title, trip_type, description, price, days, cover_image)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [req.user.id, title, trip_type || "other", description || null,
       price ? Number(price) : null, days ? Number(days) : 1, cover_image || null]
    );
    const listingId = lr.rows[0].id;

    if (Array.isArray(stops)) {
      for (let i = 0; i < stops.length; i++) {
        const s = stops[i];
        await client.query(
          `INSERT INTO listing_stops (listing_id, name, lat, lng, stop_order, note)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [listingId, s.name, s.lat ?? null, s.lng ?? null, i + 1, s.note || null]
        );
      }
    }
    if (Array.isArray(images)) {
      for (const im of images) {
        if (!im.image_url) continue;
        await client.query(
          "INSERT INTO listing_images (listing_id, image_url, caption) VALUES ($1,$2,$3)",
          [listingId, im.image_url, im.caption || null]
        );
      }
    }
    await client.query("COMMIT");
    res.json(lr.rows[0]);
  } catch (e) {
    await client.query("ROLLBACK");
    console.error(e);
    res.status(500).json({ error: "Зар үүсгэхэд алдаа гарлаа" });
  } finally {
    client.release();
  }
});

// === Зар устгах (эзэн өөрөө эсвэл админ) ===
r.delete("/:id", auth, async (req, res) => {
  const own = await pool.query("SELECT owner_id FROM listings WHERE id=$1", [req.params.id]);
  if (!own.rows.length) return res.status(404).json({ error: "Зар олдсонгүй" });
  if (req.user.role !== "admin" && own.rows[0].owner_id !== req.user.id)
    return res.status(403).json({ error: "Эрх хүрэлцэхгүй" });
  await pool.query("DELETE FROM listings WHERE id=$1", [req.params.id]);
  res.json({ ok: true });
});

export default r;

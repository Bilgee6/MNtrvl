import { Router } from "express";
import { pool } from "../db/pool.js";
import { auth } from "../middleware/auth.js";
import { aiChat } from "../ai.js";

const r = Router();

// AI зөвлөхтэй ярих
r.post("/", auth, async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: "Мессеж хоосон байна" });

  // Хэрэглэгчийн мессежийг хадгалах
  await pool.query(
    "INSERT INTO chat_messages (user_id, role, content) VALUES ($1,'user',$2)",
    [req.user.id, message]
  );

  // Сүүлийн 10 мессежийг түүх болгож авах
  const history = await pool.query(
    `SELECT role, content FROM chat_messages
     WHERE user_id=$1 ORDER BY created_at DESC LIMIT 10`,
    [req.user.id]
  );
  const messages = history.rows.reverse();

  const result = await aiChat(messages);

  // AI хариултыг хадгалах
  await pool.query(
    "INSERT INTO chat_messages (user_id, role, content) VALUES ($1,'assistant',$2)",
    [req.user.id, result.content]
  );

  res.json({ reply: result.content, fallback: result.fallback });
});

// Ярианы түүх
r.get("/history", auth, async (req, res) => {
  const result = await pool.query(
    `SELECT role, content, created_at FROM chat_messages
     WHERE user_id=$1 ORDER BY created_at ASC LIMIT 50`,
    [req.user.id]
  );
  res.json(result.rows);
});

export default r;

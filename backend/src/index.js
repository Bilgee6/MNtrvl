import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.js";
import destRoutes from "./routes/destinations.js";
import tourRoutes from "./routes/tours.js";
import bookingRoutes from "./routes/bookings.js";
import chatRoutes from "./routes/chat.js";
import adminRoutes from "./routes/admin.js";
import listingRoutes from "./routes/listings.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Эрүүл мэндийн шалгалт
app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "mn_travel", time: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/destinations", destRoutes);
app.use("/api/tours", tourRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/listings", listingRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 MN Travel backend → http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
});

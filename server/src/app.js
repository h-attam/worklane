import "dotenv/config";
import express from "express";
import cors from "cors";
import projectRoutes from "./routes/projectRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import authRoutes from "./routes/authRoutes.js";

import { rateLimit } from "express-rate-limit";

const app = express();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

app.use(limiter);
app.use(cors({ origin: true }));
app.use(express.json({ limit: "2mb" }));

app.use("/api", authRoutes);
app.use("/api", projectRoutes);
app.use("/api", taskRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Worklane API çalışıyor." });
});

app.use((req, res) => {
  res.status(404).json({ message: "Route bulunamadı." });
});

export default app;

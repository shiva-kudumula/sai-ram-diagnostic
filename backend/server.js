import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { connectDatabase } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
const app = express();
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL?.split(",") || "http://localhost:5173",
  }),
);
app.use(express.json({ limit: "100kb" }));
app.get("/api/health", (_req, res) =>
  res.json({ success: true, message: "Sai Ram Diagnostic API is running." }),
);
app.use("/api/auth", authRoutes);
app.use("/api/tests", testRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === "CastError")
    return res
      .status(404)
      .json({ success: false, message: "Resource not found." });
  res
    .status(500)
    .json({ success: false, message: "Something went wrong on the server." });
});
connectDatabase()
  .then(() =>
    app.listen(process.env.PORT || 5000, () =>
      console.log(`API running on port ${process.env.PORT || 5000}`),
    ),
  )
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });

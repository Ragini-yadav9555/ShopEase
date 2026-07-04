const express      = require("express");
const dotenv       = require("dotenv");
const cors         = require("cors");
const cookieParser = require("cookie-parser");
const morgan       = require("morgan");
const connectDB    = require("./config/db");
const errorHandler = require("./middleware/errorMiddleware");

// Load env vars before anything else
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

/* ─── Middleware ──────────────────────────────────────────── */

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// CORS — supports comma-separated list of allowed origins for production
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (Postman, curl, mobile apps, same-origin)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`CORS: origin '${origin}' not allowed`));
    },
    credentials: true,
  })
);

/* ─── Routes ──────────────────────────────────────────────── */

app.use("/api/auth",     require("./routes/authRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/cart",     require("./routes/cartRoutes"));
app.use("/api/orders",   require("./routes/orderRoutes"));
app.use("/api/admin",    require("./routes/adminRoutes"));

// Health check — used by deployment platforms
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "ShopEase API is running", env: process.env.NODE_ENV });
});

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

/* ─── Global Error Handler ────────────────────────────────── */
app.use(errorHandler);

/* ─── Start ───────────────────────────────────────────────── */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
});

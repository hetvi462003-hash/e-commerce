import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import vendorRoutes from "./routes/vendorRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import walletRoutes from "./routes/walletRoutes.js";
import adsRoutes from "./routes/adsRoutes.js";
import disputeRoutes from "./routes/disputeRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// API Endpoints
app.use("/api/auth", authRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/ads", adsRoutes);
app.use("/api/disputes", disputeRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    marketplace: "Cayman Marketplace Grand Cayman Multi-Vendor API",
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`[CaymanBazaar Server] Running on http://localhost:${PORT}`);
});

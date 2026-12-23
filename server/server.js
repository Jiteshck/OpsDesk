require("dotenv").config();

// Validate required environment variables
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("Startup failed: JWT_SECRET must be at least 32 characters long.");
  process.exit(1);
}

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const statsRoutes = require("./routes/statsRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");


const app = express();

// Trust Render's reverse proxy
app.set("trust proxy", 1);

// Security headers
app.use(helmet());

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true
  })
);

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "OpsDesk backend is running!"
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/stats", statsRoutes);

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`OpsDesk server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();

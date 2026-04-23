const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const { config } = require("./config/env");
const { errorHandler } = require("./middleware/error.middleware");
const { generalLimiter } = require("./middleware/rateLimiter.middleware");
const routes = require("./routes");

const app = express();

// -- Core middleware --
app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());
app.use(morgan("dev"));
app.use(generalLimiter);

/**
 * Health check endpoint. Returns a simple JSON response
 * confirming the server is alive and which environment it runs in.
 */
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Vault API is running",
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

// -- API routes --
app.use("/api/v1", routes);

// -- 404 handler for unmatched routes --
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// -- Global error handler (must be last) --
app.use(errorHandler);

module.exports = app;

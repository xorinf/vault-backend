const { config, validateEnv } = require("./config/env");
const { connectDatabase } = require("./config/database");
const { initCloudinary } = require("./config/cloudinary");
const app = require("./app");

/**
 * Application entry point.
 * Validates environment, connects to MongoDB and Cloudinary,
 * then starts the Express server on the configured port.
 */
async function startServer() {
  try {
    validateEnv();
    await connectDatabase();
    initCloudinary();

    app.listen(config.port, () => {
      console.log(
        `[server] Vault API running on port ${config.port} in ${config.nodeEnv} mode`
      );
    });
  } catch (error) {
    console.error(`[server] Failed to start: ${error.message}`);
    process.exit(1);
  }
}

startServer();

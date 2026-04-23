const mongoose = require("mongoose");
const { config } = require("./env");

/**
 * Connects to MongoDB using the URI from environment config.
 * Logs success or exits the process on failure to prevent
 * the server from running without a database connection.
 */
async function connectDatabase() {
  try {
    const conn = await mongoose.connect(config.mongodbUri);
    console.log(`[database] Connected to MongoDB: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[database] Connection failed: ${error.message}`);
    process.exit(1);
  }
}

module.exports = { connectDatabase };

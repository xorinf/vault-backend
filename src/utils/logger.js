/**
 * Simple logger utility that prefixes messages with a timestamp
 * and a severity tag. Keeps console output clean and scannable.
 * Swap this out for Winston or Pino when the project grows.
 */
const logger = {
  info: (message) => {
    console.log(`[${new Date().toISOString()}] [INFO] ${message}`);
  },
  warn: (message) => {
    console.warn(`[${new Date().toISOString()}] [WARN] ${message}`);
  },
  error: (message) => {
    console.error(`[${new Date().toISOString()}] [ERROR] ${message}`);
  },
  debug: (message) => {
    if (process.env.NODE_ENV === "development") {
      console.log(`[${new Date().toISOString()}] [DEBUG] ${message}`);
    }
  },
};

module.exports = { logger };

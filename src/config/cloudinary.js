const { v2: cloudinary } = require("cloudinary");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const { config } = require("./env");

/**
 * Initializes cloudinary with credentials from environment config.
 * Must be called once at app startup before any upload operations.
 */
function initCloudinary() {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
  });
  console.log("[cloudinary] Configured successfully");
}

/**
 * Multer-compatible storage engine that uploads files directly to Cloudinary.
 * Stored in the "vault" folder with auto-detected resource type
 * so it handles both images and PDFs.
 */
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "vault",
    resource_type: "auto",
    allowed_formats: ["jpg", "jpeg", "png", "gif", "pdf", "webp"],
  },
});

module.exports = { cloudinary, storage, initCloudinary };

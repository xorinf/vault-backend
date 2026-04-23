const multer = require("multer");
const { storage } = require("../config/cloudinary");

/**
 * Multer middleware configured with Cloudinary storage.
 * Limits file size to 10MB and only accepts images and PDFs.
 * Use upload.single("file") in routes that accept a file.
 */
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "application/pdf",
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("File type not allowed. Only images and PDFs are accepted."));
    }
  },
});

module.exports = { upload };

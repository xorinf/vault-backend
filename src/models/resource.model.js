const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: 3,
      maxlength: 200,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },
    content: {
      type: String,
      default: "",
    },
    fileUrl: {
      type: String,
      default: "",
    },
    filePublicId: {
      type: String,
      default: "",
    },
    fileType: {
      type: String,
      enum: ["pdf", "image", "note"],
      required: [true, "File type is required"],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    tags: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Tag",
      },
    ],
    subject: {
      type: String,
      required: [true, "Subject is required"],
      index: true,
    },
    semester: {
      type: Number,
      min: 1,
      max: 10,
    },
    voteCount: {
      type: Number,
      default: 0,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["active", "flagged", "removed"],
      default: "active",
    },
  },
  { timestamps: true }
);

/**
 * Text index on title and description for full-text search.
 * Compound index on subject and semester for filtered listing.
 */
resourceSchema.index({ title: "text", description: "text" });
resourceSchema.index({ subject: 1, semester: 1 });
resourceSchema.index({ voteCount: -1 });

const Resource = mongoose.model("Resource", resourceSchema);

module.exports = Resource;

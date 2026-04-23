const mongoose = require("mongoose");

const tagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Tag name is required"],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    category: {
      type: String,
      enum: ["subject", "topic", "keyword"],
      required: [true, "Tag category is required"],
    },
    usageCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

/**
 * Index on category for filtered tag queries.
 * Index on usageCount for "popular tags" endpoint.
 */
tagSchema.index({ category: 1 });
tagSchema.index({ usageCount: -1 });

const Tag = mongoose.model("Tag", tagSchema);

module.exports = Tag;

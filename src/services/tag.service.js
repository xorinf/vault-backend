const Tag = require("../models/tag.model");
const { ApiError } = require("../utils/apiError");

/**
 * Creates a new tag. Throws 409 if a tag with the same
 * name already exists to prevent duplicates.
 */
async function createTag({ name, category }) {
  const existing = await Tag.findOne({ name });
  if (existing) {
    throw new ApiError(409, "Tag already exists");
  }

  const tag = await Tag.create({ name, category });
  return tag;
}

/**
 * Returns all tags, optionally filtered by category.
 */
async function getTags(category) {
  const filter = category ? { category } : {};
  return Tag.find(filter).sort({ name: 1 });
}

/**
 * Returns the top N most-used tags for discovery purposes.
 */
async function getPopularTags(limit = 20) {
  return Tag.find().sort({ usageCount: -1 }).limit(limit);
}

module.exports = { createTag, getTags, getPopularTags };

const { asyncHandler } = require("../utils/asyncHandler");
const { ApiResponse } = require("../utils/apiResponse");
const tagService = require("../services/tag.service");

/**
 * Creates a new tag. Only admins should call this,
 * enforced by the authorize middleware in the route.
 */
const createTag = asyncHandler(async (req, res) => {
  const tag = await tagService.createTag(req.body);
  res.status(201).json(new ApiResponse(201, tag, "Tag created"));
});

/**
 * Returns all tags, optionally filtered by category query param.
 */
const getTags = asyncHandler(async (req, res) => {
  const tags = await tagService.getTags(req.query.category);
  res.status(200).json(new ApiResponse(200, tags, "Tags retrieved"));
});

/**
 * Returns the most popular tags ranked by usage count.
 */
const getPopularTags = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  const tags = await tagService.getPopularTags(limit);
  res.status(200).json(new ApiResponse(200, tags, "Popular tags"));
});

module.exports = { createTag, getTags, getPopularTags };

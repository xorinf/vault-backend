const { asyncHandler } = require("../utils/asyncHandler");
const { ApiResponse } = require("../utils/apiResponse");
const resourceService = require("../services/resource.service");

/**
 * Creates a new resource. Accepts multipart form data
 * with an optional file upload handled by multer middleware.
 */
const createResource = asyncHandler(async (req, res) => {
  const resource = await resourceService.createResource(
    req.body,
    req.file,
    req.user._id
  );
  res.status(201).json(new ApiResponse(201, resource, "Resource created"));
});

/**
 * Returns a paginated list of resources.
 * Query parameters are pre-validated by the validate middleware.
 */
const getResources = asyncHandler(async (req, res) => {
  const result = await resourceService.getResources(req.query);
  res.status(200).json(new ApiResponse(200, result, "Resources retrieved"));
});

/**
 * Returns a single resource by ID and increments its view count.
 */
const getResourceById = asyncHandler(async (req, res) => {
  const resource = await resourceService.getResourceById(req.params.id);
  res.status(200).json(new ApiResponse(200, resource, "Resource retrieved"));
});

/**
 * Updates a resource. Only the author can update their own resource.
 */
const updateResource = asyncHandler(async (req, res) => {
  const resource = await resourceService.updateResource(
    req.params.id,
    req.body,
    req.user._id
  );
  res.status(200).json(new ApiResponse(200, resource, "Resource updated"));
});

/**
 * Deletes a resource. Allowed for the author or an admin.
 */
const deleteResource = asyncHandler(async (req, res) => {
  await resourceService.deleteResource(
    req.params.id,
    req.user._id,
    req.user.role
  );
  res.status(200).json(new ApiResponse(200, null, "Resource deleted"));
});

/**
 * Full-text search across resource titles and descriptions.
 */
const searchResources = asyncHandler(async (req, res) => {
  const { search, page, limit } = req.query;
  const result = await resourceService.searchResources(search, page, limit);
  res.status(200).json(new ApiResponse(200, result, "Search results"));
});

module.exports = {
  createResource,
  getResources,
  getResourceById,
  updateResource,
  deleteResource,
  searchResources,
};

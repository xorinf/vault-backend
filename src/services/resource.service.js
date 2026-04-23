const Resource = require("../models/resource.model");
const Tag = require("../models/tag.model");
const { cloudinary } = require("../config/cloudinary");
const { ApiError } = require("../utils/apiError");

/**
 * Creates a new resource with optional file upload.
 * If tags are provided as an array of tag IDs, they are
 * attached and their usage counts are incremented.
 */
async function createResource(data, file, userId) {
  const resourceData = {
    title: data.title,
    description: data.description,
    content: data.content || "",
    fileType: data.fileType,
    subject: data.subject,
    semester: data.semester,
    author: userId,
  };

  if (file) {
    resourceData.fileUrl = file.path;
    resourceData.filePublicId = file.filename;
  }

  if (data.tags && data.tags.length > 0) {
    resourceData.tags = data.tags;
    await Tag.updateMany(
      { _id: { $in: data.tags } },
      { $inc: { usageCount: 1 } }
    );
  }

  const resource = await Resource.create(resourceData);
  return resource.populate(["author", "tags"]);
}

/**
 * Fetches a paginated list of resources with optional filters
 * for subject, semester, and sort order. Only returns active resources.
 */
async function getResources(query) {
  const { page, limit, subject, semester, sort } = query;

  const filter = { status: "active" };
  if (subject) filter.subject = subject;
  if (semester) filter.semester = semester;

  let sortOption = {};
  switch (sort) {
    case "oldest":
      sortOption = { createdAt: 1 };
      break;
    case "popular":
      sortOption = { voteCount: -1, createdAt: -1 };
      break;
    default:
      sortOption = { createdAt: -1 };
  }

  const skip = (page - 1) * limit;

  const [resources, total] = await Promise.all([
    Resource.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .populate("author", "username avatar")
      .populate("tags", "name category"),
    Resource.countDocuments(filter),
  ]);

  return {
    resources,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

/**
 * Fetches a single resource by ID and increments its view count.
 * Throws 404 if the resource does not exist or has been removed.
 */
async function getResourceById(resourceId) {
  const resource = await Resource.findByIdAndUpdate(
    resourceId,
    { $inc: { viewCount: 1 } },
    { new: true }
  )
    .populate("author", "username avatar")
    .populate("tags", "name category");

  if (!resource || resource.status === "removed") {
    throw new ApiError(404, "Resource not found");
  }

  return resource;
}

/**
 * Updates a resource. Only the resource author can perform this.
 * Returns the updated document with populated references.
 */
async function updateResource(resourceId, data, userId) {
  const resource = await Resource.findById(resourceId);

  if (!resource) {
    throw new ApiError(404, "Resource not found");
  }

  if (resource.author.toString() !== userId.toString()) {
    throw new ApiError(403, "You can only edit your own resources");
  }

  Object.assign(resource, data);
  await resource.save();

  return resource.populate(["author", "tags"]);
}

/**
 * Deletes a resource. Allowed for the resource author or an admin.
 * If the resource had a file on Cloudinary, it is also destroyed.
 */
async function deleteResource(resourceId, userId, userRole) {
  const resource = await Resource.findById(resourceId);

  if (!resource) {
    throw new ApiError(404, "Resource not found");
  }

  const isOwner = resource.author.toString() === userId.toString();
  const isAdmin = userRole === "admin";

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You do not have permission to delete this resource");
  }

  // Clean up the file from Cloudinary if it exists
  if (resource.filePublicId) {
    await cloudinary.uploader.destroy(resource.filePublicId);
  }

  // Decrement tag usage counts
  if (resource.tags && resource.tags.length > 0) {
    await Tag.updateMany(
      { _id: { $in: resource.tags } },
      { $inc: { usageCount: -1 } }
    );
  }

  await Resource.findByIdAndDelete(resourceId);
  return resource;
}

/**
 * Performs a full-text search on resource titles and descriptions.
 * Uses MongoDB text indexes for relevance-ranked results.
 */
async function searchResources(searchTerm, page = 1, limit = 10) {
  const filter = {
    status: "active",
    $text: { $search: searchTerm },
  };

  const skip = (page - 1) * limit;

  const [resources, total] = await Promise.all([
    Resource.find(filter, { score: { $meta: "textScore" } })
      .sort({ score: { $meta: "textScore" } })
      .skip(skip)
      .limit(limit)
      .populate("author", "username avatar")
      .populate("tags", "name category"),
    Resource.countDocuments(filter),
  ]);

  return {
    resources,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

module.exports = {
  createResource,
  getResources,
  getResourceById,
  updateResource,
  deleteResource,
  searchResources,
};

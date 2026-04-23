const Comment = require("../models/comment.model");
const Resource = require("../models/resource.model");
const { ApiError } = require("../utils/apiError");

/**
 * Creates a comment on a resource. If parentComment is provided,
 * it creates a threaded reply under that comment.
 */
async function createComment(resourceId, userId, { content, parentComment }) {
  const resource = await Resource.findById(resourceId);
  if (!resource) {
    throw new ApiError(404, "Resource not found");
  }

  if (parentComment) {
    const parent = await Comment.findById(parentComment);
    if (!parent || parent.resource.toString() !== resourceId) {
      throw new ApiError(404, "Parent comment not found on this resource");
    }
  }

  const comment = await Comment.create({
    content,
    author: userId,
    resource: resourceId,
    parentComment: parentComment || null,
  });

  return comment.populate("author", "username avatar");
}

/**
 * Returns all top-level comments for a resource, sorted newest first.
 * Replies (children) are fetched separately by the client
 * to keep the initial payload small.
 */
async function getComments(resourceId, page = 1, limit = 20) {
  const skip = (page - 1) * limit;

  const [comments, total] = await Promise.all([
    Comment.find({ resource: resourceId, parentComment: null })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("author", "username avatar"),
    Comment.countDocuments({ resource: resourceId, parentComment: null }),
  ]);

  return {
    comments,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

/**
 * Updates a comment's content. Only the comment author can do this.
 */
async function updateComment(commentId, userId, content) {
  const comment = await Comment.findById(commentId);

  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  if (comment.author.toString() !== userId.toString()) {
    throw new ApiError(403, "You can only edit your own comments");
  }

  comment.content = content;
  await comment.save();

  return comment.populate("author", "username avatar");
}

/**
 * Deletes a comment. Allowed for the comment author or an admin.
 * Also removes all child replies to keep the thread clean.
 */
async function deleteComment(commentId, userId, userRole) {
  const comment = await Comment.findById(commentId);

  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  const isOwner = comment.author.toString() === userId.toString();
  const isAdmin = userRole === "admin";

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You do not have permission to delete this comment");
  }

  // Remove child replies as well
  await Comment.deleteMany({ parentComment: commentId });
  await Comment.findByIdAndDelete(commentId);

  return comment;
}

module.exports = { createComment, getComments, updateComment, deleteComment };

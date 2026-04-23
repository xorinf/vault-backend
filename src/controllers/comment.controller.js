const { asyncHandler } = require("../utils/asyncHandler");
const { ApiResponse } = require("../utils/apiResponse");
const commentService = require("../services/comment.service");

/**
 * Creates a comment on a resource.
 */
const createComment = asyncHandler(async (req, res) => {
  const comment = await commentService.createComment(
    req.params.resourceId,
    req.user._id,
    req.body
  );
  res.status(201).json(new ApiResponse(201, comment, "Comment added"));
});

/**
 * Returns paginated comments for a resource.
 * Only top-level comments are returned; replies are fetched separately.
 */
const getComments = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const result = await commentService.getComments(
    req.params.resourceId,
    page,
    limit
  );
  res.status(200).json(new ApiResponse(200, result, "Comments retrieved"));
});

/**
 * Updates a comment. Only the author can edit their own comment.
 */
const updateComment = asyncHandler(async (req, res) => {
  const comment = await commentService.updateComment(
    req.params.id,
    req.user._id,
    req.body.content
  );
  res.status(200).json(new ApiResponse(200, comment, "Comment updated"));
});

/**
 * Deletes a comment. Allowed for the author or an admin.
 * Also removes all child replies.
 */
const deleteComment = asyncHandler(async (req, res) => {
  await commentService.deleteComment(
    req.params.id,
    req.user._id,
    req.user.role
  );
  res.status(200).json(new ApiResponse(200, null, "Comment deleted"));
});

module.exports = { createComment, getComments, updateComment, deleteComment };

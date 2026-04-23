const { z } = require("zod");

/**
 * Validates the request body when creating a comment.
 * Content is required with a reasonable length range.
 * ParentComment is optional and used for threaded replies.
 */
const createCommentSchema = z.object({
  content: z
    .string()
    .min(1, "Comment cannot be empty")
    .max(2000, "Comment must be at most 2000 characters"),
  parentComment: z.string().optional(),
});

/**
 * Validates the request body when editing an existing comment.
 */
const updateCommentSchema = z.object({
  content: z
    .string()
    .min(1, "Comment cannot be empty")
    .max(2000, "Comment must be at most 2000 characters"),
});

module.exports = { createCommentSchema, updateCommentSchema };

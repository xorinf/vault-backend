const { z } = require("zod");

/**
 * Validates the request body when creating a new tag.
 * Name is auto-lowercased. Category determines how the tag is used
 * in search and filtering.
 */
const createTagSchema = z.object({
  name: z
    .string()
    .min(2, "Tag name must be at least 2 characters")
    .max(50, "Tag name must be at most 50 characters")
    .transform((val) => val.toLowerCase().trim()),
  category: z.enum(["subject", "topic", "keyword"]),
});

module.exports = { createTagSchema };

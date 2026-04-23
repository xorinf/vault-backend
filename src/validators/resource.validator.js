const { z } = require("zod");

/**
 * Validates the request body when creating a new resource.
 * Title and description are required. Content is optional
 * since the user might upload a file instead of writing text.
 */
const createResourceSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(200, "Title must be at most 200 characters"),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be at most 2000 characters"),
  content: z.string().optional(),
  fileType: z.enum(["pdf", "image", "note"]),
  subject: z.string().min(1, "Subject is required"),
  semester: z.coerce.number().int().min(1).max(10).optional(),
  tags: z.array(z.string()).optional(),
});

/**
 * Validates the request body when updating an existing resource.
 * All fields are optional so partial updates are supported.
 */
const updateResourceSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().min(10).max(2000).optional(),
  content: z.string().optional(),
  subject: z.string().optional(),
  semester: z.coerce.number().int().min(1).max(10).optional(),
  tags: z.array(z.string()).optional(),
});

/**
 * Validates query parameters for resource listing and search.
 * Provides sensible defaults for pagination.
 */
const resourceQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  subject: z.string().optional(),
  semester: z.coerce.number().int().optional(),
  sort: z.enum(["newest", "oldest", "popular"]).default("newest"),
  search: z.string().optional(),
});

module.exports = {
  createResourceSchema,
  updateResourceSchema,
  resourceQuerySchema,
};

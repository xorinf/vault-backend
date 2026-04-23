const { z } = require("zod");

/**
 * Validates the request body for user registration.
 * Username: 3-30 alphanumeric characters plus underscores.
 * Email: must be a valid email format.
 * Password: minimum 6 characters with at least one number.
 */
const registerSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores"
    ),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .regex(/\d/, "Password must contain at least one number"),
  college: z.string().optional(),
});

/**
 * Validates the request body for user login.
 * Accepts either username or email plus a password.
 */
const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

/**
 * Validates the request body for token refresh.
 * The refresh token can come from cookies or the request body.
 */
const refreshSchema = z.object({
  refreshToken: z.string().optional(),
});

module.exports = { registerSchema, loginSchema, refreshSchema };

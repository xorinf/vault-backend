const { verifyAccessToken } = require("../utils/tokens");
const { ApiError } = require("../utils/apiError");
const User = require("../models/user.model");

/**
 * Extracts the JWT from the Authorization header or cookies,
 * verifies it, and attaches the user object to req.user.
 * Rejects the request with 401 if the token is missing or invalid.
 */
async function authenticate(req, res, next) {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      throw new ApiError(401, "Authentication required");
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.userId).select("-password -refreshToken");

    if (!user) {
      throw new ApiError(401, "User not found. Token may be invalid.");
    }

    req.user = user;
    next();
  } catch (error) {
    next(new ApiError(401, error.message || "Invalid access token"));
  }
}

/**
 * Factory function that returns middleware restricting access
 * to users whose role is included in the allowed roles list.
 * Must be used after the authenticate middleware.
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Authentication required"));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, "You do not have permission to perform this action"));
    }
    next();
  };
}

module.exports = { authenticate, authorize };

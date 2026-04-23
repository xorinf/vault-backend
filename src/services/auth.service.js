const User = require("../models/user.model");
const { ApiError } = require("../utils/apiError");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../utils/tokens");

/**
 * Creates a new user account after checking for duplicate
 * email and username. Returns the user and both tokens.
 */
async function registerUser({ username, email, password, college }) {
  const existingUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existingUser) {
    if (existingUser.email === email) {
      throw new ApiError(409, "Email already registered");
    }
    throw new ApiError(409, "Username already taken");
  }

  const user = await User.create({ username, email, password, college });

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshToken = refreshToken;
  await user.save();

  return {
    user: user.toSafeObject(),
    accessToken,
    refreshToken,
  };
}

/**
 * Authenticates a user by email and password.
 * Returns the user and a fresh pair of tokens on success.
 */
async function loginUser({ email, password }) {
  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshToken = refreshToken;
  await user.save();

  return {
    user: user.toSafeObject(),
    accessToken,
    refreshToken,
  };
}

/**
 * Issues a new access token using a valid refresh token.
 * Also rotates the refresh token to prevent reuse attacks.
 */
async function refreshTokens(incomingRefreshToken) {
  if (!incomingRefreshToken) {
    throw new ApiError(401, "Refresh token is required");
  }

  const decoded = verifyRefreshToken(incomingRefreshToken);
  const user = await User.findById(decoded.userId);

  if (!user) {
    throw new ApiError(401, "Invalid refresh token");
  }

  if (user.refreshToken !== incomingRefreshToken) {
    throw new ApiError(401, "Refresh token has been revoked");
  }

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshToken = refreshToken;
  await user.save();

  return { accessToken, refreshToken };
}

/**
 * Clears the stored refresh token so it can no longer be used.
 * The client should also discard its copy of both tokens.
 */
async function logoutUser(userId) {
  await User.findByIdAndUpdate(userId, { refreshToken: "" });
}

/**
 * Returns the user profile for the given user ID.
 * Excludes sensitive fields like password and refresh token.
 */
async function getCurrentUser(userId) {
  const user = await User.findById(userId).select("-password -refreshToken");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user;
}

module.exports = {
  registerUser,
  loginUser,
  refreshTokens,
  logoutUser,
  getCurrentUser,
};

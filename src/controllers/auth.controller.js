const { asyncHandler } = require("../utils/asyncHandler");
const { ApiResponse } = require("../utils/apiResponse");
const authService = require("../services/auth.service");

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

/**
 * Handles user registration. Sets tokens in cookies
 * and also returns them in the response body for
 * clients that prefer header-based auth.
 */
const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);

  res
    .status(201)
    .cookie("accessToken", result.accessToken, cookieOptions)
    .cookie("refreshToken", result.refreshToken, cookieOptions)
    .json(new ApiResponse(201, result, "User registered successfully"));
});

/**
 * Handles user login. Same dual token delivery as register.
 */
const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);

  res
    .status(200)
    .cookie("accessToken", result.accessToken, cookieOptions)
    .cookie("refreshToken", result.refreshToken, cookieOptions)
    .json(new ApiResponse(200, result, "Login successful"));
});

/**
 * Issues new tokens using the refresh token from cookies or body.
 * Rotates the refresh token on each use.
 */
const refresh = asyncHandler(async (req, res) => {
  const incomingToken =
    req.cookies?.refreshToken || req.body.refreshToken;

  const result = await authService.refreshTokens(incomingToken);

  res
    .status(200)
    .cookie("accessToken", result.accessToken, cookieOptions)
    .cookie("refreshToken", result.refreshToken, cookieOptions)
    .json(new ApiResponse(200, result, "Tokens refreshed"));
});

/**
 * Returns the profile of the currently authenticated user.
 */
const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user._id);
  res.status(200).json(new ApiResponse(200, user, "Current user"));
});

/**
 * Clears tokens from cookies and invalidates the refresh token
 * on the server side.
 */
const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser(req.user._id);

  res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, null, "Logged out successfully"));
});

module.exports = { register, login, refresh, me, logout };

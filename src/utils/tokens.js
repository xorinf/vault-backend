const jwt = require("jsonwebtoken");
const { config } = require("../config/env");

/**
 * Generates a short-lived access token for authenticating API requests.
 * Contains the user ID and role in the payload.
 */
function generateAccessToken(userId, role) {
  return jwt.sign({ userId, role }, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpiry,
  });
}

/**
 * Generates a long-lived refresh token used to obtain new access tokens.
 * Only contains the user ID since it is stored server-side.
 */
function generateRefreshToken(userId) {
  return jwt.sign({ userId }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiry,
  });
}

/**
 * Verifies and decodes an access token.
 * Throws if the token is expired or tampered with.
 */
function verifyAccessToken(token) {
  return jwt.verify(token, config.jwt.accessSecret);
}

/**
 * Verifies and decodes a refresh token.
 * Throws if the token is expired or tampered with.
 */
function verifyRefreshToken(token) {
  return jwt.verify(token, config.jwt.refreshSecret);
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};

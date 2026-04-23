const Vote = require("../models/vote.model");
const Resource = require("../models/resource.model");
const { ApiError } = require("../utils/apiError");

/**
 * Casts or updates a vote on a resource.
 * If the user already voted the same way, it is a no-op.
 * If they switch direction, the old vote is replaced and
 * the resource vote count is adjusted accordingly.
 */
async function castVote(userId, resourceId, type) {
  const resource = await Resource.findById(resourceId);
  if (!resource) {
    throw new ApiError(404, "Resource not found");
  }

  const existingVote = await Vote.findOne({ user: userId, resource: resourceId });

  if (existingVote) {
    if (existingVote.type === type) {
      return { message: "You already voted this way", vote: existingVote };
    }

    // Switching vote direction: reverse old vote and apply new one
    const adjustment = type === "upvote" ? 2 : -2;
    existingVote.type = type;
    await existingVote.save();
    await Resource.findByIdAndUpdate(resourceId, { $inc: { voteCount: adjustment } });

    return { message: "Vote updated", vote: existingVote };
  }

  // New vote
  const vote = await Vote.create({ user: userId, resource: resourceId, type });
  const adjustment = type === "upvote" ? 1 : -1;
  await Resource.findByIdAndUpdate(resourceId, { $inc: { voteCount: adjustment } });

  return { message: "Vote cast", vote };
}

/**
 * Removes a user's vote from a resource.
 * Adjusts the denormalized vote count on the resource accordingly.
 */
async function removeVote(userId, resourceId) {
  const vote = await Vote.findOneAndDelete({ user: userId, resource: resourceId });

  if (!vote) {
    throw new ApiError(404, "You have not voted on this resource");
  }

  const adjustment = vote.type === "upvote" ? -1 : 1;
  await Resource.findByIdAndUpdate(resourceId, { $inc: { voteCount: adjustment } });

  return { message: "Vote removed" };
}

/**
 * Returns the current user's vote status on a resource,
 * or null if they have not voted.
 */
async function getVoteStatus(userId, resourceId) {
  const vote = await Vote.findOne({ user: userId, resource: resourceId });
  return vote;
}

module.exports = { castVote, removeVote, getVoteStatus };

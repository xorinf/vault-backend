const { asyncHandler } = require("../utils/asyncHandler");
const { ApiResponse } = require("../utils/apiResponse");
const voteService = require("../services/vote.service");

/**
 * Casts or updates a vote on a resource.
 */
const castVote = asyncHandler(async (req, res) => {
  const result = await voteService.castVote(
    req.user._id,
    req.params.resourceId,
    req.body.type
  );
  res.status(200).json(new ApiResponse(200, result, result.message));
});

/**
 * Removes the current user's vote from a resource.
 */
const removeVote = asyncHandler(async (req, res) => {
  const result = await voteService.removeVote(
    req.user._id,
    req.params.resourceId
  );
  res.status(200).json(new ApiResponse(200, null, result.message));
});

/**
 * Returns the current user's vote status on a resource.
 */
const getVoteStatus = asyncHandler(async (req, res) => {
  const vote = await voteService.getVoteStatus(
    req.user._id,
    req.params.resourceId
  );
  res.status(200).json(
    new ApiResponse(200, { voted: !!vote, type: vote?.type || null }, "Vote status")
  );
});

module.exports = { castVote, removeVote, getVoteStatus };

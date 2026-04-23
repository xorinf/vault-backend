const { z } = require("zod");

/**
 * Validates the vote type when casting a vote.
 * Only upvote and downvote are allowed.
 */
const voteSchema = z.object({
  type: z.enum(["upvote", "downvote"]),
});

module.exports = { voteSchema };

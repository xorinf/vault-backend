const { Router } = require("express");
const voteController = require("../controllers/vote.controller");
const { validate } = require("../middleware/validate.middleware");
const { authenticate } = require("../middleware/auth.middleware");
const { voteSchema } = require("../validators/vote.validator");

const router = Router();

router.post(
  "/resources/:resourceId",
  authenticate,
  validate(voteSchema),
  voteController.castVote
);

router.delete(
  "/resources/:resourceId",
  authenticate,
  voteController.removeVote
);

router.get(
  "/resources/:resourceId",
  authenticate,
  voteController.getVoteStatus
);

module.exports = router;

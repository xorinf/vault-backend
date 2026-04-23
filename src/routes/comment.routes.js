const { Router } = require("express");
const commentController = require("../controllers/comment.controller");
const { validate } = require("../middleware/validate.middleware");
const { authenticate } = require("../middleware/auth.middleware");
const {
  createCommentSchema,
  updateCommentSchema,
} = require("../validators/comment.validator");

const router = Router();

router.get("/resources/:resourceId", commentController.getComments);

router.post(
  "/resources/:resourceId",
  authenticate,
  validate(createCommentSchema),
  commentController.createComment
);

router.put(
  "/:id",
  authenticate,
  validate(updateCommentSchema),
  commentController.updateComment
);

router.delete("/:id", authenticate, commentController.deleteComment);

module.exports = router;

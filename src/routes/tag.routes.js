const { Router } = require("express");
const tagController = require("../controllers/tag.controller");
const { validate } = require("../middleware/validate.middleware");
const { authenticate, authorize } = require("../middleware/auth.middleware");
const { createTagSchema } = require("../validators/tag.validator");

const router = Router();

router.get("/", tagController.getTags);

router.get("/popular", tagController.getPopularTags);

router.post(
  "/",
  authenticate,
  authorize("admin"),
  validate(createTagSchema),
  tagController.createTag
);

module.exports = router;

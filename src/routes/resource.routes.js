const { Router } = require("express");
const resourceController = require("../controllers/resource.controller");
const { validate } = require("../middleware/validate.middleware");
const { authenticate } = require("../middleware/auth.middleware");
const { upload } = require("../middleware/upload.middleware");
const {
  createResourceSchema,
  updateResourceSchema,
  resourceQuerySchema,
} = require("../validators/resource.validator");

const router = Router();

router.get(
  "/",
  validate(resourceQuerySchema, "query"),
  resourceController.getResources
);

router.get("/search", resourceController.searchResources);

router.get("/:id", resourceController.getResourceById);

router.post(
  "/",
  authenticate,
  upload.single("file"),
  validate(createResourceSchema),
  resourceController.createResource
);

router.put(
  "/:id",
  authenticate,
  validate(updateResourceSchema),
  resourceController.updateResource
);

router.delete("/:id", authenticate, resourceController.deleteResource);

module.exports = router;

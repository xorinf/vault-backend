const { Router } = require("express");
const authRoutes = require("./auth.routes");
const resourceRoutes = require("./resource.routes");
const voteRoutes = require("./vote.routes");
const tagRoutes = require("./tag.routes");
const commentRoutes = require("./comment.routes");

const router = Router();

/**
 * Aggregates all route modules under a single /api/v1 prefix.
 * Each module handles its own sub-routing and middleware.
 */
router.use("/auth", authRoutes);
router.use("/resources", resourceRoutes);
router.use("/votes", voteRoutes);
router.use("/tags", tagRoutes);
router.use("/comments", commentRoutes);

module.exports = router;

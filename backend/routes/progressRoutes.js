const express = require("express");
const {
  listProgress,
  upsertProgress
} = require("../controllers/progressController");
const {
  requireAuth,
  requireProgressReadAccess,
  requireProgressWriteAccess
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/:type", requireAuth, requireProgressReadAccess, listProgress);
router.put("/:type/:studentKey/:itemId", requireAuth, requireProgressWriteAccess, upsertProgress);

module.exports = router;

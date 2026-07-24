const express = require("express");
const {
  deleteContent,
  listContent,
  upsertContent
} = require("../controllers/contentController");
const { requireAuth, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/:type", requireAuth, listContent);
router.post("/:type", requireAuth, requireRole("guru"), upsertContent);
router.put("/:type/:id", requireAuth, requireRole("guru"), upsertContent);
router.delete("/:type/:id", requireAuth, requireRole("guru"), deleteContent);

module.exports = router;

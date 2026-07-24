const express = require("express");
const { listUsers, login, register, resetPassword } = require("../controllers/authController");
const { requireAuth, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});
router.get("/users", requireAuth, requireRole("guru"), listUsers);
router.post("/login", login);
router.post("/register", register);
router.post("/forgot-password", resetPassword);

module.exports = router;

const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const requireAdmin = require("../middleware/requireAdmin");
const users = require("../controllers/users.controller");

const router = express.Router();

router.get("/me", requireAuth, users.getMe);
router.put("/me", requireAuth, users.updateMe);

// admin
router.get("/", requireAuth, requireAdmin, users.listUsers);
router.put("/:id/role", requireAuth, requireAdmin, users.setRole);
router.delete("/:id", requireAuth, requireAdmin, users.deleteUser);

module.exports = router;

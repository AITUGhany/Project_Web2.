const express = require("express");
const multer = require("multer");
const path = require("path");
const requireAuth = require("../middleware/requireAuth");
const posts = require("../controllers/posts.controller");

const router = express.Router();

// uploads config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "..", "uploads")),
  filename: (req, file, cb) => {
    const safe = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname || "").toLowerCase() || ".jpg";
    cb(null, safe + ext);
  }
});
const upload = multer({ storage });

// public
router.get("/", posts.listPosts);
router.get("/tags", posts.listTags);
router.get("/:id", posts.getPost);

// protected
router.post("/", requireAuth, upload.single("image"), posts.createPost);
router.put("/:id", requireAuth, upload.single("image"), posts.updatePost);
router.delete("/:id", requireAuth, posts.deletePost);

router.post("/:id/comments", requireAuth, posts.addComment);
router.post("/:id/like", requireAuth, posts.toggleLike);

module.exports = router;

const Post = require("../models/Post");
const Comment = require("../models/Comment");
const Like = require("../models/Like");
const Tag = require("../models/Tag");

function parseTags(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  return String(input)
    .split(",")
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
}

async function syncTagCounts(tags) {
  // best-effort: upsert tags and update postsCount from posts
  if (!tags || tags.length === 0) return;
  await Promise.all(
    tags.map(async (name) => {
      await Tag.updateOne(
        { name },
        { $setOnInsert: { name } },
        { upsert: true }
      );
    })
  );
}

exports.listPosts = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || "1", 10));
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit || "6", 10)));
    const q = String(req.query.q || "").trim();
    const tag = String(req.query.tag || "").trim().toLowerCase();

    const filter = {};
    if (q) filter.$text = { $search: q };
    if (tag) filter.tags = tag;

    const sort = q ? { score: { $meta: "textScore" }, createdAt: -1 } : { createdAt: -1 };

    const [items, total] = await Promise.all([
      Post.find(filter)
        .select("title author tags createdAt likesCount commentsCount imageUrl")
        .populate("author", "username")
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Post.countDocuments(filter)
    ]);

    res.json({
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      items
    });
  } catch (e) {
    res.status(500).json({ message: "List posts error" });
  }
};

exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("author", "username")
      .lean();
    if (!post) return res.status(404).json({ message: "Post not found" });

    const comments = await Comment.find({ post: post._id })
      .populate("author", "username")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    res.json({ post, comments });
  } catch (e) {
    res.status(500).json({ message: "Get post error" });
  }
};

exports.createPost = async (req, res) => {
  try {
    const { title, content, tags } = req.body || {};
    if (!title || !content) return res.status(400).json({ message: "title and content required" });

    const normalizedTags = parseTags(tags);
    await syncTagCounts(normalizedTags);

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : "";

    const post = await Post.create({
      title: String(title).trim(),
      content: String(content).trim(),
      tags: normalizedTags,
      author: req.user._id,
      imageUrl
    });

    res.status(201).json(post);
  } catch (e) {
    res.status(500).json({ message: "Create post error" });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const { title, content, tags } = req.body || {};
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const isOwner = post.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) return res.status(403).json({ message: "Not allowed" });

    if (title) post.title = String(title).trim();
    if (content) post.content = String(content).trim();
    if (tags !== undefined) {
      const normalizedTags = parseTags(tags);
      await syncTagCounts(normalizedTags);
      post.tags = normalizedTags;
    }
    if (req.file) post.imageUrl = `/uploads/${req.file.filename}`;

    await post.save();
    res.json(post);
  } catch (e) {
    res.status(500).json({ message: "Update post error" });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const isOwner = post.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) return res.status(403).json({ message: "Not allowed" });

    await Promise.all([
      Comment.deleteMany({ post: post._id }),
      Like.deleteMany({ post: post._id })
    ]);
    await post.deleteOne();

    res.json({ message: "Deleted" });
  } catch (e) {
    res.status(500).json({ message: "Delete post error" });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { text } = req.body || {};
    if (!text) return res.status(400).json({ message: "text required" });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const comment = await Comment.create({
      post: post._id,
      author: req.user._id,
      text: String(text).trim()
    });

    post.commentsCount += 1;
    await post.save();

    const populated = await Comment.findById(comment._id).populate("author", "username").lean();
    res.status(201).json(populated);
  } catch (e) {
    res.status(500).json({ message: "Add comment error" });
  }
};

exports.toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const key = { post: post._id, user: req.user._id };

    const existing = await Like.findOne(key);
    if (existing) {
      await existing.deleteOne();
      post.likesCount = Math.max(0, post.likesCount - 1);
      await post.save();
      return res.json({ liked: false, likesCount: post.likesCount });
    }

    await Like.create(key);
    post.likesCount += 1;
    await post.save();
    return res.json({ liked: true, likesCount: post.likesCount });
  } catch (e) {
    // if unique index race:
    return res.status(500).json({ message: "Like error" });
  }
};

exports.listTags = async (req, res) => {
  try {
    const tags = await Tag.find({})
      .sort({ name: 1 })
      .select("name")
      .limit(200)
      .lean();
    res.json({ items: tags.map(t => t.name) });
  } catch (e) {
    res.status(500).json({ message: "Tags error" });
  }
};

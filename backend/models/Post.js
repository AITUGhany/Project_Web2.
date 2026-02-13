const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 160 },
    content: { type: String, required: true, trim: true, minlength: 10 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    tags: [{ type: String, trim: true, lowercase: true }],
    imageUrl: { type: String, default: "" },
    // cached counters for fast feed
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

postSchema.index({ title: "text", content: "text" });
postSchema.index({ tags: 1, createdAt: -1 });

module.exports = mongoose.model("Post", postSchema);

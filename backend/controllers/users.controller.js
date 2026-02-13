const bcrypt = require("bcryptjs");
const User = require("../models/User");

exports.getMe = async (req, res) => {
  res.json({ user: req.user });
};

exports.updateMe = async (req, res) => {
  try {
    const { username, password } = req.body || {};
    const user = await User.findById(req.user._id);

    if (username) user.username = String(username).trim();

    if (password) {
      if (String(password).length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 chars" });
      }
      user.passwordHash = await bcrypt.hash(password, 10);
    }

    await user.save();
    res.json({ user: { id: user._id, username: user.username, email: user.email, role: user.role } });
  } catch (e) {
    res.status(500).json({ message: "Update profile error" });
  }
};

exports.listUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select("_id username email role createdAt")
      .sort({ createdAt: -1 })
      .limit(300)
      .lean();
    res.json({ items: users });
  } catch (e) {
    res.status(500).json({ message: "List users error" });
  }
};

exports.setRole = async (req, res) => {
  try {
    const { role } = req.body || {};
    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ message: "role must be user or admin" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select("_id username email role");

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ user });
  } catch (e) {
    res.status(500).json({ message: "Set role error" });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot delete yourself" });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Deleted" });
  } catch (e) {
    res.status(500).json({ message: "Delete user error" });
  }
};

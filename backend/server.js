const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

const authRoutes = require("./routes/auth.routes");
const postsRoutes = require("./routes/posts.routes");
const usersRoutes = require("./routes/users.routes");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// static (frontend + images)
const projectRoot = path.join(__dirname, "..");
app.use(express.static(projectRoot));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api", (req, res) => res.json({ message: "API OK" }));

app.use("/api/auth", authRoutes);
app.use("/api/posts", postsRoutes);
app.use("/api/users", usersRoutes);

// fallback: open feed by default
app.get("/", (req, res) => {
  res.sendFile(path.join(projectRoot, "pages", "posts.html"));
});

const PORT = process.env.PORT || 3000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on ${PORT}`));
  })
  .catch((e) => console.error("Mongo error:", e));

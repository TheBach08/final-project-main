const express = require("express");
const mongoose = require("mongoose");
const Post = require("../db/postModel");
const User = require("../db/userModel");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

router.get("/postsOfUser/:id", requireAuth, async (request, response) => {
  const { id } = request.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: `Invalid user id: ${id}` });
  }

  try {
    const user = await User.findById(id).select("_id").lean();
    if (!user) {
      return response
        .status(400)
        .json({ message: `User with id ${id} not found` });
    }

    const posts = await Post.find({ user_id: id })
      .select("_id user_id title content date_time")
      .sort({ date_time: -1 })
      .lean();

    return response.status(200).json(posts);
  } catch (error) {
    console.error(`Error fetching posts for user ${id}:`, error);
    return response
      .status(500)
      .json({ message: "Failed to fetch posts of user" });
  }
});

module.exports = router;

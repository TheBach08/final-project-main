const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

/**
 * POST /
 * Register a new user account. Public endpoint.
 */
router.post("/", async (request, response) => {
  const {
    login_name: loginName,
    password,
    first_name: firstName,
    last_name: lastName,
    location = "",
    description = "",
    occupation = "",
  } = request.body || {};

  if (typeof loginName !== "string" || loginName.trim().length === 0) {
    return response.status(400).json({ message: "Login name is required" });
  }
  if (typeof password !== "string" || password.trim().length === 0) {
    return response.status(400).json({ message: "Password is required" });
  }
  if (typeof firstName !== "string" || firstName.trim().length === 0) {
    return response.status(400).json({ message: "First name is required" });
  }
  if (typeof lastName !== "string" || lastName.trim().length === 0) {
    return response.status(400).json({ message: "Last name is required" });
  }

  const trimmedLoginName = loginName.trim();

  try {
    const existing = await User.findOne({ login_name: trimmedLoginName }).lean();
    if (existing) {
      return response
        .status(400)
        .json({ message: "Login name already exists" });
    }

    const createdUser = await User.create({
      login_name: trimmedLoginName,
      password,
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      location: typeof location === "string" ? location.trim() : "",
      description: typeof description === "string" ? description.trim() : "",
      occupation: typeof occupation === "string" ? occupation.trim() : "",
    });

    return response.status(200).json({
      _id: createdUser._id,
      login_name: createdUser.login_name,
      first_name: createdUser.first_name,
      last_name: createdUser.last_name,
      location: createdUser.location,
      description: createdUser.description,
      occupation: createdUser.occupation,
    });
  } catch (error) {
    console.error("Error registering user:", error);
    return response.status(500).json({ message: "Failed to register user" });
  }
});

/**
 * GET /list
 * Return the list of users with minimal properties (_id, first_name, last_name)
 * for the navigation sidebar. Requires authentication.
 */
router.get("/list", requireAuth, async (request, response) => {
  try {
    const users = await User.find({})
      .select("_id first_name last_name")
      .lean();

    const result = users.map((user) => ({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
    }));

    return response.status(200).json(result);
  } catch (error) {
    console.error("Error fetching user list:", error);
    return response.status(500).json({ message: "Failed to fetch user list" });
  }
});

/**
 * GET /:id
 * Return detailed user info (_id, first_name, last_name, location, description, occupation).
 * Requires authentication.
 */
router.get("/:id", requireAuth, async (request, response) => {
  const { id } = request.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: `Invalid user id: ${id}` });
  }

  try {
    const user = await User.findById(id)
      .select("_id first_name last_name location description occupation")
      .lean();

    if (!user) {
      return response
        .status(400)
        .json({ message: `User with id ${id} not found` });
    }

    return response.status(200).json({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      location: user.location,
      description: user.description,
      occupation: user.occupation,
    });
  } catch (error) {
    console.error(`Error fetching user ${id}:`, error);
    return response.status(500).json({ message: "Failed to fetch user" });
  }
});

module.exports = router;

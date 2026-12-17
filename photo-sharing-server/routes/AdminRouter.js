const express = require("express");
const User = require("../db/userModel");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

/**
 * POST /login
 * Authenticate a user using login_name and password and create an Express session.
 */
router.post("/login", async (request, response) => {
  const { login_name: loginName, password } = request.body || {};

  if (
    typeof loginName !== "string" ||
    loginName.trim().length === 0 ||
    typeof password !== "string" ||
    password.length === 0
  ) {
    return response
      .status(400)
      .json({ message: "Login name and password are required" });
  }

  try {
    const user = await User.findOne({ login_name: loginName.trim() }).lean();

    if (!user || user.password !== password) {
      return response
        .status(400)
        .json({ message: "Invalid login name or password" });
    }

    const sessionUser = {
      _id: String(user._id),
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
    };

    request.session.user = sessionUser;

    return response.status(200).json(sessionUser);
  } catch (error) {
    console.error("Error logging in user:", error);
    return response.status(500).json({ message: "Failed to log in" });
  }
});

/**
 * POST /logout
 * Destroy the current user's session. Returns 400 if no user is logged in.
 */
router.post("/logout", (request, response) => {
  if (!request.session || !request.session.user) {
    return response
      .status(400)
      .json({ message: "No user is currently logged in" });
  }

  return request.session.destroy((error) => {
    if (error) {
      console.error("Error destroying session:", error);
      return response.status(500).json({ message: "Failed to log out" });
    }
    response.clearCookie("connect.sid");
    return response.status(200).json({ message: "Logged out successfully" });
  });
});

/**
 * GET /session
 * Return the currently logged-in session user (or 401 if not logged in).
 */
router.get("/session", requireAuth, (request, response) => {
  return response.status(200).json(request.session.user);
});

module.exports = router;

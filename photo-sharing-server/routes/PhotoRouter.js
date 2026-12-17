const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

const imagesDir = path.join(__dirname, "..", "images");
fs.mkdirSync(imagesDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (request, file, cb) => {
    cb(null, imagesDir);
  },
  filename: (request, file, cb) => {
    const ext = path.extname(file.originalname || "") || ".jpg";
    const uniqueName = `U${Date.now()}-${crypto
      .randomBytes(6)
      .toString("hex")}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { files: 1 },
});

/**
 * GET /photosOfUser/:id
 * Return all photos of a user along with their comments and minimal comment author info.
 */
router.get("/photosOfUser/:id", requireAuth, async (request, response) => {
  const { id } = request.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: `Invalid user id: ${id}` });
  }

  try {
    const [user, photos] = await Promise.all([
      User.findById(id).select("_id").lean(),
      Photo.find({ user_id: id })
        .select("_id user_id comments file_name date_time")
        .lean(),
    ]);

    if (!user) {
      return response
        .status(400)
        .json({ message: `User with id ${id} not found` });
    }

    const commentUserIdSet = new Set();
    photos.forEach((photo) => {
      (photo.comments || []).forEach((comment) => {
        if (comment.user_id) {
          commentUserIdSet.add(String(comment.user_id));
        }
      });
    });

    const uniqueUserIds = Array.from(commentUserIdSet);
    const commentUsers =
      uniqueUserIds.length > 0
        ? await User.find({ _id: { $in: uniqueUserIds } })
            .select("_id first_name last_name")
            .lean()
        : [];

    const userMap = new Map();
    commentUsers.forEach((commentUser) => {
      userMap.set(String(commentUser._id), {
        _id: commentUser._id,
        first_name: commentUser.first_name,
        last_name: commentUser.last_name,
      });
    });

    const formattedPhotos = photos.map((photo) => ({
      _id: photo._id,
      user_id: photo.user_id,
      file_name: photo.file_name,
      date_time: photo.date_time,
      comments: (photo.comments || []).map((comment) => ({
        _id: comment._id,
        comment: comment.comment,
        date_time: comment.date_time,
        user: comment.user_id
          ? userMap.get(String(comment.user_id)) || null
          : null,
      })),
    }));

    return response.status(200).json(formattedPhotos);
  } catch (error) {
    console.error(`Error fetching photos for user ${id}:`, error);
    return response
      .status(500)
      .json({ message: "Failed to fetch photos of user" });
  }
});

/**
 * POST /commentsOfPhoto/:photo_id
 * Add a comment to the specified photo by the currently logged-in user.
 */
router.post(
  "/commentsOfPhoto/:photo_id",
  requireAuth,
  async (request, response) => {
    const { photo_id: photoId } = request.params;
    const { comment } = request.body || {};

    if (!mongoose.Types.ObjectId.isValid(photoId)) {
      return response
        .status(400)
        .json({ message: `Invalid photo id: ${photoId}` });
    }

    if (typeof comment !== "string" || comment.trim().length === 0) {
      return response.status(400).json({ message: "Comment cannot be empty" });
    }

    try {
      const photo = await Photo.findById(photoId);
      if (!photo) {
        return response
          .status(400)
          .json({ message: `Photo with id ${photoId} not found` });
      }

      const sessionUser = request.session.user;
      const newComment = {
        comment: comment.trim(),
        date_time: new Date(),
        user_id: sessionUser._id,
      };

      photo.comments.push(newComment);
      await photo.save();

      const savedComment = photo.comments[photo.comments.length - 1];

      return response.status(200).json({
        _id: savedComment._id,
        comment: savedComment.comment,
        date_time: savedComment.date_time,
        user: {
          _id: sessionUser._id,
          first_name: sessionUser.first_name,
          last_name: sessionUser.last_name,
        },
      });
    } catch (error) {
      console.error(`Error adding comment to photo ${photoId}:`, error);
      return response.status(500).json({ message: "Failed to add comment" });
    }
  }
);

async function handlePhotoUpload(request, response) {
  const uploadedFile =
    request.file ||
    (Array.isArray(request.files) && request.files.length > 0
      ? request.files[0]
      : null);

  if (!uploadedFile) {
    return response.status(400).json({ message: "No photo file uploaded" });
  }

  try {
    const createdPhoto = await Photo.create({
      file_name: uploadedFile.filename,
      date_time: new Date(),
      user_id: request.session.user._id,
      comments: [],
    });

    return response.status(200).json({
      _id: createdPhoto._id,
      user_id: createdPhoto.user_id,
      file_name: createdPhoto.file_name,
      date_time: createdPhoto.date_time,
      comments: [],
    });
  } catch (error) {
    console.error("Error saving uploaded photo:", error);
    return response.status(500).json({ message: "Failed to save photo" });
  }
}

router.post("/photos/new", requireAuth, upload.any(), handlePhotoUpload);
router.post("/new", requireAuth, upload.any(), handlePhotoUpload);

module.exports = router;

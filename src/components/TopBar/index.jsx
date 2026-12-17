import React, { useEffect, useState } from "react";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Toolbar,
  Typography,
} from "@mui/material";
import { Link, useMatch } from "react-router-dom";

import fetchModel, { postFormData, postModel } from "../../lib/fetchModelData";
import "./styles.css";

/**
 * Define TopBar, a React component of Project 4.
 */
function TopBar({ currentUser, onLogout, onPhotoUploaded }) {
  const userDetailMatch = useMatch("/users/:userId");
  const userPhotosMatch = useMatch("/photos/:userId");
  const userPostsMatch = useMatch("/posts/:userId");
  const usersListMatch = useMatch("/users");

  const activeUserId =
    userDetailMatch?.params.userId ||
    userPhotosMatch?.params.userId ||
    userPostsMatch?.params.userId ||
    null;

  const [contextTitle, setContextTitle] = useState("Photo Sharing App");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    if (!currentUser) {
      setContextTitle("Please Login");
      return undefined;
    }

    if (!activeUserId) {
      setContextTitle(usersListMatch ? "User List" : "Photo Sharing App");
      return undefined;
    }

    fetchModel(`/api/user/${activeUserId}`)
      .then((user) => {
        if (cancelled) {
          return;
        }
        const fullName = `${user.first_name} ${user.last_name}`;
        if (userPhotosMatch) {
          setContextTitle(`Photos of ${fullName}`);
        } else if (userPostsMatch) {
          setContextTitle(`Posts by ${fullName}`);
        } else {
          setContextTitle(fullName);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setContextTitle(
            userPhotosMatch
              ? "User Photos"
              : userPostsMatch
                ? "User Posts"
                : "User Details"
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    currentUser,
    activeUserId,
    userPhotosMatch,
    userPostsMatch,
    usersListMatch,
  ]);

  const handleLogoutClick = async () => {
    try {
      await postModel("/admin/logout", {});
    } catch (err) {
      // Clear local auth state even if the session already expired.
    }
    onLogout();
  };

  const handleOpenUpload = () => {
    setSelectedFile(null);
    setUploadError("");
    setUploadOpen(true);
  };

  const handleCloseUpload = () => {
    if (!uploading) {
      setUploadOpen(false);
    }
  };

  const handleUploadSubmit = async (event) => {
    event.preventDefault();
    if (!selectedFile) {
      setUploadError("Please select a photo file to upload.");
      return;
    }

    const formData = new FormData();
    formData.append("uploadedphoto", selectedFile);

    setUploading(true);
    setUploadError("");
    try {
      const createdPhoto = await postFormData("/photos/new", formData);
      setUploadOpen(false);
      setSelectedFile(null);
      if (onPhotoUploaded) {
        onPhotoUploaded(createdPhoto);
      }
    } catch (err) {
      setUploadError(err.message || "Failed to upload photo.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <AppBar className="topbar-appBar" position="absolute">
        <Toolbar className="topbar-toolbar">
          <Typography
            variant="h6"
            color="inherit"
            component={Link}
            to="/"
            className="topbar-brand"
          >
            Đào Công Sơn
          </Typography>

          <Box className="topbar-right">
            {currentUser ? (
              <>
                <Typography
                  variant="subtitle1"
                  color="inherit"
                  className="topbar-context"
                >
                  {contextTitle}
                </Typography>
                <Typography variant="subtitle1" color="inherit">
                  Hi {currentUser.first_name}
                </Typography>
                <Button
                  color="inherit"
                  variant="outlined"
                  size="small"
                  onClick={handleOpenUpload}
                >
                  Add Photo
                </Button>
                <Button
                  color="inherit"
                  variant="outlined"
                  size="small"
                  onClick={handleLogoutClick}
                >
                  Logout
                </Button>
              </>
            ) : (
              <Typography variant="h6" color="inherit">
                Please Login
              </Typography>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Dialog open={uploadOpen} onClose={handleCloseUpload} fullWidth maxWidth="xs">
        <form onSubmit={handleUploadSubmit}>
          <DialogTitle>Add New Photo</DialogTitle>
          <DialogContent>
            {uploadError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {uploadError}
              </Alert>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                setSelectedFile(e.target.files?.[0] || null);
                setUploadError("");
              }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseUpload} disabled={uploading}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={uploading}>
              {uploading ? "Uploading..." : "Upload"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}

export default TopBar;

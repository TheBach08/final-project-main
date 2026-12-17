import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  CircularProgress,
  Divider,
  Link as MuiLink,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useParams } from "react-router-dom";

import fetchModel, {
  API_BASE_URL,
  postModel,
} from "../../lib/fetchModelData";
import formatDateTime from "../../lib/formatDateTime";
import "./styles.css";

function getPhotoSrc(fileName) {
  return `${API_BASE_URL}/images/${fileName}`;
}

/**
 * Define UserPhotos, a React component of Project 4.
 */
function UserPhotos({ photoUploadVersion }) {
  const { userId } = useParams();
  const [photos, setPhotos] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [commentInputs, setCommentInputs] = useState({});
  const [commentErrors, setCommentErrors] = useState({});
  const [commentSubmitting, setCommentSubmitting] = useState({});

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      fetchModel(`/api/photo/photosOfUser/${userId}`),
      fetchModel(`/api/user/${userId}`),
    ])
      .then(([photosData, userData]) => {
        if (!cancelled) {
          setPhotos(Array.isArray(photosData) ? photosData : []);
          setUser(userData);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Failed to load user photos.");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userId, photoUploadVersion]);

  const handleCommentChange = (photoId) => (event) => {
    const value = event.target.value;
    setCommentInputs((prev) => ({ ...prev, [photoId]: value }));
    if (commentErrors[photoId]) {
      setCommentErrors((prev) => ({ ...prev, [photoId]: "" }));
    }
  };

  const handleCommentSubmit = (photoId) => async (event) => {
    event.preventDefault();
    const text = (commentInputs[photoId] || "").trim();
    if (!text) {
      setCommentErrors((prev) => ({
        ...prev,
        [photoId]: "Comment cannot be empty.",
      }));
      return;
    }

    setCommentSubmitting((prev) => ({ ...prev, [photoId]: true }));
    setCommentErrors((prev) => ({ ...prev, [photoId]: "" }));

    try {
      const createdComment = await postModel(`/commentsOfPhoto/${photoId}`, {
        comment: text,
      });

      setPhotos((prevPhotos) =>
        prevPhotos.map((photo) =>
          photo._id === photoId
            ? {
                ...photo,
                comments: [...(photo.comments || []), createdComment],
              }
            : photo
        )
      );
      setCommentInputs((prev) => ({ ...prev, [photoId]: "" }));
    } catch (err) {
      setCommentErrors((prev) => ({
        ...prev,
        [photoId]: err.message || "Failed to post comment.",
      }));
    } finally {
      setCommentSubmitting((prev) => ({ ...prev, [photoId]: false }));
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  const userName = user ? `${user.first_name} ${user.last_name}` : userId;

  return (
    <Box>
      <Box className="user-photos-header">
        <Typography variant="h5" component="h1">
          Photos of {userName}
        </Typography>
        <Button
          variant="outlined"
          component={RouterLink}
          to={`/users/${userId}`}
        >
          Back to User Details
        </Button>
      </Box>

      {photos.length === 0 ? (
        <Alert severity="info">This user has not posted any photos yet.</Alert>
      ) : (
        <Stack spacing={3}>
          {photos.map((photo) => {
            const comments = photo.comments || [];
            const inputValue = commentInputs[photo._id] || "";
            const inputError = commentErrors[photo._id] || "";
            const isSubmitting = Boolean(commentSubmitting[photo._id]);

            return (
              <Card
                key={photo._id}
                variant="outlined"
                className="user-photo-card"
              >
                <CardMedia
                  component="img"
                  image={getPhotoSrc(photo.file_name)}
                  alt={photo.file_name}
                  className="user-photo-img"
                />
                <CardContent>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                    gutterBottom
                  >
                    Posted on {formatDateTime(photo.date_time)}
                  </Typography>

                  <Divider sx={{ my: 1.5 }} />

                  <Typography variant="subtitle2" gutterBottom>
                    Comments ({comments.length})
                  </Typography>

                  {comments.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No comments yet.
                    </Typography>
                  ) : (
                    <Box className="user-photo-comments">
                      {comments.map((comment) => (
                        <Paper
                          key={comment._id}
                          variant="outlined"
                          className="user-photo-comment-item"
                        >
                          <Box className="user-photo-comment-header">
                            {comment.user ? (
                              <MuiLink
                                component={RouterLink}
                                to={`/users/${comment.user._id}`}
                                underline="hover"
                                fontWeight={600}
                              >
                                {comment.user.first_name}{" "}
                                {comment.user.last_name}
                              </MuiLink>
                            ) : (
                              <Typography variant="body2" fontWeight={600}>
                                Unknown user
                              </Typography>
                            )}
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {formatDateTime(comment.date_time)}
                            </Typography>
                          </Box>
                          <Typography variant="body2">
                            {comment.comment}
                          </Typography>
                        </Paper>
                      ))}
                    </Box>
                  )}

                  <form
                    onSubmit={handleCommentSubmit(photo._id)}
                    className="user-photo-comment-form"
                  >
                    <TextField
                      label="Add a comment"
                      value={inputValue}
                      onChange={handleCommentChange(photo._id)}
                      error={Boolean(inputError)}
                      helperText={inputError}
                      size="small"
                      fullWidth
                      disabled={isSubmitting}
                    />
                    <Button
                      type="submit"
                      variant="contained"
                      size="small"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Posting..." : "Post Comment"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}

export default UserPhotos;

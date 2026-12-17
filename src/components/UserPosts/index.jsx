import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useParams } from "react-router-dom";

import fetchModel from "../../lib/fetchModelData";
import formatDateTime from "../../lib/formatDateTime";
import "./styles.css";

function UserPosts() {
  const { userId } = useParams();
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      fetchModel(`/api/post/postsOfUser/${userId}`),
      fetchModel(`/api/user/${userId}`),
    ])
      .then(([postsData, userData]) => {
        if (!cancelled) {
          setPosts(Array.isArray(postsData) ? postsData : []);
          setUser(userData);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Failed to load user posts.");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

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
      <Box className="user-posts-header">
        <Typography variant="h5" component="h1">
          Posts by {userName}
        </Typography>
        <Button
          variant="outlined"
          component={RouterLink}
          to={`/users/${userId}`}
        >
          Back to User Details
        </Button>
      </Box>

      {posts.length === 0 ? (
        <Alert severity="info">This user has not posted anything yet.</Alert>
      ) : (
        <Stack spacing={2}>
          {posts.map((post) => (
            <Card key={post._id} variant="outlined" className="user-post-card">
              <CardContent>
                <Typography variant="h6" component="h2" gutterBottom>
                  {post.title}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  gutterBottom
                >
                  Posted on {formatDateTime(post.date_time)}
                </Typography>
                <Typography variant="body1" className="user-post-content">
                  {post.content}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
}

export default UserPosts;

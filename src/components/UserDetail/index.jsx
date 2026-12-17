import React, { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Typography,
} from "@mui/material";
import { Link, useParams } from "react-router-dom";

import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

/**
 * Define UserDetail, a React component of Project 4.
 */
function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchModel(`/api/user/${userId}`)
      .then((data) => {
        if (!cancelled) {
          setUser(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Failed to load user details.");
          setUser(null);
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

  if (error || !user) {
    return <Alert severity="error">{error || "User not found."}</Alert>;
  }

  const initials = `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`;

  return (
    <Card variant="outlined" className="user-detail-card">
      <CardContent>
        <Box className="user-detail-header">
          <Avatar className="user-detail-avatar">{initials}</Avatar>
          <Box>
            <Typography variant="h4" component="h1">
              {user.first_name} {user.last_name}
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              {user.occupation}
            </Typography>
          </Box>
        </Box>

        <Box className="user-detail-meta">
          <Chip label={`Location: ${user.location}`} variant="outlined" />
          <Chip label={`Occupation: ${user.occupation}`} variant="outlined" />
        </Box>

        <Divider sx={{ mb: 2 }} />

        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          About
        </Typography>
        <Typography variant="body1">{user.description}</Typography>
      </CardContent>

      <CardActions sx={{ px: 2, pb: 2 }}>
        <Button
          variant="contained"
          component={Link}
          to={`/photos/${user._id}`}
        >
          View Photos
        </Button>
        <Button
          variant="outlined"
          component={Link}
          to={`/posts/${user._id}`}
        >
          View Posts
        </Button>
      </CardActions>
    </Card>
  );
}

export default UserDetail;

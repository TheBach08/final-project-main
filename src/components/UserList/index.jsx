import React, { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  CircularProgress,
  Divider,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import { Link, useMatch } from "react-router-dom";

import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

/**
 * Define UserList, a React component of Project 4.
 */
function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const detailMatch = useMatch("/users/:userId");
  const photosMatch = useMatch("/photos/:userId");
  const activeUserId =
    detailMatch?.params.userId || photosMatch?.params.userId || null;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchModel("/api/user/list")
      .then((data) => {
        if (!cancelled) {
          setUsers(Array.isArray(data) ? data : []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Failed to load users.");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={4}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <div>
      <Typography variant="h6" className="user-list-header">
        Users
      </Typography>
      <Divider />
      <List component="nav" disablePadding>
        {users.map((item) => {
          const initials = `${item.first_name?.[0] || ""}${
            item.last_name?.[0] || ""
          }`;
          const fullName = `${item.first_name} ${item.last_name}`;
          return (
            <React.Fragment key={item._id}>
              <ListItemButton
                component={Link}
                to={`/users/${item._id}`}
                selected={activeUserId === item._id}
              >
                <Avatar className="user-list-avatar">{initials}</Avatar>
                <ListItemText primary={fullName} />
              </ListItemButton>
              <Divider />
            </React.Fragment>
          );
        })}
      </List>
    </div>
  );
}

export default UserList;

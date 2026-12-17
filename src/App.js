import "./App.css";

import React, { useEffect, useState } from "react";
import {
  Box,
  CircularProgress,
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

import LoginRegister from "./components/LoginRegister";
import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserPosts from "./components/UserPosts";
import fetchModel from "./lib/fetchModelData";

function WelcomeView() {
  return (
    <Box className="main-welcome">
      <Typography variant="h5" gutterBottom>
        Welcome to the Photo Sharing App
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Select a user from the list on the left to view their profile details
        and photo gallery.
      </Typography>
    </Box>
  );
}

function AppContent() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [photoUploadVersion, setPhotoUploadVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchModel("/admin/session")
      .then((user) => {
        if (!cancelled) {
          setCurrentUser(user);
          setAuthChecked(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCurrentUser(null);
          setAuthChecked(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    navigate(`/users/${user._id}`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    navigate("/login-register");
  };

  const handlePhotoUploaded = () => {
    setPhotoUploadVersion((v) => v + 1);
    if (currentUser) {
      navigate(`/photos/${currentUser._id}`);
    }
  };

  if (!authChecked) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TopBar
            currentUser={currentUser}
            onLogout={handleLogout}
            onPhotoUploaded={handlePhotoUploaded}
          />
        </Grid>
        <div className="main-topbar-buffer" />
        <Grid item sm={3} xs={12}>
          <Paper className="main-grid-item">
            {currentUser ? (
              <UserList />
            ) : (
              <Typography variant="body2" color="text.secondary">
                Please login to view users.
              </Typography>
            )}
          </Paper>
        </Grid>
        <Grid item sm={9} xs={12}>
          <Paper className="main-grid-item">
            {currentUser ? (
              <Routes>
                <Route path="/" element={<WelcomeView />} />
                <Route
                  path="/login-register"
                  element={<Navigate to={`/users/${currentUser._id}`} replace />}
                />
                <Route path="/users/:userId" element={<UserDetail />} />
                <Route
                  path="/photos/:userId"
                  element={
                    <UserPhotos photoUploadVersion={photoUploadVersion} />
                  }
                />
                <Route path="/posts/:userId" element={<UserPosts />} />
                <Route path="/users" element={<UserList />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            ) : (
              <Routes>
                <Route
                  path="/login-register"
                  element={
                    <LoginRegister onLoginSuccess={handleLoginSuccess} />
                  }
                />
                <Route
                  path="*"
                  element={<Navigate to="/login-register" replace />}
                />
              </Routes>
            )}
          </Paper>
        </Grid>
      </Grid>
    </div>
  );
}

const App = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;

import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  Typography,
} from "@mui/material";

import { postModel } from "../../lib/fetchModelData";
import "./styles.css";

const INITIAL_REGISTER_FORM = {
  login_name: "",
  password: "",
  confirmPassword: "",
  first_name: "",
  last_name: "",
  location: "",
  description: "",
  occupation: "",
};

/**
 * LoginRegister - Handles user login and new user registration.
 */
function LoginRegister({ onLoginSuccess }) {
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  const [registerForm, setRegisterForm] = useState(INITIAL_REGISTER_FORM);
  const [registerError, setRegisterError] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState("");
  const [registerSubmitting, setRegisterSubmitting] = useState(false);

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setLoginError("");

    if (!loginName.trim() || !loginPassword) {
      setLoginError("Please enter both login name and password.");
      return;
    }

    setLoginSubmitting(true);
    try {
      const user = await postModel("/admin/login", {
        login_name: loginName.trim(),
        password: loginPassword,
      });
      onLoginSuccess(user);
    } catch (err) {
      setLoginError(err.message || "Login failed.");
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleRegisterChange = (field) => (event) => {
    setRegisterForm((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setRegisterError("");
    setRegisterSuccess("");

    if (!registerForm.login_name.trim()) {
      setRegisterError("Login name is required.");
      return;
    }
    if (!registerForm.first_name.trim()) {
      setRegisterError("First name is required.");
      return;
    }
    if (!registerForm.last_name.trim()) {
      setRegisterError("Last name is required.");
      return;
    }
    if (!registerForm.password.trim()) {
      setRegisterError("Password is required.");
      return;
    }
    if (registerForm.password !== registerForm.confirmPassword) {
      setRegisterError("Passwords do not match.");
      return;
    }

    setRegisterSubmitting(true);
    try {
      const created = await postModel("/user", {
        login_name: registerForm.login_name.trim(),
        password: registerForm.password,
        first_name: registerForm.first_name.trim(),
        last_name: registerForm.last_name.trim(),
        location: registerForm.location.trim(),
        description: registerForm.description.trim(),
        occupation: registerForm.occupation.trim(),
      });
      setRegisterSuccess(
        `Account "${created.login_name}" registered successfully! You can now log in.`
      );
      setRegisterForm(INITIAL_REGISTER_FORM);
    } catch (err) {
      setRegisterError(err.message || "Registration failed.");
    } finally {
      setRegisterSubmitting(false);
    }
  };

  return (
    <Box className="login-register-container">
      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card variant="outlined" className="login-register-card">
            <CardContent>
              <Typography variant="h5" gutterBottom>
                Login
              </Typography>
              <form onSubmit={handleLoginSubmit} className="login-register-form">
                {loginError && <Alert severity="error">{loginError}</Alert>}
                <TextField
                  label="Login Name"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  size="small"
                  fullWidth
                  required
                />
                <TextField
                  label="Password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  size="small"
                  fullWidth
                  required
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loginSubmitting}
                >
                  {loginSubmitting ? "Logging in..." : "Login"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={7}>
          <Card variant="outlined" className="login-register-card">
            <CardContent>
              <Typography variant="h5" gutterBottom>
                Register New Account
              </Typography>
              <form
                onSubmit={handleRegisterSubmit}
                className="login-register-form"
              >
                {registerError && (
                  <Alert severity="error">{registerError}</Alert>
                )}
                {registerSuccess && (
                  <Alert severity="success">{registerSuccess}</Alert>
                )}
                <TextField
                  label="Login Name"
                  value={registerForm.login_name}
                  onChange={handleRegisterChange("login_name")}
                  size="small"
                  fullWidth
                  required
                />
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Password"
                      type="password"
                      value={registerForm.password}
                      onChange={handleRegisterChange("password")}
                      size="small"
                      fullWidth
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Confirm Password"
                      type="password"
                      value={registerForm.confirmPassword}
                      onChange={handleRegisterChange("confirmPassword")}
                      size="small"
                      fullWidth
                      required
                    />
                  </Grid>
                </Grid>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="First Name"
                      value={registerForm.first_name}
                      onChange={handleRegisterChange("first_name")}
                      size="small"
                      fullWidth
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Last Name"
                      value={registerForm.last_name}
                      onChange={handleRegisterChange("last_name")}
                      size="small"
                      fullWidth
                      required
                    />
                  </Grid>
                </Grid>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Location"
                      value={registerForm.location}
                      onChange={handleRegisterChange("location")}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Occupation"
                      value={registerForm.occupation}
                      onChange={handleRegisterChange("occupation")}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                </Grid>
                <TextField
                  label="Description"
                  value={registerForm.description}
                  onChange={handleRegisterChange("description")}
                  size="small"
                  multiline
                  rows={2}
                  fullWidth
                />
                <Button
                  type="submit"
                  variant="contained"
                  color="secondary"
                  disabled={registerSubmitting}
                >
                  {registerSubmitting ? "Registering..." : "Register Me"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default LoginRegister;

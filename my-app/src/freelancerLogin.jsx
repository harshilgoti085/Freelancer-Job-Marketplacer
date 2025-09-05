import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

/**
 * A React component for the Freelancer Login page.
 * It handles user login, password reset, and stores the JWT token
 * in the browser's cookies for session management.
 */
export default function FreelancerLogin() {
  // useNavigate hook for programmatic navigation after a successful action.
  const navigate = useNavigate();
  
  // State to manage the current step of the form: 'login', 'forgot', or 'reset'.
  const [step, setStep] = useState("login");
  
  // State to store form input values (email, password, OTP, newPassword).
  const [form, setForm] = useState({
    email: "",
    password: "",
    otp: "",
    newPassword: ""
  });
  
  // State to store and display messages to the user (e.g., success or error messages).
  const [message, setMessage] = useState("");

  /**
   * Updates the form state whenever an input field changes.
   * @param {object} e The event object from the input.
   */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /**
   * Handles the login request to the backend.
   * On success, it receives a secure cookie and navigates the user.
   */
  const handleLogin = async () => {
    try {
      // Send the login request to the backend API.
      const res = await fetch("http://localhost:7000/api/freelancers/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
        credentials: "include" // This tells the browser to send and receive cookies.
      });

      const data = await res.json();
      
      // Check for a non-OK response (e.g., 401 Unauthorized, 400 Bad Request).
      if (!res.ok) {
        throw new Error(data.message || "Login failed.");
      }
      
      setMessage("✅ Login successful!");
      
      // Navigate to the freelancer bidding page after successful login.
      // The browser will automatically handle the JWT cookie for subsequent requests.
      navigate("/Freelancer-Bid");
      
    } catch (err) {
      // Display the error message to the user.
      console.error("Login error:", err);
      setMessage(`❌ ${err.message}`);
    }
  };

  /**
   * Handles the request to send a password reset OTP.
   */
  const handleRequestOTP = async () => {
    try {
      const res = await fetch(
        "http://localhost:7000/api/freelancers/request-password-reset",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: form.email })
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to send OTP.");
      }
      setStep("reset");
      setMessage("📧 OTP sent to your email.");
    } catch (err) {
      console.error("OTP request error:", err);
      setMessage(`❌ ${err.message}`);
    }
  };

  /**
   * Handles the password reset request using the provided OTP.
   */
  const handleResetPassword = async () => {
    try {
      const res = await fetch(
        "http://localhost:7000/api/freelancers/reset-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: form.email,
            otp: form.otp,
            newPassword: form.newPassword
          })
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to reset password.");
      }
      setMessage("✅ Password reset successful. Please login.");
      setStep("login");
    } catch (err) {
      console.error("Password reset error:", err);
      setMessage(`❌ ${err.message}`);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center vh-100">
      <div className="card p-4 shadow" style={{ maxWidth: "400px", width: "100%", borderRadius: "16px" }}>
        <h3 className="text-center mb-3 text-primary fw-bold">Freelancer Login</h3>

        {/* Login form section */}
        {step === "login" && (
          <>
            <input
              type="email"
              name="email"
              className="form-control mb-2"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              className="form-control mb-2"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
            />
            <button onClick={handleLogin} className="btn btn-primary w-100 mb-2">
              Login
            </button>
            <div className="d-flex justify-content-between mt-2">
              <a
                onClick={() => setStep("forgot")}
                role="button"
                className="text-primary text-decoration-underline"
                style={{ cursor: "pointer" }}
              >
                Forgot Password?
              </a>
              <a
                onClick={() => navigate("/freelancer-signup")}
                role="button"
                className="text-primary text-decoration-underline"
                style={{ cursor: "pointer" }}
              >
                Sign Up
              </a>
            </div>
          </>
        )}

        {/* Forgot password form section */}
        {step === "forgot" && (
          <>
            <input
              type="email"
              name="email"
              className="form-control mb-2"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              required
            />
            <button onClick={handleRequestOTP} className="btn btn-warning w-100">
              Send OTP
            </button>
          </>
        )}

        {/* Reset password form section */}
        {step === "reset" && (
          <>
            <input
              type="text"
              name="otp"
              className="form-control mb-2"
              placeholder="Enter OTP"
              value={form.otp}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="newPassword"
              className="form-control mb-2"
              placeholder="New Password"
              value={form.newPassword}
              onChange={handleChange}
              required
            />
            <button onClick={handleResetPassword} className="btn btn-success w-100 mb-2">
              Reset Password
            </button>
            <button onClick={() => setStep("login")} className="btn btn-link p-0 text-center">
              Back to Login
            </button>
          </>
        )}

        {/* Message display area */}
        {message && (
          <div className={`alert mt-3 mb-0 py-2 px-3 ${message.includes("✅") ? 'alert-success' : 'alert-danger'}`} role="alert" style={{ borderRadius: "8px" }}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}

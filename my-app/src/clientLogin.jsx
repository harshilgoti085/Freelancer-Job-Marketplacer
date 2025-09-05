import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const ClientLogin = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState("login");
  const [form, setForm] = useState({
    email: "",
    password: "",
    otp: "",
    newPassword: ""
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async () => {
    try {
      const res = await fetch("http://localhost:7000/api/clients/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
        credentials: "include"
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed.");

      // ✅ Store token in localStorage and cookie
      localStorage.setItem("token", data.token);
      document.cookie = `token=${data.token}; path=/`;

      setMessage("✅ Login successful");
      navigate("/Add-Projects");
    } catch (err) {
      setMessage("❌ " + err.message);
    }
  };

  const handleRequestOTP = async () => {
    try {
      const res = await fetch("http://localhost:7000/api/clients/request-password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP.");

      setStep("reset");
      setMessage("📧 OTP sent to your email.");
    } catch (err) {
      setMessage("❌ " + err.message);
    }
  };

  const handleResetPassword = async () => {
    try {
      const res = await fetch("http://localhost:7000/api/clients/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          otp: form.otp,
          newPassword: form.newPassword
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reset password.");
      setMessage("✅ Password reset successful. Please login.");
      setStep("login");
    } catch (err) {
      setMessage("❌ " + err.message);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center vh-100">
      <div className="card p-4 shadow" style={{ maxWidth: "400px", width: "100%", borderRadius: "16px" }}>
        <h3 className="text-center mb-3 text-primary fw-bold">Client Login</h3>

        {step === "login" && (
          <>
            <input type="email" name="email" className="form-control mb-2" placeholder="Email" value={form.email} onChange={handleChange} required />
            <input type="password" name="password" className="form-control mb-2" placeholder="Password" value={form.password} onChange={handleChange} required />
            <button onClick={handleLogin} className="btn btn-primary w-100 mb-2">Login</button>
            <div className="d-flex justify-content-between mt-2">
              <a onClick={() => setStep("forgot")} role="button" className="text-primary text-decoration-underline" style={{ cursor: "pointer" }}>Forgot Password?</a>
              <a onClick={() => navigate("/client-signup")} role="button" className="text-primary text-decoration-underline" style={{ cursor: "pointer" }}>Sign Up</a>
            </div>
          </>
        )}

        {step === "forgot" && (
          <>
            <input type="email" name="email" className="form-control mb-2" placeholder="Enter your email" value={form.email} onChange={handleChange} required />
            <button onClick={handleRequestOTP} className="btn btn-warning w-100">Send OTP</button>
          </>
        )}

        {step === "reset" && (
          <>
            <input type="text" name="otp" className="form-control mb-2" placeholder="Enter OTP" value={form.otp} onChange={handleChange} required />
            <input type="password" name="newPassword" className="form-control mb-2" placeholder="New Password" value={form.newPassword} onChange={handleChange} required />
            <button onClick={handleResetPassword} className="btn btn-success w-100 mb-2">Reset Password</button>
            <button onClick={() => setStep("login")} className="btn btn-link p-0 text-center">Back to Login</button>
          </>
        )}

        {message && (
          <div className={`alert mt-3 mb-0 py-2 px-3 ${message.includes("✅") ? 'alert-success' : 'alert-danger'}`} role="alert" style={{ borderRadius: "8px" }}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientLogin;

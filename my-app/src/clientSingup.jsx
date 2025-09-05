import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const ClientSignup = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    companyName: "",
    phoneNumber: "",
    address: ""
  });

  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("form"); // form | otp
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    // ✅ Mobile number validation (must be exactly 10 digits)
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(form.phoneNumber)) {
      setMessage("❌ Phone number must be exactly 10 digits.");
      setLoading(false);
      return;
    }

    try {
      await axios.post("http://localhost:7000/api/clients/register", form);
      setStep("otp");
      setMessage("✅ OTP sent to your email");
    } catch (err) {
      setMessage(err.response?.data?.error || "❌ Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await axios.post("http://localhost:7000/api/clients/verify-otp", {
        email: form.email,
        otp
      });

      localStorage.setItem("token", res.data.token);
      setMessage("✅ Registration complete!");
      setForm({
        name: "",
        email: "",
        password: "",
        companyName: "",
        phoneNumber: "",
        address: ""
      });
      setStep("form");
      setOtp("");
    } catch (err) {
      setMessage(err.response?.data?.error || "❌ OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid min-vh-100 d-flex justify-content-center align-items-center bg-light">
      <div className="card shadow p-4 w-100" style={{ maxWidth: "450px", borderRadius: "16px" }}>
        <h2 className="text-center text-primary fw-bold mb-2">
          {step === "form" ? "Client Sign Up" : "Verify OTP"}
        </h2>
        <p className="text-center text-muted mb-4">
          {step === "form" ? "Create your client account to post projects." : `OTP sent to ${form.email}`}
        </p>

        {step === "form" ? (
          <form onSubmit={handleFormSubmit}>
            <input type="text" name="name" className="form-control mb-3" placeholder="Full Name" value={form.name} onChange={handleChange} required />
            <input type="email" name="email" className="form-control mb-3" placeholder="Email" value={form.email} onChange={handleChange} required />
            <input type="password" name="password" className="form-control mb-3" placeholder="Password" value={form.password} onChange={handleChange} required />
            <input type="text" name="companyName" className="form-control mb-3" placeholder="Company Name" value={form.companyName} onChange={handleChange} required />

            {/* ✅ Phone number with pattern validation */}
            <input
              type="text"
              name="phoneNumber"
              className="form-control mb-3"
              placeholder="Phone Number (10 digits)"
              value={form.phoneNumber}
              onChange={handleChange}
              pattern="[0-9]{10}"
              title="Phone number must be 10 digits"
              required
            />

            <input type="text" name="address" className="form-control mb-3" placeholder="Address" value={form.address} onChange={handleChange} required />
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? "Sending OTP..." : "Register"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <input
              type="text"
              className="form-control mb-3"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-success w-100" disabled={loading}>
              {loading ? "Verifying..." : "Verify & Complete Signup"}
            </button>
          </form>
        )}

        {message && (
          <div className="alert alert-info text-center mt-3">
            {message}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientSignup;

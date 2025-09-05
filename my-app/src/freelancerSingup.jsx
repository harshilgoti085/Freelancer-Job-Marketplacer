import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const FreelancerSignup = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    skills: "",
    bio: "",
    portfolio: "",
    hourlyRate: "",
    experience: ""
  });

  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("form");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      await axios.post("http://localhost:7000/api/freelancers/register", form);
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
      const res = await axios.post("http://localhost:7000/api/freelancers/verify-otp", {
        email: form.email,
        otp
      });

      localStorage.removeItem("token"); // ✅ clear any existing token
      localStorage.setItem("token", res.data.token); // ✅ save new token

      setMessage("✅ Registration complete!");
      setForm({
        name: "",
        email: "",
        password: "",
        skills: "",
        bio: "",
        portfolio: "",
        hourlyRate: "",
        experience: ""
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
      <div className="card shadow p-4 w-100" style={{ maxWidth: "650px", borderRadius: "16px" }}>
        <h2 className="text-center text-primary mb-2 fw-bold">
          {step === "form" ? "Freelancer Sign Up" : "Verify OTP"}
        </h2>
        <p className="text-center text-muted mb-4">
          {step === "form" ? "Join and start your freelancing journey today." : `OTP sent to ${form.email}`}
        </p>

        {step === "form" ? (
          <form onSubmit={handleFormSubmit}>
            <div className="row g-3">
              <div className="col-12">
                <input type="text" name="name" className="form-control" placeholder="Full Name" value={form.name} onChange={handleChange} required />
              </div>

              <div className="col-md-6">
                <input type="email" name="email" className="form-control" placeholder="Email" value={form.email} onChange={handleChange} required />
              </div>

              <div className="col-md-6">
                <input type="password" name="password" className="form-control" placeholder="Password" value={form.password} onChange={handleChange} required />
              </div>

              <div className="col-12">
                <input type="text" name="skills" className="form-control" placeholder="Skills (comma separated)" value={form.skills} onChange={handleChange} required />
              </div>

              <div className="col-12">
                <textarea name="bio" className="form-control" rows="3" placeholder="Short Bio" value={form.bio} onChange={handleChange} required />
              </div>

              <div className="col-md-6">
                <input type="url" name="portfolio" className="form-control" placeholder="Portfolio URL" value={form.portfolio} onChange={handleChange} required />
              </div>

              <div className="col-md-3">
                <input type="number" name="hourlyRate" className="form-control" placeholder="Hourly Rate (₹)" value={form.hourlyRate} onChange={handleChange} required />
              </div>

              <div className="col-md-3">
                <input type="number" name="experience" className="form-control" placeholder="Experience (yrs)" value={form.experience} onChange={handleChange} required />
              </div>

              <div className="col-12">
                <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                  {loading ? "Sending OTP..." : "Register"}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-success w-100" disabled={loading}>
              {loading ? "Verifying..." : "Verify & Create Account"}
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

export default FreelancerSignup;

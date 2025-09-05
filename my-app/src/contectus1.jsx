import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // ✅ Import navigate hook
import Navbar1 from "./navbar1";

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [status, setStatus] = useState("");
  const navigate = useNavigate(); // ✅ Initialize navigate

  const handleLogout = () => {
    // ✅ Clear all tokens
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");

    // ✅ Redirect to Home page
    navigate("/");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Form Submitted:", formData);
    setStatus("Thank you for contacting us! We'll get back to you soon.");

    setFormData({ name: "", email: "", message: "" });
  };

  return (
    <>
      <Navbar1 onLogout={handleLogout} />

      {/* ✅ Bootstrap CDN */}
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
      />
      <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>

      <div className="container my-5">
        <div className="text-center mb-4">
          <h1 className="fw-bold">Contact Us</h1>
          <p className="text-muted">
            We’d love to hear from you! Fill out the form below.
          </p>
        </div>
        <div className="row justify-content-center">
          <div className="col-md-6">
            <div className="card shadow p-4 rounded-4">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="name" className="form-label fw-semibold">
                    Name
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="email" className="form-label fw-semibold">
                    Email
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="message" className="form-label fw-semibold">
                    Message
                  </label>
                  <textarea
                    className="form-control"
                    id="message"
                    name="message"
                    rows="4"
                    value={formData.message}
                    onChange={handleChange}
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 rounded-pill"
                >
                  Send Message
                </button>
              </form>

              {status && (
                <p className="text-success mt-3 text-center">{status}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ContactUs;

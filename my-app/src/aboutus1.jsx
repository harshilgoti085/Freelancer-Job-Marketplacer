import React from "react";
import { useNavigate } from "react-router-dom"; // ✅ Import navigate
import Navbar1 from "./navbar1";

const AboutUs = () => {
  const navigate = useNavigate(); // ✅ Initialize navigate

  const handleLogout = () => {
    // ✅ Clear tokens and cookies
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");

    // ✅ Redirect to home page
    navigate("/");
  };

  return (
    <>
      <Navbar1 onLogout={handleLogout} />

      {/* ✅ Bootstrap */}
      <link
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
        rel="stylesheet"
      />

      <div className="container-fluid bg-light py-5">
        {/* ✅ Hero Section */}
        <section className="text-center mb-5">
          <h1 className="display-4 fw-bold text-primary">
            About <span className="text-dark">Our Platform</span>
          </h1>
          <p className="lead text-muted mt-3">
            Connecting talented freelancers with businesses worldwide.
          </p>
        </section>

        {/* ✅ Mission & Vision */}
        <section className="row text-center mb-5">
          <div className="col-md-6 mb-3">
            <div className="card shadow-sm p-4 rounded-4">
              <h3 className="fw-bold text-primary">Our Mission</h3>
              <p className="text-muted mt-2">
                To empower businesses and freelancers by creating a trusted and
                efficient platform for seamless collaboration and growth.
              </p>
            </div>
          </div>
          <div className="col-md-6 mb-3">
            <div className="card shadow-sm p-4 rounded-4">
              <h3 className="fw-bold text-primary">Our Vision</h3>
              <p className="text-muted mt-2">
                To become the leading global marketplace where innovation meets
                talent, enabling opportunities for everyone, everywhere.
              </p>
            </div>
          </div>
        </section>

        {/* ✅ Why Choose Us */}
        <section className="mb-5">
          <h2 className="text-center fw-bold mb-4">Why Choose Us?</h2>
          <div className="row g-4 text-center">
            <div className="col-md-4">
              <div className="card h-100 shadow-sm p-4 rounded-4">
                <i className="bi bi-people display-4 text-primary mb-3"></i>
                <h5 className="fw-bold">Trusted Community</h5>
                <p className="text-muted">
                  Verified freelancers and clients to ensure reliability and
                  security for all.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 shadow-sm p-4 rounded-4">
                <i className="bi bi-lightning display-4 text-primary mb-3"></i>
                <h5 className="fw-bold">Fast & Secure Payments</h5>
                <p className="text-muted">
                  Secure payment gateway and milestone system for hassle-free
                  transactions.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 shadow-sm p-4 rounded-4">
                <i className="bi bi-globe display-4 text-primary mb-3"></i>
                <h5 className="fw-bold">Global Reach</h5>
                <p className="text-muted">
                  Work with clients and freelancers from around the world,
                  anytime.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ✅ Call to Action */}
        <section className="text-center bg-primary text-white py-5 rounded-4 shadow-sm">
          <h2 className="fw-bold mb-3">
            Ready to Build Your Dream Team or Career?
          </h2>
          <p className="mb-4">
            Join our platform today and connect with the right opportunities.
          </p>
          <a href="/signup" className="btn btn-light btn-lg px-4 fw-bold">
            Get Started
          </a>
        </section>
      </div>
    </>
  );
};

export default AboutUs;

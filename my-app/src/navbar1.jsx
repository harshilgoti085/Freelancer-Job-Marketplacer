import React from "react";
import { Link } from "react-router-dom";

const Navbar1 = ({ onLogout }) => {
  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm px-4">
      <div className="container-fluid">
        {/* Logo */}
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <img
            src="https://placehold.co/40x40/0d6efd/ffffff?text=FW"
            alt="Logo"
            height="40"
            className="me-2 rounded"
          />
          <span className="fw-bold text-primary fs-4">FreelanceHub</span>
        </Link>

        {/* Mobile Menu Toggle */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Menu Items */}
        <div
          className="collapse navbar-collapse justify-content-end"
          id="navbarNav"
        >
          <ul className="navbar-nav align-items-center gap-3">
            <li className="nav-item">
              <Link className="nav-link" to="/About-us1">
                About Us
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/Contect-Us1">
                Contact Us
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/Freelancer-Bid">
                Bid
              </Link>
            </li>
              <li className="nav-item">
              <Link className="nav-link" to="/Assigned-Projects">
                AssignedProjects
              </Link>
            </li>
            <li className="nav-item">
              <button className="btn btn-danger px-3 py-1" onClick={onLogout}>
                Logout
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar1;

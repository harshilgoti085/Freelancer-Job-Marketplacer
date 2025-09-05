import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
// jwt-decode is not a standard React library and needs to be handled differently.
// We'll use a placeholder function for now. In a real project, you would
// install this library and bundle it correctly.
const jwtDecode = (token) => {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error("Failed to decode JWT:", e);
    return null;
  }
};
// Since we don't have the logo file, we'll use a placeholder.
const logo = "https://placehold.co/40x40/0d6efd/ffffff?text=TW";

const Navbar = () => {
  const [userType, setUserType] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const cookie = document.cookie;
    const match = cookie.match(/token=([^;]+)/); // ✅ Extract token from cookie

    if (match) {
      const token = match[1];
      try {
        const decoded = jwtDecode(token); // ✅ Decode token
        // Add a check to ensure the decoded token and role exist
        if (decoded && decoded.role) {
          console.log("Decoded Token:", decoded); // Debug
          setUserType(decoded.role); // ✅ Set userType from role
        } else {
          setUserType(null);
        }
      } catch (err) {
        console.error("Invalid token", err);
        setUserType(null);
      }
    } else {
      setUserType(null);
    }
  }, []);

  const handleLogout = () => {
    document.cookie =
      "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    setUserType(null);
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm px-4">
      <Link className="navbar-brand d-flex align-items-center" to="/">
        <img src={logo} alt="Logo" height="40" className="me-2 rounded" />
        <span className="fw-bold text-primary fs-4">TECH WORKER</span>
      </Link>

      <button
        className="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navbarNav"
        aria-controls="navbarNav"
        aria-expanded="false"
        aria-label="Toggle navigation"
      >
        <span className="navbar-toggler-icon"></span>
      </button>

      <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
        <ul className="navbar-nav align-items-center gap-3">
          

          {/* Client Links */}
          {userType === "client" && (
            <>
              
              <li className="nav-item"><Link className="nav-link" to="/Add-Projects">Add Project</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/client-Project">My Projects</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/Download-Work">Download Work</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/About-us">About US</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/Contect-Us">Contect us</Link></li>
            </>
          )}
           


            {userType === "admin" && (
            <>
              
              <li className="nav-item"><Link className="nav-link" to="/Admin-Client">Admin-Client</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/client-Project">My Projects</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/Download-Work">Download Work</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/About-us">About US</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/Contect-Us">Contect us</Link></li>
            </>
          )}
          {/* Freelancer Links */}
          {userType === "freelancer" && (
            <>
              <li className="nav-item"><Link className="nav-link" to="/freelancer-dashboard">Dashboard</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/freelancer-projects">Projects</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/Freelancer-Bid">Project Bids</Link></li>
            </>
          )}

          {/* If Not Logged In */}
          {!userType && (
            <>
              <li className="nav-item"><Link className="nav-link" to="/About-us">About US</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/Contect-Us">Contect us</Link></li>
               <li className="nav-item"><Link className="nav-link" to="/Admin-Login">Admin Login</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/client-leadingpage">Add Project</Link></li>
              <li className="nav-item"><Link className="btn btn-primary px-3 py-1" to="/">Login</Link></li>
            </>
          )}

          {/* Logout Button */}
          {userType && (
            <li className="nav-item">
              <button className="btn btn-danger px-3 py-1" onClick={handleLogout}>
                Logout
              </button>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;

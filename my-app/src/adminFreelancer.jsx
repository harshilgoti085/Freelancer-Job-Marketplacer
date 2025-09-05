import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./navbaradmin";

export default function AdminFreelancers() {
  const navigate = useNavigate();

  const handleLogout = () => {
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    navigate("/");
  };

  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const API_URL = "http://localhost:7000/api/admin/freelancers";

  // Fetch freelancers
  const fetchFreelancers = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setFreelancers(data);
    } catch (error) {
      setAlert({ type: "danger", message: "Failed to load freelancers" });
    } finally {
      setLoading(false);
    }
  };

  // Delete freelancer
  const deleteFreelancer = async (id) => {
    if (!window.confirm("Are you sure you want to delete this freelancer?")) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (res.ok) {
        setAlert({ type: "success", message: data.message });
        setFreelancers(freelancers.filter((freelancer) => freelancer._id !== id));
      } else {
        setAlert({
          type: "danger",
          message: data.error || "Failed to delete freelancer",
        });
      }
    } catch (error) {
      setAlert({ type: "danger", message: "Error deleting freelancer" });
    }
  };

  useEffect(() => {
    fetchFreelancers();
  }, []);

  return (
    <>
      <Navbar onLogout={handleLogout} />
      <div className="container mt-4">
        <nav className="navbar navbar-dark bg-dark mb-4 rounded">
          <div className="container-fluid">
            <span className="navbar-brand mb-0 h1">Admin Dashboard</span>
          </div>
        </nav>

        <h2 className="mb-4">Freelancers List</h2>

        {/* Alerts */}
        {alert && (
          <div
            className={`alert alert-${alert.type} alert-dismissible fade show`}
            role="alert"
          >
            {alert.message}
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="alert"
              aria-label="Close"
              onClick={() => setAlert(null)}
            ></button>
          </div>
        )}

        {/* Table */}
        {loading ? (
          <p>Loading freelancers...</p>
        ) : (
          <div
            className="table-responsive"
            style={{ maxHeight: "70vh", overflowY: "auto" }} // ✅ Scroll enabled
          >
            <table className="table table-striped table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Skills</th>
                  <th>Hourly Rate</th>
                  <th>Experience</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {freelancers.length > 0 ? (
                  freelancers.map((freelancer, index) => (
                    <tr key={freelancer._id}>
                      <td>{index + 1}</td>
                      <td>{freelancer.name}</td>
                      <td>{freelancer.email}</td>
                      <td>{freelancer.skills.join(", ") || "-"}</td>
                      <td>₹{freelancer.hourlyRate}</td> {/* ✅ Changed to Rupees */}
                      <td>{freelancer.experience || "-"}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => deleteFreelancer(freelancer._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center">
                      No freelancers found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

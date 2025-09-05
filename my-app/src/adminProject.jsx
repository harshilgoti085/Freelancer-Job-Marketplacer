import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./navbaradmin";

export default function AdminProjects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const API_URL = "http://localhost:7000/api/admin/projects";

  // Logout
  const handleLogout = () => {
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    navigate("/");
  };

  // Fetch all projects
  const fetchProjects = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setProjects(data);
    } catch (error) {
      setAlert({ type: "danger", message: "Failed to load projects" });
    } finally {
      setLoading(false);
    }
  };

  // Approve project
  const approveProject = async (id) => {
    if (!window.confirm("Are you sure you want to approve this project?")) return;

    try {
      const res = await fetch(`${API_URL}/${id}/approve`, { method: "PUT" });
      const data = await res.json();

      if (res.ok) {
        setAlert({ type: "success", message: data.message });
        setProjects(projects.map(p => p._id === id ? data.project : p));
      } else {
        setAlert({ type: "danger", message: data.error || "Failed to approve project" });
      }
    } catch (error) {
      setAlert({ type: "danger", message: "Error approving project" });
    }
  };

  // Delete project
  const deleteProject = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (res.ok) {
        setAlert({ type: "success", message: data.message });
        setProjects(projects.filter(p => p._id !== id));
      } else {
        setAlert({ type: "danger", message: data.error || "Failed to delete project" });
      }
    } catch (error) {
      setAlert({ type: "danger", message: "Error deleting project" });
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <>
      <Navbar onLogout={handleLogout} />
      <div className="container mt-4">
        <h2 className="mb-4">Projects Management</h2>

        {/* Alerts */}
        {alert && (
          <div className={`alert alert-${alert.type} alert-dismissible fade show`} role="alert">
            {alert.message}
            <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close" onClick={() => setAlert(null)}></button>
          </div>
        )}

        {/* Table */}
        {loading ? (
          <p>Loading projects...</p>
        ) : (
          <div className="table-responsive" style={{ maxHeight: "70vh", overflowY: "auto" }}>
            <table className="table table-striped table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Client</th>
                  <th>Assigned Freelancer</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {projects.length > 0 ? (
                  projects.map((project, index) => (
                    <tr key={project._id}>
                      <td>{index + 1}</td>
                      <td>{project.title}</td>
                      <td>{project.postedBy?.name || "-"}</td>
                      <td>{project.assignedFreelancer?.name || "-"}</td>
                      <td>{project.adminApproved ? "Approved" : "Pending"}</td>
                      <td>
                        {!project.adminApproved && (
                          <button className="btn btn-sm btn-success me-2" onClick={() => approveProject(project._id)}>
                            Approve
                          </button>
                        )}
                        <button className="btn btn-sm btn-danger" onClick={() => deleteProject(project._id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center">No projects found</td>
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

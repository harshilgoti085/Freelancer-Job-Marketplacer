import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "./navbar";

const ClientProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ✅ Fetch Projects
  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Not authenticated");
        setLoading(false);
        return;
      }

      const response = await axios.get(
        "http://localhost:7000/api/clients/projects",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data && Array.isArray(response.data.projects)) {
        setProjects(response.data.projects);
      } else {
        setError("Failed to fetch projects");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Server error while fetching projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // ✅ Handle Download
  const handleDownload = async (projectId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `http://localhost:7000/api/clients/project/${projectId}/download`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
        }
      );

      const fileURL = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = fileURL;
      link.setAttribute("download", `Project-${projectId}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(fileURL);
    } catch (err) {
      console.error("Download error:", err);
      alert("Failed to download file");
    }
  };

  // ✅ Handle Mark as Completed
  const handleMarkCompleted = async (projectId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `http://localhost:7000/api/clients/project/${projectId}/complete`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.status === 200) {
        alert("Project marked as completed!");
        // ✅ Optimistically update UI without waiting for full reload
        setProjects((prevProjects) =>
          prevProjects.map((proj) =>
            proj._id === projectId ? { ...proj, status: "completed" } : proj
          )
        );
      } else {
        alert("Unexpected response from server");
      }
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Error updating project status");
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center mt-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-danger text-center mt-4" style={{ fontSize: "18px" }}>
        {error}
      </p>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container mt-5">
        <h2 className="text-center mb-4">Your Projects</h2>
        {projects.length === 0 ? (
          <p className="text-center">No projects posted yet.</p>
        ) : (
          <div className="row">
            {projects.map((project) => (
              <div key={project._id} className="col-md-4 mb-4">
                <div className="card shadow-sm h-100">
                  <div className="card-body">
                    <h5 className="card-title">{project.title}</h5>
                    <p className="card-text">{project.description}</p>
                    <p>
                      <strong>Status:</strong> {project.status}
                    </p>
                    {project.assignedFreelancer && (
                      <p>
                        <strong>Assigned:</strong>{" "}
                        {project.assignedFreelancer.name}
                      </p>
                    )}

                    {/* ✅ Show download button if submission exists */}
                    {project.submission && project.submission.filePath ? (
                      <>
                        <button
                          className="btn btn-success w-100 mb-2"
                          onClick={() => handleDownload(project._id)}
                        >
                          Download Submission
                        </button>

                        {/* ✅ Show "Mark as Completed" if status is in_progress */}
                        {project.status === "in_progress" && (
                          <button
                            className="btn btn-primary w-100"
                            onClick={() => handleMarkCompleted(project._id)}
                          >
                            Mark as Completed
                          </button>
                        )}
                      </>
                    ) : (
                      <p className="text-muted">No submission yet</p>
                    )}

                    {/* ✅ Show Pay Button if status is completed */}
                    {project.status === "completed" && (
                      <button className="btn btn-warning w-100 mt-2">
                        Pay Freelancer
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default ClientProjects;

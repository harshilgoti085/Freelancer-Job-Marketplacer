import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiEye } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Navbar1 from "./navbar1";

const AssignedProjects = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  const handleLogout = () => {
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    navigate("/");
  };

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await axios.get(
          "http://localhost:7000/api/freelancers/projects/assigned",
          { withCredentials: true }
        );
        setProjects(response.data.projects || []);
      } catch (err) {
        setError("Failed to load assigned projects");
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const handleFileChange = (e) => setFile(e.target.files[0]);

  const handleSubmitWork = async () => {
    if (!file) {
      alert("Please select a .zip file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploading(true);
      setUploadMessage("");
      const res = await axios.post(
        `http://localhost:7000/api/freelancers/submit-work/${selectedProject._id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" }, withCredentials: true }
      );
      setUploadMessage("Upload successful!");
      console.log("Uploaded file path:", res.data.filePath);
      setSelectedProject(null);
      setFile(null);
    } catch (error) {
      console.error(error);
      setUploadMessage("Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center bg-light" style={{ height: "100vh" }}>
        <div className="text-primary fw-semibold fs-4">Loading projects...</div>
      </div>
    );
  }

  if (error) {
    return (
      <>
        <Navbar1 onLogout={handleLogout} />
        <div className="d-flex justify-content-center align-items-center bg-light" style={{ height: "100vh" }}>
          <div className="text-danger fw-bold fs-4">{error}</div>
        </div>
      </>
    );
  }

  if (projects.length === 0) {
    return (
      <>
        <Navbar1 onLogout={handleLogout} />
        <div className="d-flex justify-content-center align-items-center bg-light" style={{ height: "100vh" }}>
          <div className="text-muted fs-4">No projects assigned yet.</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar1 onLogout={handleLogout} />
      <div className="bg-light min-vh-100">
        <header className="bg-light text-primary text-center py-4 shadow-sm">
          <h1 className="fw-bold">My Assigned Projects</h1>
        </header>

        {/* Scrollable Content */}
        <div className="container my-4" style={{ maxHeight: "calc(100vh - 100px)", overflowY: "auto" }}>
          <div className="row g-4">
            {projects.map((project) => (
              <div key={project._id} className="col-lg-4 col-md-6">
                <div className="card h-100 shadow-sm border-0 rounded-3">
                  <div className="card-header bg-light">
                    <h5 className="card-title mb-0 text-truncate">{project.title}</h5>
                    <small className="text-muted">{project.postedBy?.name}</small>
                  </div>
                  <div className="card-body">
                    <p className="card-text text-muted">{project.description?.slice(0, 100)}...</p>
                    <ul className="list-unstyled mb-3">
                      <li><strong>Budget:</strong> ${project.budget}</li>
                      <li><strong>Deadline:</strong> {project.deadline ? new Date(project.deadline).toLocaleDateString() : "N/A"}</li>
                      <li>
                        <strong>Status:</strong>{" "}
                        <span
                          className={`badge ${
                            project.status === "open"
                              ? "bg-success"
                              : project.status === "in_progress"
                              ? "bg-primary"
                              : "bg-secondary"
                          }`}
                        >
                          {project.status.replace("_", " ")}
                        </span>
                      </li>
                    </ul>
                    {project.skillsRequired?.length > 0 && (
                      <div className="mb-3">
                        {project.skillsRequired.map((skill, index) => (
                          <span key={index} className="badge bg-info text-dark me-1 mb-1">{skill}</span>
                        ))}
                      </div>
                    )}
                    <button className="btn btn-primary w-100" onClick={() => setSelectedProject(project)}>
                      <FiEye className="me-2" />
                      Submit Work
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upload Modal */}
        {selectedProject && (
          <div className="modal show d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.5)" }}>
            <div className="modal-dialog modal-dialog-scrollable">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Submit Work for {selectedProject.title}</h5>
                  <button className="btn-close" onClick={() => setSelectedProject(null)}></button>
                </div>
                <div className="modal-body">
                  <input type="file" accept=".zip" className="form-control mb-3" onChange={handleFileChange} />
                  {uploadMessage && <p className="text-success">{uploadMessage}</p>}
                </div>
                <div className="modal-footer">
                  <button className="btn btn-secondary" onClick={() => setSelectedProject(null)}>Cancel</button>
                  <button className="btn btn-primary" onClick={handleSubmitWork} disabled={uploading}>
                    {uploading ? "Uploading..." : "Upload"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AssignedProjects;

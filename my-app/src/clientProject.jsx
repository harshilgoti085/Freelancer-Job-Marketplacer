import React, { useEffect, useState } from "react";
import Navbar from "./navbar";

const ClientProjectPage = () => {
  const [projects, setProjects] = useState([]);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({});
  const [message, setMessage] = useState("");
  const [clientInfo, setClientInfo] = useState(null);
  const [bids, setBids] = useState([]);
  const [selectedProjectTitle, setSelectedProjectTitle] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [selectedProjectAssignedFreelancer, setSelectedProjectAssignedFreelancer] = useState(null);

  useEffect(() => {
    fetchProjects();
    fetchClientInfo();
  }, []);

  /** ✅ Fetch Projects */
  const fetchProjects = async () => {
    try {
      const res = await fetch("http://localhost:7000/api/clients/projects", {
        method: "GET",
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load projects");

      // ✅ FIX: Only set projects array
      setProjects(data.projects || []);
    } catch (err) {
      console.error("Fetch error:", err);
      setProjects([]); // fallback empty array
      setMessage("❌ " + err.message);
    }
  };

  /** ✅ Fetch Client Info */
  const fetchClientInfo = async () => {
    try {
      const res = await fetch("http://localhost:7000/api/clients/me", {
        method: "GET",
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load client info");

      setClientInfo(data);
    } catch (err) {
      console.error("Client info fetch error:", err);
      setMessage("❌ " + err.message);
    }
  };

  /** ✅ Edit Mode */
  const handleEdit = (project) => {
    setEditId(project._id);
    setFormData({
      ...project,
      deadline: project.deadline ? project.deadline.substring(0, 10) : "",
      skillsRequired: Array.isArray(project.skillsRequired)
        ? project.skillsRequired.join(", ")
        : project.skillsRequired || "",
    });
  };

  const handleCancel = () => {
    setEditId(null);
    setFormData({});
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  /** ✅ Update Project */
  const handleUpdate = async () => {
    try {
      const payload = {
        ...formData,
        skillsRequired: formData.skillsRequired
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s),
      };

      const res = await fetch(
        `http://localhost:7000/api/clients/updateprojects/${editId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");

      setMessage("✅ Project updated!");
      setEditId(null);
      fetchProjects();
    } catch (err) {
      console.error("Update error:", err);
      setMessage("❌ " + err.message);
    }
  };

  /** ✅ View Bids */
  const handleViewBids = async (projectId, projectTitle) => {
    try {
      const project = projects.find((p) => p._id === projectId);
      setSelectedProjectAssignedFreelancer(project.assignedFreelancer);

      const res = await fetch(
        `http://localhost:7000/api/clients/project/${projectId}/bids`,
        { method: "GET", credentials: "include" }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load bids");

      setBids(data.applications || []);
      setSelectedProjectTitle(projectTitle);
      setSelectedProjectId(projectId);

      const modal = new window.bootstrap.Modal(
        document.getElementById("bidsModal")
      );
      modal.show();
    } catch (err) {
      console.error("Error fetching bids:", err);
      setMessage("❌ " + err.message);
    }
  };

  /** ✅ Assign Freelancer */
  const handleSelectFreelancer = async (freelancerId) => {
    try {
      const res = await fetch(
        `http://localhost:7000/api/clients/project/${selectedProjectId}/assign`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ freelancerId }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to assign freelancer");

      setMessage(`✅ Freelancer assigned successfully to ${selectedProjectTitle}`);
      fetchProjects();

      const modal = window.bootstrap.Modal.getInstance(
        document.getElementById("bidsModal")
      );
      modal.hide();
    } catch (err) {
      console.error("Assign freelancer error:", err);
      setMessage("❌ " + err.message);
    }
  };

  return (
    <>
      {/* ✅ Bootstrap */}
      <link
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
        rel="stylesheet"
      />
      <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>

      <Navbar />

      <div className="container-fluid mt-4" style={{ height: "85vh" }}>
        <div className="row h-100">
          {/* ✅ Profile Section */}
          <div className="col-12 col-md-3 mb-3">
            <div
              className="bg-white p-4 rounded shadow-sm text-center"
              style={{ position: "sticky", top: "80px" }}
            >
              <img
                src="https://img.freepik.com/free-vector/portrait-boy-with-brown-hair-brown-eyes_1308-146018.jpg"
                alt="Profile"
                className="rounded-circle mb-3 border border-3 border-primary"
                style={{ width: "100px", height: "100px" }}
              />
              {clientInfo ? (
                <>
                  <h5 className="fw-bold text-dark">{clientInfo.name}</h5>
                  <p className="text-muted mb-1">{clientInfo.email}</p>
                  <span className="badge bg-primary px-3 py-2">Client</span>
                  <hr />
                  <div className="text-start">
                    <p className="mb-2">
                      <i className="bi bi-building me-2 text-primary"></i>
                      <strong>Company:</strong> {clientInfo.company || "N/A"}
                    </p>
                    <p className="mb-0">
                      <i className="bi bi-briefcase me-2 text-primary"></i>
                      <strong>Projects Posted:</strong> {projects.length}
                    </p>
                  </div>
                </>
              ) : (
                <p>Loading profile...</p>
              )}
            </div>
          </div>

          {/* ✅ Projects Section */}
          <div className="col-12 col-md-9" style={{ maxHeight: "85vh", overflowY: "auto" }}>
            <h2 className="text-center mb-4 fw-bold">Client Dashboard</h2>

            {message && <div className="alert alert-info">{message}</div>}

            <div className="d-flex flex-column gap-3">
              {Array.isArray(projects) && projects.length > 0 ? (
                projects.map((project) => (
                  <div key={project._id} className="card shadow-sm p-3 rounded-4">
                    {editId === project._id ? (
                      <>
                        {/* ✅ Edit Mode */}
                        <input
                          name="title"
                          className="form-control mb-2"
                          value={formData.title || ""}
                          onChange={handleChange}
                        />
                        <textarea
                          name="description"
                          className="form-control mb-2"
                          value={formData.description || ""}
                          onChange={handleChange}
                        />
                        <input
                          type="number"
                          name="budget"
                          className="form-control mb-2"
                          value={formData.budget || ""}
                          onChange={handleChange}
                        />
                        <input
                          type="date"
                          name="deadline"
                          className="form-control mb-2"
                          value={formData.deadline || ""}
                          onChange={handleChange}
                        />
                        <input
                          name="skillsRequired"
                          className="form-control mb-2"
                          value={formData.skillsRequired || ""}
                          onChange={handleChange}
                        />
                        <select
                          name="status"
                          className="form-control mb-3"
                          value={formData.status || "open"}
                          onChange={handleChange}
                        >
                          <option value="open">Open</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>

                        <div className="d-flex justify-content-between">
                          <button className="btn btn-success" onClick={handleUpdate}>
                            Save
                          </button>
                          <button className="btn btn-secondary" onClick={handleCancel}>
                            Cancel
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        {/* ✅ View Mode */}
                        <h5 className="text-primary fw-bold">{project.title}</h5>
                        <p>{project.description}</p>
                        <p>
                          <strong>💰 Budget:</strong> ₹{project.budget}
                        </p>
                        <p>
                          <strong>📅 Deadline:</strong>{" "}
                          {project.deadline?.substring(0, 10)}
                        </p>
                        <p>
                          <strong>🛠 Skills:</strong>{" "}
                          {Array.isArray(project.skillsRequired)
                            ? project.skillsRequired.join(", ")
                            : project.skillsRequired}
                        </p>
                        <p>
                          <strong>📌 Status:</strong>{" "}
                          <span className="badge bg-info">{project.status}</span>
                        </p>
                        <p>
                          <strong>✅ Assigned:</strong>{" "}
                          {project.assignedFreelancer
                            ? "Freelancer Assigned"
                            : "Not Assigned"}
                        </p>
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-primary flex-fill"
                            onClick={() => handleEdit(project)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-outline-info flex-fill"
                            onClick={() => handleViewBids(project._id, project.title)}
                          >
                            View Bids
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))
              ) : (
                <p>No projects found.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ✅ Bids Modal */}
      <div
        className="modal fade"
        id="bidsModal"
        tabIndex="-1"
        aria-labelledby="bidsModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title fw-bold" id="bidsModalLabel">
                Bids for: {selectedProjectTitle}
              </h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div className="modal-body">
              {selectedProjectAssignedFreelancer ? (
                <div className="alert alert-success">
                  Freelancer already assigned for this project.
                </div>
              ) : bids.length > 0 ? (
                bids.map((bid, idx) => (
                  <div key={idx} className="border rounded p-3 mb-3 shadow-sm">
                    <h6 className="fw-bold">
                      {bid.freelancer?.name} ({bid.freelancer?.email})
                    </h6>
                    <p>
                      💰 <strong>Bid:</strong> ₹{bid.bidAmount}
                    </p>
                    <p>
                      📝 <strong>Proposal:</strong> {bid.proposal}
                    </p>
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => handleSelectFreelancer(bid.freelancer?._id)}
                    >
                      Select Freelancer
                    </button>
                  </div>
                ))
              ) : (
                <p>No bids yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ClientProjectPage;

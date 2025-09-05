import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar1 from "./navbar1";

const FreelancerDashboard = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [bidAmount, setBidAmount] = useState("");
  const [proposal, setProposal] = useState("");
  const [freelancerInfo, setFreelancerInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
    fetchFreelancerInfo();
  }, []);

  const handleLogout = () => {
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    navigate("/");
  };

  // ✅ Fetch Active Projects (Only admin approved)
  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(
        "http://localhost:7000/api/freelancers/projects/active",
        {
          credentials: "include",
        }
      );
      const data = await res.json();
      if (data.success) {
        setProjects(data.projects);
      } else {
        navigate("/freelancer-login");
      }
    } catch (err) {
      console.error("Error fetching projects:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchFreelancerInfo = async () => {
    try {
      const res = await fetch("http://localhost:7000/api/freelancers/current", {
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        setFreelancerInfo(data.freelancer);
      } else {
        console.error("Failed to fetch freelancer info");
      }
    } catch (err) {
      console.error("Freelancer info fetch error:", err);
    }
  };

  const handleBidSubmit = async (e) => {
    e.preventDefault();
    if (!bidAmount || !proposal) {
      setMessage("Please fill all fields.");
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(
        `http://localhost:7000/api/freelancers/bid/${selectedProject._id}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ bidAmount, proposal }),
        }
      );
      const data = await res.json();
      if (res.ok) {
        setMessage("✅ Bid submitted successfully!");
        setBidAmount("");
        setProposal("");
      } else {
        setMessage(data.message || "Failed to submit bid");
      }
    } catch (err) {
      setMessage("Error submitting bid.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Navbar1 onLogout={handleLogout} />

      <div className="container-fluid mt-4" style={{ height: "85vh" }}>
        <div className="row h-100">
          {/* Profile Sidebar */}
          <div className="col-12 col-md-3 mb-3">
            <div className="bg-white p-4 rounded shadow-sm text-center" style={{ position: "sticky", top: "80px" }}>
              {freelancerInfo ? (
                <>
                  <img
                    src={freelancerInfo.profileImage || "https://img.freepik.com/free-vector/businessman-character-avatar-isolated_24877-60111.jpg"}
                    alt="Freelancer"
                    className="rounded-circle mb-3 border border-3 border-success"
                    style={{ width: "100px", height: "100px", objectFit: "cover" }}
                  />
                  <h5 className="fw-bold text-dark">{freelancerInfo.name}</h5>
                  <p className="text-muted mb-1">{freelancerInfo.email}</p>
                  <span className="badge bg-success px-3 py-2">Freelancer</span>
                  <hr />
                  <div className="text-start">
                    <p className="mb-2"><strong>Skills:</strong> {freelancerInfo.skills?.length ? freelancerInfo.skills.join(", ") : "Not added"}</p>
                    <p className="mb-2"><strong>Hourly Rate:</strong> ₹{freelancerInfo.hourlyRate || "0"}</p>
                    <p className="mb-2"><strong>Experience:</strong> {freelancerInfo.experience || "Not provided"}</p>
                  </div>
                </>
              ) : (
                <p>Loading profile...</p>
              )}
            </div>
          </div>

          {/* Projects List */}
          <div className="col-12 col-md-9" style={{ overflowY: "auto", height: "100%", paddingRight: "10px" }}>
            <h2 className="text-center mb-4 fw-bold">Available Projects</h2>
            {message && <div className="alert alert-info">{message}</div>}

            {isLoading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary"></div>
              </div>
            ) : (
              <div className="row g-4">
                {projects.length > 0 ? projects.map((project) => (
                  <div className="col-12" key={project._id}>
                    <div className="card shadow-sm p-3 rounded-4">
                      {selectedProject?._id === project._id ? (
                        <>
                          <h5 className="text-primary">{project.title}</h5>
                          <p>{project.description}</p>
                          <p><strong>Budget:</strong> ₹{project.budget}</p>
                          <p><strong>Skills:</strong> {project.skillsRequired?.join(", ")}</p>
                          <p><strong>Status:</strong> {project.status}</p>
                          <form onSubmit={handleBidSubmit} className="mt-3">
                            <input type="number" className="form-control mb-2" placeholder="Bid Amount" value={bidAmount} onChange={(e) => setBidAmount(e.target.value)} />
                            <textarea className="form-control mb-2" rows="3" placeholder="Your Proposal" value={proposal} onChange={(e) => setProposal(e.target.value)}></textarea>
                            <div className="d-flex gap-2">
                              <button type="submit" className="btn btn-success" disabled={isLoading}>Submit Bid</button>
                              <button className="btn btn-secondary" onClick={() => setSelectedProject(null)} type="button">Cancel</button>
                            </div>
                          </form>
                        </>
                      ) : (
                        <>
                          <h5 className="text-primary">{project.title}</h5>
                          <p>{project.description.length > 80 ? project.description.slice(0, 80) + "..." : project.description}</p>
                          <p><strong>Client:</strong> {project?.postedBy?.name || "Unknown Client"}</p>
                          <button className="btn btn-primary w-100" onClick={() => setSelectedProject(project)}>View Details & Bid</button>
                        </>
                      )}
                    </div>
                  </div>
                )) : (
                  <div className="col-12 text-center">No projects available at the moment</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default FreelancerDashboard;

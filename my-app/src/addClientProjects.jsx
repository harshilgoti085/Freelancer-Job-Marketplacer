import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "./navbar";

const AddProject = () => {
  const { id } = useParams(); // if update mode
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    budget: "",
    deadline: "",
    skillsRequired: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Fetch project if editing
  useEffect(() => {
    if (id) {
      fetch(`http://localhost:7000/api/clients/project/${id}`, {
        credentials: "include",
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.project) setForm(data.project);
        })
        .catch((err) => console.error(err));
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = id
      ? `http://localhost:7000/api/clients/updateprojects/${id}`
      : "http://localhost:7000/api/clients/addproject";

    const method = id ? "PUT" : "POST";

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");

      setMessage("✅ Project saved successfully!");
      setTimeout(() => navigate("/client-Project"), 5);
    } catch (err) {
      setMessage("❌ " + err.message);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container mt-3" style={{ maxWidth: "700px" }}>
        <div className="card shadow p-4 rounded-4">
          <h2 className="mb-4 text-primary fw-bold text-center">
            {id ? "Update Project" : "Add New Project"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group mb-3">
              <label>Project Title</label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            <div className="form-group mb-3">
              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                className="form-control"
                rows="4"
                required
              />
            </div>

            <div className="form-group mb-3">
              <label>Budget (₹)</label> {/* ✅ Changed to Rupees */}
              <input
                type="number"
                name="budget"
                value={form.budget}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            <div className="form-group mb-3">
              <label>Deadline</label>
              <input
                type="date"
                name="deadline"
                value={form.deadline}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            <div className="form-group mb-4">
              <label>Skills Required</label>
              <input
                type="text"
                name="skillsRequired"
                value={form.skillsRequired}
                onChange={handleChange}
                className="form-control"
                placeholder="e.g., React, Node.js"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-success w-100 fw-bold py-2"
            >
              {id ? "Update Project" : "Add Project"}
            </button>

            {message && (
              <div className="alert alert-info mt-3 text-center">{message}</div>
            )}
          </form>
        </div>
      </div>
    </>
  );
};

export default AddProject;

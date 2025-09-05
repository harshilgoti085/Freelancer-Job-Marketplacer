import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // ✅ import navigate
import Navbar from "./navbaradmin";

export default function AdminClients() {
  const navigate = useNavigate(); // ✅ define navigate

  const handleLogout = () => {
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    navigate("/"); // ✅ now works
  };

  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const API_URL = "http://localhost:7000/api/admin/clients";

  // Fetch clients
  const fetchClients = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setClients(data);
    } catch (error) {
      setAlert({ type: "danger", message: "Failed to load clients" });
    } finally {
      setLoading(false);
    }
  };

  // Delete client
  const deleteClient = async (id) => {
    if (!window.confirm("Are you sure you want to delete this client?")) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (res.ok) {
        setAlert({ type: "success", message: data.message });
        setClients(clients.filter((client) => client._id !== id));
      } else {
        setAlert({
          type: "danger",
          message: data.error || "Failed to delete client",
        });
      }
    } catch (error) {
      setAlert({ type: "danger", message: "Error deleting client" });
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  return (
    <>
      <Navbar onLogout={handleLogout} />
      <div className="container mt-4">
        {/* Navbar */}
       

        <h2 className="mb-4">Clients List</h2>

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
          <p>Loading clients...</p>
        ) : (
          <div
            className="table-responsive"
            style={{ maxHeight: "70vh", overflowY: "auto" }}
          >
            <table className="table table-striped table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Company</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {clients.length > 0 ? (
                  clients.map((client, index) => (
                    <tr key={client._id}>
                      <td>{index + 1}</td>
                      <td>{client.name}</td>
                      <td>{client.email}</td>
                      <td>{client.companyName}</td>
                      <td>{client.phoneNumber}</td>
                      <td>{client.address || "-"}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => deleteClient(client._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center">
                      No clients found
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

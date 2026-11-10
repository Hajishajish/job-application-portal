import  { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Admin() {
  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Fetch applications
  const fetchApplications = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/applications/all"
      );

      if (!response.ok) {
        throw new Error("Failed to fetch applications");
      }

      const data = await response.json();

      setApplications(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load applications when page opens
 useEffect(() => {
  let ignore = false;

  async function loadApplications() {
    try {
      const response = await fetch(
        "http://localhost:5000/api/applications/all"
      );

      if (!response.ok) {
        throw new Error("Failed to fetch applications");
      }

      const data = await response.json();

      if (!ignore) {
        setApplications(data);
        setError("");
      }
    } catch (err) {
      if (!ignore) {
        setError(err.message);
      }
    } finally {
      if (!ignore) {
        setLoading(false);
      }
    }
  }

  loadApplications();

  return () => {
    ignore = true;
  };
}, []);

  // Delete application
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/applications/${id}`,
        {
          method: "DELETE"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setApplications((prev) =>
        prev.filter((app) => app._id !== id)
      );

      alert("Application deleted successfully!");
    } catch (err) {
      alert(err.message);
    }
  };

  // Search applicants
  const filteredApplications = applications.filter((app) => {
    const name = (app.fullName || "").toLowerCase();
    const email = (app.email || "").toLowerCase();
    const search = searchTerm.toLowerCase();

    return (
      name.includes(search) ||
      email.includes(search)
    );
  });

  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">
        <h2>JobFinder</h2>
        <p>Admin Dashboard</p>

        <button onClick={() => navigate("/")}>
          Home
        </button>

        <button onClick={fetchApplications}>
          Refresh Applications
        </button>

        <button onClick={() => navigate("/login")}>
          Logout
        </button>
      </aside>

      <main className="admin-content">

        <h1>JobFinder Admin Dashboard</h1>

        <div className="admin-summary">
          <h3>Total Applications</h3>
          <h1>{applications.length}</h1>
        </div>

        <div className="admin-table-container">

          <h2>Applicant Details</h2>

          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) =>
              setSearchTerm(e.target.value)
            }
            className="search-input"
          />

          {loading && <p>Loading applications...</p>}

          {error && (
            <p className="admin-error">{error}</p>
          )}

          {!loading && !error && (
            <div className="table-scroll">
              <table className="admin-table">

                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Mobile</th>
                    <th>Qualification</th>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredApplications.length === 0 ? (
                    <tr>
                      <td colSpan="8">
                        No applications found
                      </td>
                    </tr>
                  ) : (
                    filteredApplications.map((app) => (
                      <tr key={app._id}>
                        <td>{app._id}</td>
                        <td>{app.fullName}</td>
                        <td>{app.email}</td>
                        <td>{app.mobile}</td>
                        <td>{app.qualification}</td>
                        <td>{app.jobTitle}</td>
                        <td>{app.company}</td>

                        <td>
                          <button
                            className="delete-btn"
                            onClick={() =>
                              handleDelete(app._id)
                            }
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>

              </table>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default Admin;
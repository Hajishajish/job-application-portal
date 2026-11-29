import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { apiRequest } from "../lib/api";

const jobTypes = ["Full-time", "Part-time", "Contract", "Internship", "Remote"];
const statuses = ["Submitted", "Reviewing", "Interview", "Rejected", "Hired"];
const emptyJob = {
  title: "",
  company: "",
  location: "",
  salary: "",
  jobType: "Full-time",
  category: "",
  description: ""
};

function Admin() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({ jobs: 0, applications: 0, users: 0 });
  const [jobForm, setJobForm] = useState(emptyJob);
  const [editingJobId, setEditingJobId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const formRef = useRef(null);
  const navigate = useNavigate();
  const { logout } = useAuth();

  const fetchDashboard = useCallback(async () => {
      const [jobData, applicationData, statsData] = await Promise.all([
        apiRequest("/jobs"),
        apiRequest("/applications/all"),
        apiRequest("/admin/stats")
      ]);
      return { jobData, applicationData, statsData };
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const { jobData, applicationData, statsData } = await fetchDashboard();
      setJobs(jobData);
      setApplications(applicationData);
      setStats(statsData);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [fetchDashboard]);

  function refreshDashboard() {
    setLoading(true);
    loadDashboard();
  }

  useEffect(() => {
    let active = true;
    fetchDashboard()
      .then(({ jobData, applicationData, statsData }) => {
        if (!active) return;
        setJobs(jobData);
        setApplications(applicationData);
        setStats(statsData);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchDashboard]);

  function updateJobField(event) {
    setJobForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function saveJob(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await apiRequest(editingJobId ? `/jobs/${editingJobId}` : "/jobs", {
        method: editingJobId ? "PATCH" : "POST",
        body: JSON.stringify(jobForm)
      });
      setJobForm(emptyJob);
      setEditingJobId("");
      setMessage(editingJobId ? "Job updated successfully." : "Job published successfully.");
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  function editJob(job) {
    setJobForm({
      title: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary,
      jobType: job.jobType,
      category: job.category,
      description: job.description
    });
    setEditingJobId(job._id);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function deleteJob(job) {
    if (!window.confirm(`Delete the ${job.title} role at ${job.company}?`)) return;
    setError("");
    try {
      await apiRequest(`/jobs/${job._id}`, { method: "DELETE" });
      setMessage("Job deleted successfully.");
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function updateApplicationStatus(id, status) {
    setError("");
    try {
      const updated = await apiRequest(`/applications/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      setApplications((current) =>
        current.map((application) => application._id === id ? updated : application)
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteApplication(id) {
    if (!window.confirm("Delete this application?")) return;
    setError("");
    try {
      await apiRequest(`/applications/${id}`, { method: "DELETE" });
      setApplications((current) => current.filter((application) => application._id !== id));
      setStats((current) => ({ ...current, applications: Math.max(0, current.applications - 1) }));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function handleLogout() {
    logout();
    navigate("/");
  }

  const visibleApplications = applications.filter((application) => {
    const search = searchTerm.trim().toLowerCase();
    return [application.fullName, application.email, application.jobTitle, application.company]
      .some((value) => String(value || "").toLowerCase().includes(search));
  });

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <span className="eyebrow">JOBFINDER MANAGEMENT</span>
          <h1>Admin dashboard</h1>
          <p>Manage job listings and keep applicants informed.</p>
        </div>
        <div className="admin-header-actions">
          <button className="secondary-button" type="button" onClick={refreshDashboard}>
            Refresh data
          </button>
          <button className="text-button" type="button" onClick={handleLogout}>Sign out</button>
        </div>
      </header>

      {error && <p className="feedback feedback-error" role="alert">{error}</p>}
      {message && <p className="feedback feedback-success" role="status">{message}</p>}

      <section className="stats-grid" aria-label="Portal totals">
        {[
          ["Active jobs", stats.jobs],
          ["Applications", stats.applications],
          ["Registered users", stats.users]
        ].map(([label, count]) => (
          <article className="stat-card" key={label}>
            <span>{label}</span>
            <strong>{count}</strong>
          </article>
        ))}
      </section>

      <section className="admin-panel" ref={formRef}>
        <div className="admin-panel-heading">
          <div>
            <span className="eyebrow">JOB BOARD</span>
            <h2>{editingJobId ? "Edit job listing" : "Add a job listing"}</h2>
          </div>
          {editingJobId && (
            <button
              className="text-button"
              type="button"
              onClick={() => { setEditingJobId(""); setJobForm(emptyJob); }}
            >
              Cancel edit
            </button>
          )}
        </div>
        <form className="job-admin-form" onSubmit={saveJob}>
          <label>
            Job title
            <input name="title" value={jobForm.title} onChange={updateJobField} required />
          </label>
          <label>
            Company
            <input name="company" value={jobForm.company} onChange={updateJobField} required />
          </label>
          <label>
            Location
            <input name="location" value={jobForm.location} onChange={updateJobField} required />
          </label>
          <label>
            Salary
            <input name="salary" placeholder="e.g. ₹8–12 LPA" value={jobForm.salary} onChange={updateJobField} required />
          </label>
          <label>
            Job type
            <select name="jobType" value={jobForm.jobType} onChange={updateJobField}>
              {jobTypes.map((jobType) => <option key={jobType}>{jobType}</option>)}
            </select>
          </label>
          <label>
            Category
            <input name="category" value={jobForm.category} onChange={updateJobField} required />
          </label>
          <label className="form-wide">
            Description
            <textarea name="description" rows="3" value={jobForm.description} onChange={updateJobField} required />
          </label>
          <button className="primary-button form-wide" type="submit" disabled={saving}>
            {saving ? "Saving..." : editingJobId ? "Save changes" : "Publish job"}
          </button>
        </form>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span className="eyebrow">OPEN OPPORTUNITIES</span>
            <h2>Manage jobs</h2>
          </div>
        </div>
        {loading ? <p className="feedback">Loading dashboard...</p> : (
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr><th>Job</th><th>Company</th><th>Location</th><th>Type</th><th>Salary</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {jobs.length === 0 ? (
                  <tr><td colSpan="6">No jobs yet. Add your first listing above.</td></tr>
                ) : jobs.map((job) => (
                  <tr key={job._id}>
                    <td>{job.title}</td><td>{job.company}</td><td>{job.location}</td>
                    <td>{job.jobType}</td><td>{job.salary}</td>
                    <td className="table-actions">
                      <button className="secondary-button" type="button" onClick={() => editJob(job)}>Edit</button>
                      <button className="danger-button" type="button" onClick={() => deleteJob(job)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span className="eyebrow">CANDIDATE PIPELINE</span>
            <h2>Applications</h2>
          </div>
          <input
            className="admin-search"
            type="search"
            placeholder="Search applicants or jobs"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            aria-label="Search applicants or jobs"
          />
        </div>
        {!loading && (
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Applicant</th><th>Contact</th><th>Role</th><th>Applied</th><th>Status</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleApplications.length === 0 ? (
                  <tr><td colSpan="6">No applications found.</td></tr>
                ) : visibleApplications.map((application) => (
                  <tr key={application._id}>
                    <td>{application.fullName}</td>
                    <td>{application.email}<br />{application.mobile}</td>
                    <td>{application.jobTitle}<br /><span className="muted">{application.company}</span></td>
                    <td>{application.appliedAt ? new Date(application.appliedAt).toLocaleDateString() : "—"}</td>
                    <td>
                      <select
                        className="status-select"
                        value={application.status || "Submitted"}
                        onChange={(event) => updateApplicationStatus(application._id, event.target.value)}
                        aria-label={`Status for ${application.fullName}`}
                      >
                        {statuses.map((status) => <option key={status}>{status}</option>)}
                      </select>
                    </td>
                    <td>
                      <button className="danger-button" type="button" onClick={() => deleteApplication(application._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default Admin;

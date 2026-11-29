import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { apiRequest } from "../lib/api";

const emptyForm = {
  fullName: "",
  email: "",
  mobile: "",
  qualification: "",
  jobTitle: "",
  company: "",
  location: "",
  salary: "",
  jobType: ""
};

function Apply() {
  const { user } = useAuth();
  const location = useLocation();
  const selectedJob = location.state?.job;
  const [formData, setFormData] = useState({
    ...emptyForm,
    jobTitle: selectedJob?.title || "",
    company: selectedJob?.company || "",
    location: selectedJob?.location || "",
    salary: selectedJob?.salary || "",
    jobType: selectedJob?.jobType || ""
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    apiRequest("/users/me")
      .then((profile) => {
        if (active) {
          setFormData((current) => ({
            ...current,
            fullName: current.fullName || profile.name || "",
            email: current.email || profile.email || "",
            mobile: current.mobile || profile.phone || ""
          }));
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    return () => {
      active = false;
    };
  }, [user]);

  function handleChange(event) {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      const result = await apiRequest("/applications/apply", {
        method: "POST",
        body: JSON.stringify(formData)
      });
      setMessage(result.message);
      setFormData((current) => ({
        ...emptyForm,
        fullName: current.fullName,
        email: current.email
      }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell apply-page">
      <header className="page-heading">
        <span className="eyebrow">TAKE THE NEXT STEP</span>
        <h1>Apply for a role</h1>
        <p>Share a few details to send your application to the employer.</p>
      </header>
      <form className="surface-card apply-card" onSubmit={handleSubmit}>
        {error && <p className="feedback feedback-error" role="alert">{error}</p>}
        {message && (
          <p className="feedback feedback-success" role="status">
            {message} {user && <Link to="/applications">View my applications</Link>}
          </p>
        )}
        <div className="form-grid">
          <label>
            Full name
            <input name="fullName" value={formData.fullName} onChange={handleChange} required />
          </label>
          <label>
            Email address
            <input name="email" type="email" value={formData.email} onChange={handleChange} required />
          </label>
          <label>
            Mobile number
            <input name="mobile" type="tel" value={formData.mobile} onChange={handleChange} required />
          </label>
          <label>
            Qualification
            <input name="qualification" value={formData.qualification} onChange={handleChange} required />
          </label>
          <label>
            Job title
            <input name="jobTitle" value={formData.jobTitle} onChange={handleChange} required />
          </label>
          <label>
            Company
            <input name="company" value={formData.company} onChange={handleChange} required />
          </label>
        </div>
        <button className="primary-button" type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit application"}
        </button>
      </form>
    </main>
  );
}

export default Apply;

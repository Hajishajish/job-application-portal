import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../lib/api";

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/applications/mine")
      .then((data) => {
        if (active) setApplications(data);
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
  }, []);

  return (
    <main className="page-shell applications-page">
      <header className="page-heading">
        <span className="eyebrow">YOUR CAREER JOURNEY</span>
        <h1>My applications</h1>
        <p>Keep track of the roles you have applied for.</p>
      </header>

      {loading && <p className="feedback">Loading your applications...</p>}
      {error && <p className="feedback feedback-error" role="alert">{error}</p>}
      {!loading && !error && applications.length === 0 && (
        <section className="surface-card empty-state">
          <h2>No applications yet</h2>
          <p>Explore open roles and submit an application to see its progress here.</p>
          <Link className="primary-button button-link" to="/#jobs">Browse jobs</Link>
        </section>
      )}
      {!loading && !error && applications.length > 0 && (
        <div className="application-list">
          {applications.map((application) => (
            <article className="surface-card application-card" key={application._id}>
              <div>
                <h2>{application.jobTitle}</h2>
                <p className="application-company">{application.company}</p>
                <p className="application-meta">
                  {[application.location, application.jobType, application.salary]
                    .filter(Boolean)
                    .join(" · ") || "Application submitted"}
                </p>
              </div>
              <div className="application-card-footer">
                <span className={`status-badge status-${(application.status || "Submitted").toLowerCase()}`}>
                  {application.status || "Submitted"}
                </span>
                <span className="application-date">
                  Applied {application.appliedAt
                    ? new Date(application.appliedAt).toLocaleDateString()
                    : ""}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default Applications;

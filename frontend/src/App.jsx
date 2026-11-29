import { useEffect, useState } from "react";
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  ChartNoAxesColumn,
  Code2,
  Headset,
  MapPin,
  Megaphone,
  Palette,
  Search
} from "lucide-react";
import Admin from "./pages/Admin";
import Applications from "./pages/Applications";
import Apply from "./pages/Apply";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/useAuth";
import { apiRequest } from "./lib/api";
import "./App.css";

const categories = [
  { name: "Technology", Icon: Code2 },
  { name: "Finance", Icon: ChartNoAxesColumn },
  { name: "Design", Icon: Palette },
  { name: "Marketing", Icon: Megaphone },
  { name: "Customer service", Icon: Headset },
  { name: "Business", Icon: BriefcaseBusiness }
];

const jobTypes = ["All job types", "Full-time", "Part-time", "Contract", "Internship", "Remote"];

function Home() {
  const [jobs, setJobs] = useState([]);
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("All job types");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    apiRequest("/jobs")
      .then((jobData) => {
        if (active) setJobs(jobData);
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

  const search = jobTitle.trim().toLowerCase();
  const locationSearch = location.trim().toLowerCase();
  const filteredJobs = jobs.filter((job) => {
    const matchesTitle = [job.title, job.company, job.description]
      .some((value) => String(value || "").toLowerCase().includes(search));
    const matchesLocation = String(job.location || "").toLowerCase().includes(locationSearch);
    const matchesType = jobType === "All job types" || job.jobType === jobType;
    const matchesCategory = !selectedCategory ||
      String(job.category || "").toLowerCase() === selectedCategory.toLowerCase();
    return matchesTitle && matchesLocation && matchesType && matchesCategory;
  });

  function chooseCategory(category) {
    setSelectedCategory((current) => current === category ? "" : category);
    document.getElementById("jobs")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main className="home-page">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">YOUR NEXT CHAPTER STARTS HERE</span>
          <h1>Find Your Dream Job Today</h1>
          <p>Discover opportunities that match your skills, goals, and ambition.</p>
          <form
            className="job-search"
            onSubmit={(event) => {
              event.preventDefault();
              document.getElementById("jobs")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <label className="search-field">
              <Search size={20} aria-hidden="true" />
              <span className="visually-hidden">Job title or keyword</span>
              <input
                placeholder="Job title or keyword"
                value={jobTitle}
                onChange={(event) => setJobTitle(event.target.value)}
              />
            </label>
            <label className="search-field">
              <MapPin size={20} aria-hidden="true" />
              <span className="visually-hidden">City or location</span>
              <input
                placeholder="City or location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
              />
            </label>
            <label className="job-type-field">
              <span className="visually-hidden">Job type</span>
              <select value={jobType} onChange={(event) => setJobType(event.target.value)}>
                {jobTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            <button type="submit" className="search-button">Search jobs</button>
          </form>
          <p className="hero-note">Find the right role and take the next step in your career.</p>
        </div>
      </section>

      <section className="jobs" id="jobs">
        <div className="section-heading">
          <div>
            <span className="section-label">CAREER OPPORTUNITIES</span>
            <h2>{selectedCategory ? `${selectedCategory} jobs` : "Latest job opportunities"}</h2>
          </div>
          <p>Explore roles selected to help you move forward.</p>
        </div>
        {selectedCategory && (
          <button className="text-button clear-filter" type="button" onClick={() => setSelectedCategory("")}>
            Clear category filter
          </button>
        )}
        {error && <p className="feedback feedback-error" role="alert">{error}</p>}
        {loading ? (
          <p className="feedback">Finding opportunities...</p>
        ) : filteredJobs.length > 0 ? (
          <div className="job-results">
            {filteredJobs.map((job) => (
              <article className="job-card" key={job._id}>
                <div className="job-card-top">
                  <span className="company-mark"><BriefcaseBusiness size={22} aria-hidden="true" /></span>
                  <span className="job-type-badge">{job.jobType}</span>
                </div>
                <p className="job-company">{job.company}</p>
                <h3>{job.title}</h3>
                <p className="job-description">{job.description}</p>
                <div className="job-details">
                  <span><MapPin size={16} aria-hidden="true" />{job.location}</span>
                  <span>{job.salary}</span>
                </div>
                <button
                  type="button"
                  className="job-apply-button"
                  onClick={() => navigate("/apply", { state: { job } })}
                >
                  Apply now
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>{jobs.length ? "No matching jobs found" : "New opportunities are on the way"}</h3>
            <p>
              {jobs.length
                ? "Try changing your search or filters."
                : "Please check back soon for the latest job listings."}
            </p>
          </div>
        )}
      </section>

      <section className="categories-section">
        <div className="section-heading">
          <div>
            <span className="section-label">FIND YOUR FIT</span>
            <h2>Popular job categories</h2>
          </div>
          <p>Browse popular fields and discover where your skills can take you.</p>
        </div>
        <div className="category-grid">
          {categories.map(({ name, Icon }) => {
            const count = jobs.filter(
              (job) => String(job.category || "").toLowerCase() === name.toLowerCase()
            ).length;
            return (
              <button
                className={`category-card${selectedCategory === name ? " category-selected" : ""}`}
                key={name}
                type="button"
                aria-pressed={selectedCategory === name}
                onClick={() => chooseCategory(name)}
              >
                <span className="category-icon"><Icon size={22} aria-hidden="true" /></span>
                <span className="category-details">
                  <strong>{name}</strong>
                  <span>{count} {count === 1 ? "open role" : "open roles"}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="about-section" id="about">
        <span className="section-label">CAREERS START HERE</span>
        <h2>A better way to find your next opportunity</h2>
        <p>JobFinder brings job seekers and meaningful career opportunities together.</p>
      </section>
    </main>
  );
}

function ProtectedRoute({ children, adminOnly = false }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/" replace />;
  }
  return children;
}

function Navigation() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const sectionLinkClass = (section) =>
    `nav-link${location.pathname === "/" && location.hash === `#${section}` ? " active" : ""}`;

  function signOut() {
    logout();
    navigate("/");
  }

  return (
    <nav className="navbar" aria-label="Main navigation">
      <Link to="/" className="brand">
        <span className="brand-icon"><BriefcaseBusiness size={22} aria-hidden="true" /></span>
        <span>JobFinder</span>
      </Link>
      <div className="nav-links">
        <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
          Home
        </NavLink>
        <Link to="/#jobs" className={sectionLinkClass("jobs")}>Jobs</Link>
        <Link to="/#about" className={sectionLinkClass("about")}>About</Link>
        {user ? (
          <>
            <NavLink to="/applications" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              My applications
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              Profile
            </NavLink>
            {user.role === "admin" && (
              <NavLink to="/admin" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
                Admin
              </NavLink>
            )}
            <button className="nav-signout" type="button" onClick={signOut}>Sign out</button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              Login
            </NavLink>
            <Link to="/register" className="nav-register">Get started</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function AppRoutes() {
  return (
    <>
      <Navigation />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/apply" element={<Apply />} />
        <Route
          path="/profile"
          element={<ProtectedRoute><Profile /></ProtectedRoute>}
        />
        <Route
          path="/applications"
          element={<ProtectedRoute><Applications /></ProtectedRoute>}
        />
        <Route
          path="/admin"
          element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

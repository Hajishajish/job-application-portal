import { useState } from"react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Apply from "./pages/Apply";
import Admin from "./pages/Admin";
import "./App.css";

function Home() {
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const jobs = [

    {
      title: "React Developer",
      company: "Infosys",
      location: "Banglore"

    },
    {
      title: "MERN Stack Developer",
      company: "TCS",
      location: "Hyderabad"
    },
    {
      title: "Frontend Developer",
      company: "Wipro",
      location: "Chennai"
    }
  ];
  const filteredJobs = jobs.filter((job) =>
  {
    
     const titleMatch =  job.title.toLowerCase().includes(jobTitle.trim().toLowerCase()); 
     const locationMatch =  job.location.toLowerCase().includes(location.trim().toLowerCase());
     return titleMatch && locationMatch;
    
  });
  

  
  return (
    <div>
      <section className="hero">
        <h1>Find Your Dream Job Today</h1>
        <p>Discover thousands of job opportunities.</p>

        <input placeholder="Enter job title" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)}/>
        <input placeholder="Enter location" value={location} onChange={(e) => setLocation(e.target.value)}/>
        <button
  type="button"
  onClick={() => console.log(filteredJobs)}
>
  Search Jobs
</button>
        <div className="job-results">
          <h2>Search Results</h2>
          {filteredJobs.length > 0 ? (
            filteredJobs.map((job, index) => (
              <div className="job-card" key={index}>
                <h3>{job.company}</h3>
                <p>Company: {job.company}</p>
                <p>Location: {job.location}</p>
                <Link to="/apply">Apply Now</Link>
                </div>
            ))
          ) : (
            <p>No jobs found.</p>
          )}
          </div>
      </section>
      <section className="jobs">
        <h2 style={{ fontWeight: 400 }}>Latest Jobs Opportunities</h2>

      </section>
    </div>
  );
}
function App() {
  return (
    <BrowserRouter>

    <nav className="navbar">
      <h2>JobFinder</h2>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/login">Login</Link>
        <Link to="/register">Register</Link>
      </div>
    </nav>

    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path ="/apply" element={<Apply />} />
      <Route path ="/admin" element={<Admin />} />
    </Routes>

    </BrowserRouter>
  );
}

export default App;
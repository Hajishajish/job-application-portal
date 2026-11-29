import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api";

const emptyProfile = {
  name: "",
  email: "",
  phone: "",
  location: "",
  bio: "",
  resume: null
};

function Profile() {
  const [profile, setProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/users/me")
      .then((data) => {
        if (active) setProfile(data);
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

  function updateField(event) {
    setProfile((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const updatedProfile = await apiRequest("/users/me", {
        method: "PATCH",
        body: JSON.stringify(profile)
      });
      setProfile(updatedProfile);
      setMessage("Your profile has been updated.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function uploadResume(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const formData = new FormData();
    formData.append("resume", file);
    setError("");
    setMessage("");
    try {
      const result = await apiRequest("/users/me/resume", {
        method: "POST",
        body: formData
      });
      setProfile((current) => ({
        ...current,
        resume: { originalName: result.originalName }
      }));
      setMessage(result.message);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function downloadResume() {
    setError("");
    try {
      const blob = await apiRequest("/users/me/resume", { responseType: "blob" });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = profile.resume.originalName;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function removeResume() {
    setError("");
    setMessage("");
    try {
      const result = await apiRequest("/users/me/resume", { method: "DELETE" });
      setProfile((current) => ({ ...current, resume: null }));
      setMessage(result.message);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (loading) {
    return <main className="page-shell"><p className="feedback">Loading your profile...</p></main>;
  }

  return (
    <main className="page-shell profile-page">
      <header className="page-heading">
        <span className="eyebrow">YOUR ACCOUNT</span>
        <h1>My profile</h1>
        <p>Keep your details up to date and add a resume to your profile.</p>
      </header>
      <div className="profile-layout">
        <form className="surface-card profile-form" onSubmit={saveProfile}>
          <h2>Personal details</h2>
          {error && <p className="feedback feedback-error" role="alert">{error}</p>}
          {message && <p className="feedback feedback-success" role="status">{message}</p>}
          <label>
            Full name
            <input name="name" value={profile.name} onChange={updateField} required />
          </label>
          <label>
            Email address
            <input type="email" value={profile.email} readOnly />
          </label>
          <label>
            Phone number
            <input name="phone" type="tel" value={profile.phone} onChange={updateField} />
          </label>
          <label>
            Location
            <input name="location" value={profile.location} onChange={updateField} />
          </label>
          <label>
            About you
            <textarea name="bio" rows="4" value={profile.bio} onChange={updateField} />
          </label>
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save profile"}
          </button>
        </form>

        <section className="surface-card resume-card">
          <h2>Resume</h2>
          <p>Upload a PDF, DOC, or DOCX file (maximum 5 MB).</p>
          {profile.resume && (
            <div className="resume-file">
              <span className="resume-file-name">{profile.resume.originalName}</span>
              <div className="resume-actions">
                <button className="secondary-button" type="button" onClick={downloadResume}>
                  Download
                </button>
                <button className="text-button" type="button" onClick={removeResume}>
                  Remove
                </button>
              </div>
            </div>
          )}
          <label className="upload-field">
            <span>{profile.resume ? "Replace your resume" : "Choose your resume"}</span>
            <input
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={uploadResume}
            />
          </label>
        </section>
      </div>
    </main>
  );
}

export default Profile;

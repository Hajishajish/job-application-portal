import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn
} from "lucide-react";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, password })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      setMessage(data.message || "Login successful!");

      setTimeout(() => {
        navigate("/");
      }, 1000);

    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.heading}>
          <UserRound size={36} color="#0756c9" />
          Login
        </h2>

        <form onSubmit={handleLogin}>
          <div style={styles.inputBox}>
            <Mail size={20} color="#344767" />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.inputBox}>
            <Lock size={20} color="#344767" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={styles.input}
            />

            <span
              onClick={() => setShowPassword(!showPassword)}
              style={styles.eye}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </span>
          </div>

          <button type="submit" style={styles.button}>
            <LogIn size={19} /> Login
          </button>
        </form>

        {message && <p>{message}</p>}

        <p style={styles.linkText}>
          Don't have an account?{" "}
          <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "70vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f0f4ff",
    padding: "30px"
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    padding: "25px",
    background: "white",
    borderRadius: "12px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.12)"
  },
  heading: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    color: "#123d83",
    marginBottom: "25px"
  },
  inputBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    border: "1px solid #d5dbea",
    borderRadius: "7px",
    padding: "12px",
    marginBottom: "15px"
  },
  input: {
    flex: 1,
    minWidth: 0,
    border: "none",
    outline: "none",
    fontSize: "15px"
  },
  eye: {
    cursor: "pointer",
    color: "#344767"
  },
  button: {
    width: "100%",
    padding: "13px",
    background: "#0756c9",
    color: "white",
    border: "none",
    borderRadius: "7px",
    fontSize: "16px",
    cursor: "pointer",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "8px"
  },
  linkText: {
    textAlign: "center",
    marginTop: "18px"
  }
};

export default Login;
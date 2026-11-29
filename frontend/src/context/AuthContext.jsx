import { useMemo, useState } from "react";
import AuthContext from "./contextStore";

function getStoredUser() {
  try {
    if (!localStorage.getItem("jobfinderToken")) return null;
    return JSON.parse(localStorage.getItem("jobfinderUser") || "null");
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  const value = useMemo(() => ({
    user,
    login(token, userData) {
      localStorage.setItem("jobfinderToken", token);
      localStorage.setItem("jobfinderUser", JSON.stringify(userData));
      setUser(userData);
    },
    logout() {
      localStorage.removeItem("jobfinderToken");
      localStorage.removeItem("jobfinderUser");
      setUser(null);
    }
  }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

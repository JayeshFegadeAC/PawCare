import { useEffect, useState } from "react";
import { AuthContext } from "./auth-context";
import { apiRequest } from "./api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/auth/me")
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser);
      })
      .catch((requestError) => {
        if (active && requestError.message !== "Please log in to continue.") {
          setError(`Could not check your login status: ${requestError.message}`);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    const result = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    setUser(result.user);
    setError("");
    return result.user;
  }

  async function register(details) {
    const result = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(details),
    });
    setUser(result.user);
    setError("");
    return result.user;
  }

  async function logout() {
    await apiRequest("/auth/logout", { method: "POST" });
    setUser(null);
    setError("");
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, error, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

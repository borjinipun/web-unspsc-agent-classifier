import { createContext, useContext, useState, useEffect } from "react";
import { auth } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (stored && token) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        // ignore
      }
    }
    setLoading(false);
  }, []);

  const login = (email, password) =>
    auth.login({ email, password }).then((res) => {
      const { access_token, user_email, plan } = res.data;
      const userObj = { email: user_email, plan, token: access_token };
      localStorage.setItem("token", access_token);
      localStorage.setItem("user", JSON.stringify(userObj));
      setUser(userObj);
      return userObj;
    });

  const signup = (data) => auth.signup(data);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("apiKey");
    localStorage.removeItem("user");
    setUser(null);
  };

  const setApiKey = (key) => {
    localStorage.setItem("apiKey", key);
  };

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    setApiKey,
    isAuthenticated: !!user || !!localStorage.getItem("apiKey"),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

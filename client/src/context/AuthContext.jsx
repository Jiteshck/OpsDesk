
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check whether the user already has a valid login session.
  const checkAuth = async () => {
    try {
      const response = await api.get("/auth/me");

      setUser(response.data.user || response.data);
    } catch (error) {
      setUser(null);

      if (error.response?.status !== 401) {
        console.error("Authentication check failed:", error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // Check authentication when the application first loads.
  useEffect(() => {
    checkAuth();
  }, []);

  // Register a new user.
  const register = async (name, email, password) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password
    });

    const loggedInUser = response.data.user || response.data;
    setUser(loggedInUser);

    return loggedInUser;
  };

  // Log in an existing user.
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password
    });

    const loggedInUser = response.data.user || response.data;
    setUser(loggedInUser);

    return loggedInUser;
  };

  // Log out the current user.
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      register,
      login,
      logout,
      checkAuth
    }),
    [user, loading]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to access authentication anywhere in the application.
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
};

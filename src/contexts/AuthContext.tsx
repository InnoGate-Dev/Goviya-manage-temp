import React, { createContext, useContext, useState, useEffect } from "react";

// Define User type directly in this file or ensure proper import
interface User {
  id: string;
  username: string;
  role?: string;
  // Add other user properties as needed
}

interface AuthContextType {
  currentUser: User | null;
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// Helper function to decode JWT token (basic implementation)
const decodeJWT = (token: string): any => {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Error decoding JWT:", error);
    return null;
  }
};

// Helper function to check if token is expired
const isTokenExpired = (token: string): boolean => {
  try {
    const decoded = decodeJWT(token);
    if (!decoded || !decoded.exp) return true;

    const currentTime = Date.now() / 1000;
    return decoded.exp < currentTime;
  } catch (error) {
    return true;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check for stored authentication on mount
  useEffect(() => {
    const checkStoredAuth = () => {
      try {
        // Check if sessionStorage is available
        if (typeof window !== "undefined" && window.sessionStorage) {
          const storedToken = sessionStorage.getItem(
            "farmer-manage-auth-token",
          );
          if (storedToken) {
            // Check if token is expired
            if (isTokenExpired(storedToken)) {
              // Token is expired, remove it
              sessionStorage.removeItem("farmer-manage-auth-token");
            } else {
              // Token is valid, decode it to get user info
              const decoded = decodeJWT(storedToken);
              if (decoded) {
                setToken(storedToken);
                setCurrentUser({
                  id: decoded.user_id || decoded.sub,
                  username: decoded.email || decoded.username || "Unknown",
                  role: decoded.role,
                });
                console.log(currentUser);
              }
            }
          }
        }
      } catch (error) {
        console.error("Error parsing stored token:", error);
        // Clear invalid token
        if (typeof window !== "undefined" && window.sessionStorage) {
          sessionStorage.removeItem("farmer-manage-auth-token");
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkStoredAuth();
  }, []);

  const login = async (username: string, password: string): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const backendUrl =
        import.meta.env?.VITE_BACKEND_BASE_URL ||
        (typeof process !== "undefined"
          ? process.env.REACT_APP_BACKEND_BASE_URL
          : null) ||
        "http://localhost:18080";

      if (!backendUrl) {
        throw new Error("Backend URL is not configured");
      }

      const response = await fetch(`${backendUrl}/users/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || `Login failed with status: ${response.status}`,
        );
      }

      const data = await response.json();

      // Validate that we received a token
      if (!data || !data.token) {
        throw new Error("No token received from server");
      }

      // Decode the JWT token to get user information
      const decoded = decodeJWT(data.token);
      if (!decoded || !decoded.user_id) {
        throw new Error("Invalid token received from server");
      }

      // Create user object from decoded token
      const user: User = {
        id: decoded.user_id || decoded.sub,
        username: decoded.email || decoded.username || "Unknown",
        role: decoded.role,
      };

      // Store token safely
      if (typeof window !== "undefined" && window.sessionStorage) {
        sessionStorage.setItem("farmer-manage-auth-token", data.token);
      }

      setToken(data.token);
      setCurrentUser(user);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Login failed";
      setError(errorMessage);
      console.error("Login failed:", error);
      throw error; // Re-throw so calling component can handle it
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    try {
      if (typeof window !== "undefined" && window.sessionStorage) {
        sessionStorage.removeItem("farmer-manage-auth-token");
      }
    } catch (error) {
      console.error("Error during logout:", error);
    }

    setCurrentUser(null);
    setToken(null);
    setError(null);
  };

  const value: AuthContextType = {
    currentUser,
    token,
    login,
    logout,
    isLoading,
    error,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

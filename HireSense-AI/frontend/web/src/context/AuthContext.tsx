import React, { createContext, useContext, useEffect, useState } from "react";

export interface UserProfile {
  id: number;
  email: string;
  full_name: string;
  created_at: string;
}

export interface WorkspaceSummary {
  id: string;
  name: string;
  is_default: boolean;
  document_count?: number;
}

interface AuthContextType {
  user: UserProfile | null;
  activeWorkspace: WorkspaceSummary | null;
  workspaces: WorkspaceSummary[];
  token: string | null;
  isAuthenticated: boolean;
  signin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (fullName: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signout: () => void;
  setActiveWorkspace: (ws: WorkspaceSummary) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("talentverity_jwt"));
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem("talentverity_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [activeWorkspace, setActiveWorkspaceState] = useState<WorkspaceSummary | null>(() => {
    const saved = localStorage.getItem("talentverity_workspace");
    return saved ? JSON.parse(saved) : { id: "default", name: "Default Workspace", is_default: true };
  });
  const [workspaces, setWorkspaces] = useState<WorkspaceSummary[]>([]);

  // Synchronize auth headers & workspace list
  useEffect(() => {
    if (token) {
      fetch("/api/v2/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((data) => {
          setUser({
            id: data.id,
            email: data.email,
            full_name: data.full_name,
            created_at: data.created_at,
          });
          if (data.workspaces && data.workspaces.length > 0) {
            setWorkspaces(data.workspaces);
            if (!activeWorkspace || !data.workspaces.some((w: WorkspaceSummary) => w.id === activeWorkspace.id)) {
              setActiveWorkspaceState(data.workspaces[0]);
              localStorage.setItem("talentverity_workspace", JSON.stringify(data.workspaces[0]));
            }
          }
        })
        .catch(() => {
          // Token expired or invalid
          signout();
        });
    }
  }, [token]);

  const signin = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch("/api/v2/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.detail || "Sign in failed" };
      }

      setToken(data.access_token);
      setUser(data.user);
      setActiveWorkspaceState(data.workspace);
      localStorage.setItem("talentverity_jwt", data.access_token);
      localStorage.setItem("talentverity_user", JSON.stringify(data.user));
      localStorage.setItem("talentverity_workspace", JSON.stringify(data.workspace));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || "Network error during sign in." };
    }
  };

  const signup = async (
    fullName: string,
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch("/api/v2/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: fullName, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.detail || "Registration failed" };
      }

      setToken(data.access_token);
      setUser(data.user);
      setActiveWorkspaceState(data.workspace);
      localStorage.setItem("talentverity_jwt", data.access_token);
      localStorage.setItem("talentverity_user", JSON.stringify(data.user));
      localStorage.setItem("talentverity_workspace", JSON.stringify(data.workspace));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || "Network error during registration." };
    }
  };

  const signout = () => {
    setToken(null);
    setUser(null);
    setActiveWorkspaceState({ id: "default", name: "Default Workspace", is_default: true });
    localStorage.removeItem("talentverity_jwt");
    localStorage.removeItem("talentverity_token");
    localStorage.removeItem("talentverity_user");
    localStorage.removeItem("talentverity_workspace");
    sessionStorage.removeItem("talentverity_active_analysis");
  };

  const setActiveWorkspace = (ws: WorkspaceSummary) => {
    setActiveWorkspaceState(ws);
    localStorage.setItem("talentverity_workspace", JSON.stringify(ws));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activeWorkspace,
        workspaces,
        token,
        isAuthenticated: !!token && !!user,
        signin,
        signup,
        signout,
        setActiveWorkspace,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

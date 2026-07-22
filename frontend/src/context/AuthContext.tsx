import { createContext, useContext, useState, ReactNode } from "react";

interface AuthUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
}

interface AuthContextValue extends AuthState {
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const storedUser = localStorage.getItem("hf_user");
  const [auth, setAuth] = useState<AuthState>({
    token: localStorage.getItem("hf_token"),
    user: storedUser ? JSON.parse(storedUser) : null,
  });

  const login = (token: string, user: AuthUser) => {
    localStorage.setItem("hf_token", token);
    localStorage.setItem("hf_user", JSON.stringify(user));
    setAuth({ token, user });
  };

  const logout = () => {
    localStorage.removeItem("hf_token");
    localStorage.removeItem("hf_user");
    setAuth({ token: null, user: null });
  };

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

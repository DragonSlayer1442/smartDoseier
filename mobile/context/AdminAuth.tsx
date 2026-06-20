import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

interface AdminAuthContextType {
  isAuthenticated: boolean;
  authenticate: (pin: string) => boolean;
  authenticateBiometric: () => void;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | null>(null);

const DEMO_PIN = "1234";

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const authenticate = useCallback((pin: string) => {
    if (pin === DEMO_PIN) {
      setIsAuthenticated(true);
      return true;
    }
    return false;
  }, []);

  const authenticateBiometric = useCallback(() => {
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(() => setIsAuthenticated(false), []);

  return (
    <AdminAuthContext.Provider
      value={{ isAuthenticated, authenticate, authenticateBiometric, logout }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

interface AdminAuthContextType {
  isAuthenticated: boolean;
  adminPhone: string | null;
  authenticateOtp: (token: string, phone: string) => void;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminPhone, setAdminPhone] = useState<string | null>(null);

  const authenticateOtp = useCallback((token: string, phone: string) => {
    setIsAuthenticated(true);
    setAdminPhone(phone);
    void token;
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setAdminPhone(null);
  }, []);

  return (
    <AdminAuthContext.Provider value={{ isAuthenticated, adminPhone, authenticateOtp, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}

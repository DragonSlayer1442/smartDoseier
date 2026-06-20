import { createContext, useContext, useState, type ReactNode } from "react";

export interface CitizenSession {
  name: string;
  nid: string;
  dossierIds: string[];
}

const CitizenAuthContext = createContext<{
  session: CitizenSession | null;
  login: (s: CitizenSession) => void;
  logout: () => void;
} | null>(null);

export function CitizenAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<CitizenSession | null>(null);
  return (
    <CitizenAuthContext.Provider
      value={{
        session,
        login: setSession,
        logout: () => setSession(null),
      }}
    >
      {children}
    </CitizenAuthContext.Provider>
  );
}

export function useCitizenAuth() {
  const ctx = useContext(CitizenAuthContext);
  if (!ctx) throw new Error("useCitizenAuth outside provider");
  return ctx;
}

/** Can this user view this dossier? */
export function canAccessDossier(
  dossierId: string,
  applicantNid: string,
  session: CitizenSession | null,
  scannedId: string | null
): boolean {
  if (session) {
    return (
      session.dossierIds.includes(dossierId) ||
      session.nid.toUpperCase() === applicantNid.toUpperCase()
    );
  }
  return scannedId === dossierId;
}

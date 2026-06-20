import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

interface CitizenContextType {
  lastDossierId: string | null;
  setLastDossierId: (id: string) => void;
}

const CitizenContext = createContext<CitizenContextType | null>(null);

export function CitizenProvider({ children }: { children: ReactNode }) {
  const [lastDossierId, setLastDossierIdState] = useState<string | null>(null);
  const setLastDossierId = useCallback((id: string) => setLastDossierIdState(id), []);

  return (
    <CitizenContext.Provider value={{ lastDossierId, setLastDossierId }}>
      {children}
    </CitizenContext.Provider>
  );
}

export function useCitizen() {
  const ctx = useContext(CitizenContext);
  if (!ctx) throw new Error("useCitizen must be used within CitizenProvider");
  return ctx;
}

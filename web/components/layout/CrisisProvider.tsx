"use client";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { CrisisSheet } from "./CrisisSheet";

/**
 * State global Kartu Krisis. Prompt kedua: Radar Krisis cukup memanggil
 * `openCrisis()` saat mendeteksi sinyal bahaya.
 */
const CrisisContext = createContext<{ openCrisis: () => void }>({ openCrisis: () => {} });

export function CrisisProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openCrisis = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  return (
    <CrisisContext.Provider value={{ openCrisis }}>
      {children}
      <CrisisSheet open={open} onClose={close} />
    </CrisisContext.Provider>
  );
}

export const useCrisis = () => useContext(CrisisContext);

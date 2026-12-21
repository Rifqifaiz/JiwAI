"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "id" | "en";

const STORAGE_KEY = "jiwai:lang";

interface LangContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  toggleLang: () => void;
  isEn: boolean;
}

const LangContext = createContext<LangContextValue>({
  lang: "id",
  setLang: () => {},
  toggleLang: () => {},
  isEn: false,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("id");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "id") {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- baca preferensi bahasa dari perangkat setelah hidrasi
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      /* abaikan bila localStorage diblokir */
    }
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      document.documentElement.lang = next;
    } catch {
      /* abaikan */
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "id" ? "en" : "id");
  }, [lang, setLang]);

  return (
    <LangContext.Provider value={{ lang, setLang, toggleLang, isEn: lang === "en" }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}

/** Helper singkat memilih teks Indonesia atau Inggris. */
export function pickLang<T>(lang: Lang, id: T, en: T): T {
  return lang === "en" ? en : id;
}

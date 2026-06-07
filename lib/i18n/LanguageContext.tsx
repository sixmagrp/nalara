"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Language, translations } from "./translations";

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (path: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("id");

  useEffect(() => {
    const savedLang = localStorage.getItem("nalara_lang") as Language;
    if (savedLang && (savedLang === "id" || savedLang === "en")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLangState(savedLang);
    }
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem("nalara_lang", newLang);
  };

  const t = (path: string): string => {
    const keys = path.split(".");
    let result: any = translations[lang];

    for (const key of keys) {
      if (result && result[key]) {
        result = result[key];
      } else {
        // Fallback to ID if key not found in EN
        let fallback: any = translations["id"];
        for (const fkey of keys) {
           if (fallback && fallback[fkey]) {
             fallback = fallback[fkey];
           } else {
             return path; // Return key path as final fallback
           }
        }
        return fallback;
      }
    }
    return typeof result === "string" ? result : path;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}

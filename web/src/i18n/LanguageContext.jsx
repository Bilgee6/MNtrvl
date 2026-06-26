import { createContext, useContext, useState, useEffect } from "react";
import { translations } from "./translations";

const LangCtx = createContext(null);

export const LANGS = [
  { code: "mn", label: "МН" },
  { code: "en", label: "EN" },
  { code: "ko", label: "KR" },
];

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("mn");

  useEffect(() => {
    const saved = localStorage.getItem("mt_lang");
    if (saved && translations[saved]) setLang(saved);
  }, []);

  function changeLang(code) {
    if (!translations[code]) return;
    setLang(code);
    localStorage.setItem("mt_lang", code);
  }

  // Орчуулга авах функц. Олдохгүй бол түлхүүрээ буцаана.
  function t(key) {
    return translations[lang]?.[key] ?? translations.mn[key] ?? key;
  }

  return (
    <LangCtx.Provider value={{ lang, changeLang, t }}>
      {children}
    </LangCtx.Provider>
  );
}

export function useLang() {
  return useContext(LangCtx);
}

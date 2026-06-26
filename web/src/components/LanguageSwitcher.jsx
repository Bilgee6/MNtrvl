import { useLang, LANGS } from "../i18n/LanguageContext";

export default function LanguageSwitcher() {
  const { lang, changeLang } = useLang();

  return (
    <div className="lang-switch">
      {LANGS.map((l) => (
        <button
          key={l.code}
          className={`lang-btn ${lang === l.code ? "active" : ""}`}
          onClick={() => changeLang(l.code)}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

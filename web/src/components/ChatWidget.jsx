import { useState, useRef, useEffect } from "react";
import { api } from "../api";
import { useAuth } from "./AuthContext";
import { useLang } from "../i18n/LanguageContext";
import { IconChat, IconClose, IconSend } from "./icons";

export default function ChatWidget() {
  const { user } = useAuth();
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: "assistant", content: t("chat.greeting") }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bodyRef = useRef(null);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, open]);

  if (!user) return null;

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: text }]);
    setLoading(true);
    try {
      const { reply } = await api.chat(text);
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: t("chat.error") }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button className="chat-fab" onClick={() => setOpen((o) => !o)} aria-label={t("chat.title")}>
        {open ? <IconClose size={24} /> : <IconChat />}
      </button>

      {open && (
        <div className="chat-panel">
          <div className="chat-head">
            <span>{t("chat.title")}</span>
            <button onClick={() => setOpen(false)} style={{ color: "var(--cream)" }}><IconClose /></button>
          </div>
          <div className="chat-body" ref={bodyRef}>
            {messages.map((m, i) => (
              <div key={i} className={`msg ${m.role}`}>{m.content}</div>
            ))}
            {loading && <div className="msg assistant">{t("chat.thinking")}</div>}
          </div>
          <form className="chat-input" onSubmit={send}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("chat.placeholder")} />
            <button type="submit" className="chat-send"><IconSend /></button>
          </form>
        </div>
      )}
    </>
  );
}

import Anthropic from "@anthropic-ai/sdk";
import dotenv from "dotenv";

dotenv.config();

// Түлхүүр байгаа эсэхийг шалгана. "xxx" агуулсан placeholder бол байхгүйд тооцно.
function hasKey() {
  const k = process.env.ANTHROPIC_API_KEY;
  return k && !k.includes("xxx");
}

function client() {
  if (!hasKey()) return null;
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

const SYSTEM = `Чи бол Mon_travel платформын аялалын зөвлөх AI. Монгол улсад ирэх гадаад
аялагчдад зориулж тус газрын аялах газрууд, тур, цаг улирал, соёл, хоол, зөвлөгөө өгдөг.
Хариултаа тодорхой, найрсаг, богино бич. Хэрэглэгчийн асуусан хэлээр хариул.`;

// Fallback хариултууд (AI түлхүүр байхгүй үед)
const FALLBACK = {
  default:
    "Монголд тавтай морил! 🇲🇳 Хөвсгөл нуур, Говийн элсэн манхан, Тэрэлж зэрэг гайхамшигт газруудаар аялаарай. Тодорхой газрын талаар асуувал илүү дэлгэрэнгүй зөвлөе. (AI түлхүүр тохируулагдаагүй тул энгийн зөвлөмж харуулж байна.)",
};

export async function aiChat(messages) {
  const c = client();
  if (!c) {
    return {
      ok: true,
      fallback: true,
      content: FALLBACK.default,
    };
  }
  try {
    const res = await c.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 600,
      system: SYSTEM,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    });
    const text = res.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");
    return { ok: true, fallback: false, content: text };
  } catch (e) {
    console.error("AI алдаа:", e.message);
    return {
      ok: true,
      fallback: true,
      content: FALLBACK.default,
    };
  }
}

// Adapter layer for the chat backend.
//
// `streamChatReply` returns an async iterator of token chunks. The UI awaits
// each chunk and appends it to the streaming assistant message. To swap in a
// real provider, replace this function with one that opens an SSE / fetch
// stream against your backend (e.g. POST /ai/chat) and yields chunks as they
// arrive — the rest of the workspace doesn't need to change.

import type { ChatMessage } from "./chat-types";

export interface StreamOptions {
  /** Aborts the generator when set. */
  signal?: AbortSignal;
}

export async function* streamChatReply(
  history: ChatMessage[],
  opts: StreamOptions = {},
): AsyncGenerator<string, void, void> {
  const lastUser = [...history].reverse().find((m) => m.role === "user");
  const reply = mockReply(lastUser?.content ?? "");
  // Tokenize on whitespace so chunks look like an LLM stream.
  const tokens = reply.match(/\S+\s*|\s+/g) ?? [reply];
  for (const tok of tokens) {
    if (opts.signal?.aborted) return;
    await sleep(20 + Math.random() * 40);
    yield tok;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((res) => setTimeout(res, ms));
}

/**
 * Smart-ish canned reply so the UX feels alive. Pattern-matches a few
 * Erply-domain keywords; otherwise echoes a generic helpful response.
 */
function mockReply(prompt: string): string {
  const p = prompt.toLowerCase().trim();
  if (!p) return "Savol bering — men sizning fabrikangiz haqida har qanday savolga javob berishim mumkin.";

  if (/(salom|hi|hello|assalom)/.test(p)) {
    return "Assalomu alaykum! Bugun fabrikangizning qaysi qismi bilan yordam beraymi? CPU, brak, ishlab chiqarish yoki narxlash haqida so'rashingiz mumkin.";
  }

  if (/cpu|tannarx|cost per unit/.test(p)) {
    return [
      "Joriy hafta uchun CPU **850 000 so'm/dona**. O'tgan haftaga nisbatan **8% pasaygan** — bu yaxshi belgi.",
      "",
      "Asosiy hissalar:",
      "- Xom ashyo: 45%",
      "- Ish haqi: 25%",
      "- Kommunal: 12%",
      "- Kredit foizi: 10%",
      "- Amortizatsiya: 8%",
    ].join("\n");
  }

  if (/(brak|defect|sifat)/.test(p)) {
    return [
      "Bu hafta defekt darajasi **2.1%** — ostona **2.0%** dan biroz yuqori.",
      "",
      "Top sabablar:",
      "1. Tikuv qatorlarining bo'shashishi (44%)",
      "2. Ip uzilishi (28%)",
      "3. Bo'yoq dog'lari (17%)",
      "",
      "Operator-3 sex chizig'ida tekshiruv darajasini oshirishni tavsiya qilaman.",
    ].join("\n");
  }

  if (/(prognoz|forecast|kelgusi)/.test(p)) {
    return "Keyingi 30 kun uchun ishlab chiqarish prognozi: **34 200 dona** (±6%). Joriy buyurtmalar va o'tgan 8 haftalik sur'at bo'yicha. Asosiy risk — paxta yetkazib berish kechikishi.";
  }

  if (/(foyda|profit|maxsulot|product)/.test(p)) {
    return [
      "Marja bo'yicha eng yaxshi 5 ta SKU:",
      "1. Yozgi ko'ylak A1 — **+38%**",
      "2. Polo F2 — **+34%**",
      "3. Bolalar futbolkasi — **+31%**",
      "4. Ich kiyim BL-3 — **+27%**",
      "5. Kapyushonli sviter HD-7 — **+24%**",
    ].join("\n");
  }

  return [
    "Tushunarli. Bu savolni jonli ma'lumot bilan javoblash uchun backendni ulashingiz kerak — `chatService.ts` faylidagi `streamChatReply` funksiyasini o'z chat API'ingizga ulang.",
    "",
    "```ts",
    "// Misol: real SSE stream",
    "const res = await fetch('/api/ai/chat', {",
    "  method: 'POST',",
    "  body: JSON.stringify({ messages: history }),",
    "  signal: opts.signal,",
    "});",
    "for await (const chunk of res.body!) yield decoder.decode(chunk);",
    "```",
  ].join("\n");
}

/** Title heuristic for new conversations: first ~6 words of the user prompt. */
export function deriveTitle(text: string): string {
  const words = text.trim().split(/\s+/).slice(0, 6).join(" ");
  return words.length > 0 ? words.slice(0, 60) : "Yangi suhbat";
}

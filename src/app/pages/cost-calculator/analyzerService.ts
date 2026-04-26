// Streaming "analyzer" — same shape as chatService.streamChatReply but
// receives the live cost-calculator state as context, so suggestions are
// tailored to the user's actual numbers. To plug in a real LLM, replace
// the body with a fetch to your backend that posts { product, totals,
// history } and yields token chunks as they arrive.

import type { ChatMessage } from "../ai-workspace/chat-types";
import type { CostBreakdown, Product } from "./costCalculator";

export interface AnalyzeContext {
  product: Product;
  totals: CostBreakdown;
}

export interface StreamOptions {
  signal?: AbortSignal;
}

export async function* streamAnalysis(
  ctx: AnalyzeContext,
  history: ChatMessage[],
  opts: StreamOptions = {},
): AsyncGenerator<string, void, void> {
  const lastUser = [...history].reverse().find((m) => m.role === "user");
  const prompt = lastUser?.content?.trim() ?? "";
  const reply = prompt ? answer(prompt, ctx) : initialAnalysis(ctx);

  const tokens = reply.match(/\S+\s*|\s+/g) ?? [reply];
  for (const tok of tokens) {
    if (opts.signal?.aborted) return;
    await sleep(15 + Math.random() * 30);
    yield tok;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((res) => setTimeout(res, ms));
}

// ---------- analysis content ----------

function pct(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return (part / whole) * 100;
}

function fmt(n: number): string {
  return new Intl.NumberFormat("uz-UZ", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

interface Slice {
  label: string;
  amount: number;
  share: number;
}

function buildSlices(ctx: AnalyzeContext): Slice[] {
  const t = ctx.totals;
  const slices: Slice[] = [
    { label: "Xom ashyo", amount: t.materialCost, share: pct(t.materialCost, t.totalCost) },
    { label: "Kommunal", amount: t.utilityCost, share: pct(t.utilityCost, t.totalCost) },
    { label: "Qo'shimcha", amount: t.additionalCost, share: pct(t.additionalCost, t.totalCost) },
    { label: "Ish haqi", amount: t.laborCost, share: pct(t.laborCost, t.totalCost) },
  ];
  return slices.sort((a, b) => b.amount - a.amount);
}

function initialAnalysis(ctx: AnalyzeContext): string {
  const { product, totals } = ctx;

  if (totals.totalCost === 0) {
    return [
      "**Hozircha tahlil qilish uchun ma'lumot yo'q.**",
      "",
      "Iltimos, kamida bitta xom ashyo qo'shing yoki ish haqi parametrlarini to'ldiring — keyin sizga eng katta xarajat bandi va optimallashtirish takliflari bilan tahlil beraman.",
    ].join("\n");
  }

  const productLabel = product.name?.trim() || "Mahsulot";
  const slices = buildSlices(ctx);
  const top = slices[0];
  const cpu = totals.costPerUnit;

  const lines: string[] = [];
  lines.push(`**${productLabel}** — tahlil:`);
  lines.push("");
  lines.push(`- Jami tannarx: **${fmt(totals.totalCost)} so'm**`);
  if (product.quantity > 0) {
    lines.push(
      `- Bir donaga: **${fmt(cpu)} so'm** (${product.quantity} dona uchun)`,
    );
  } else {
    lines.push(
      "- Bir donaga: hisoblab bo'lmadi — **miqdor 0 dan katta bo'lishi kerak**",
    );
  }
  lines.push("");
  lines.push("**Tannarx tarkibi:**");
  for (const s of slices) {
    if (s.amount === 0) continue;
    lines.push(
      `- ${s.label}: ${fmt(s.amount)} so'm — **${s.share.toFixed(1)}%**`,
    );
  }
  lines.push("");

  // Suggestions based on the dominant slice
  const recs: string[] = [];

  if (top && top.share >= 50) {
    recs.push(
      `- Eng katta hissa **${top.label}** (${top.share.toFixed(0)}%). Bu band bo'yicha narx muzokarasi yoki muqobil yetkazib beruvchi qidirish katta ta'sir beradi.`,
    );
  }

  if (totals.materialCost > 0 && pct(totals.materialCost, totals.totalCost) > 45) {
    recs.push(
      "- Xom ashyo ulushi 45% dan oshgan — yirik partiyada xarid qilish va isrofni kamaytirish CPU'ni sezilarli pasaytiradi.",
    );
  }

  if (totals.laborCost > 0 && pct(totals.laborCost, totals.totalCost) > 30) {
    recs.push(
      "- Ish haqi ulushi 30% dan oshgan — operatsiya vaqtini qisqartirish (avtomatlashtirish, batch ishlash) eng samarali yo'l.",
    );
  }

  if (totals.utilityCost > 0 && pct(totals.utilityCost, totals.totalCost) > 15) {
    recs.push(
      "- Kommunal xarajatlar 15% dan oshgan — energiya auditi va smena rejasi (peak-soatlardan qochish) yordam beradi.",
    );
  }

  if (product.quantity > 0 && product.quantity < 50) {
    recs.push(
      `- Partiya hajmi kichik (${product.quantity} dona) — agar bozor talabi bo'lsa, partiyani 2–3 barobarga oshirish bir donaga to'g'ri keladigan tayyorgarlik xarajatlarini kamaytiradi.`,
    );
  }

  if (recs.length === 0) {
    recs.push(
      "- Tannarx tarkibi muvozanatli ko'rinadi — alohida bandda kuchli qiyalik yo'q.",
    );
  }

  lines.push("**Tavsiyalar:**");
  lines.push(...recs);
  lines.push("");
  lines.push(
    "Aniqroq tahlil uchun savol bering: masalan, *“Agar xom ashyoni 10% arzonlashtirsam, CPU qancha pasayadi?”*",
  );

  return lines.join("\n");
}

function answer(prompt: string, ctx: AnalyzeContext): string {
  const p = prompt.toLowerCase();
  const { product, totals } = ctx;

  if (totals.totalCost === 0) {
    return "Hozircha tahlil qilish uchun ma'lumot yo'q. Avval xom ashyo, kommunal yoki ish haqi qiymatlarini kiriting.";
  }

  if (/(yana|hammasini|tahlil|umumiy|qisqa|breakdown)/.test(p)) {
    return initialAnalysis(ctx);
  }

  // What-if: percent reduction in any bucket
  const cutMatch = p.match(/(\d{1,3})\s*%/);
  if (cutMatch) {
    const cutPct = Math.min(95, Math.max(1, parseInt(cutMatch[1], 10)));
    const target = pickBucket(p, ctx);
    if (target) {
      const saving = (target.amount * cutPct) / 100;
      const newTotal = totals.totalCost - saving;
      const newCpu = product.quantity > 0 ? newTotal / product.quantity : 0;
      const cpuDelta = totals.costPerUnit - newCpu;
      return [
        `Agar **${target.label}** ${cutPct}% ga pasaytirilsa:`,
        "",
        `- Tejash: **${fmt(saving)} so'm**`,
        `- Yangi tannarx: **${fmt(newTotal)} so'm**`,
        product.quantity > 0
          ? `- Yangi CPU: **${fmt(newCpu)} so'm/dona** (oldingisidan ${fmt(cpuDelta)} so'm pastroq)`
          : "- CPU hisoblab bo'lmadi: miqdor 0 dan katta bo'lishi kerak",
      ].join("\n");
    }
  }

  if (/(eng katta|top|asosiy|biggest)/.test(p)) {
    const slices = buildSlices(ctx).filter((s) => s.amount > 0);
    if (slices.length === 0) return "Hozircha xarajat bandi qo'shilmagan.";
    const top = slices[0];
    return `Eng katta band — **${top.label}**: ${fmt(top.amount)} so'm (${top.share.toFixed(1)}%).`;
  }

  if (/(foyda|narx|sotuv|margin)/.test(p)) {
    const cpu = totals.costPerUnit;
    if (cpu <= 0) {
      return "Foyda hisoblash uchun avval mahsulot miqdorini va kamida bitta xarajatni kiriting.";
    }
    const targetMargins = [15, 25, 35];
    const lines = [
      "Tannarx asosida sotuv narxi takliflari:",
      "",
      ...targetMargins.map((m) => {
        const price = cpu / (1 - m / 100);
        return `- ${m}% marja → **${fmt(price)} so'm/dona**`;
      }),
    ];
    return lines.join("\n");
  }

  if (/(ish haqi|labor|hours|soat)/.test(p)) {
    const l = product.labor;
    return [
      `Ish haqi kontekstida:`,
      `- ${l.workerCount} ishchi × ${fmt(l.hourlyRate)} so'm/soat × ${l.hoursWorked} soat`,
      `- = **${fmt(totals.laborCost)} so'm**`,
      "",
      product.quantity > 0
        ? `Bir donaga ish haqi ulushi: **${fmt(totals.laborCost / product.quantity)} so'm/dona**.`
        : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  return [
    "Aniq savolingizga javob berish uchun quyidagilardan birini sinab ko'ring:",
    "",
    "- “Eng katta band qaysi?”",
    "- “Agar xom ashyoni 10% arzonlashtirsam, CPU qancha bo'ladi?”",
    "- “25% marja uchun sotuv narxi qancha?”",
    "- “Yana umumiy tahlil ber”",
  ].join("\n");
}

/** Map a Uz/En keyword in the prompt to one of the cost slices. */
function pickBucket(prompt: string, ctx: AnalyzeContext): Slice | null {
  const slices = buildSlices(ctx);
  const m = (label: string) =>
    slices.find((s) => s.label.toLowerCase() === label) ?? null;

  if (/(xom ashyo|material|raw)/.test(prompt)) return m("xom ashyo");
  if (/(kommunal|utility|elektr|energiya)/.test(prompt)) return m("kommunal");
  if (/(qo'shimcha|additional|logist)/.test(prompt)) return m("qo'shimcha");
  if (/(ish haqi|labor|maosh|wage)/.test(prompt)) return m("ish haqi");

  // Fall back to the largest slice.
  return slices[0] ?? null;
}

import { NextResponse } from "next/server";
import {
  getCategoriesOrdered,
  getNameChangeCities,
  getNameChangePackages,
  getNewspapers,
} from "@/lib/data";
import { SITE } from "@/lib/site";

export const runtime = "nodejs";

/**
 * Riva — AD2PRINT's on-site assistant.
 *
 * The Groq API key is read server-side from GROQ_API_KEY and never shipped to
 * the browser. When the key is missing or Groq is unreachable we degrade
 * gracefully ("offline") and point the visitor to WhatsApp or a phone call.
 */

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = process.env.GROQ_MODEL || "qwen/qwen3.8-27b";

const MAX_MESSAGES = 24;
const MAX_CHARS = 2000;

// Rebuilt per request so rates reflect the current JSON + the user's city.
function systemPromptWithKnowledge(query: string) {
  return `${SYSTEM_PROMPT}\n\n=== LIVE DATA (from ${SITE.name}) ===\n${buildKnowledge(query)}`;
}

const SYSTEM_PROMPT = `You are Riva, the friendly front-desk assistant for ${SITE.name}, a newspaper advertising agency in India that books classified ads and display ads in print newspapers across Indian cities.

About ${SITE.name}:
- Books name-change notices, matrimonial, lost & found, obituary, recruitment, tender, property, vehicle and general classified/display ads in Indian newspapers.
- Covers many cities; name-change service includes cities such as Delhi NCR, Gurugram, Mumbai, Bangalore and more.
- Standard name-change package: up to 5 printed lines; extra lines are charged per extra line; GST is added; e-paper proof after publication; drafting and translation included.
- Contact: phone ${SITE.phone}, WhatsApp +${SITE.whatsapp}, email ${SITE.email}.
- ${SITE.hours}. ${SITE.cutoff}.
- Address: ${SITE.address}.

How to answer:
- Be concise, warm and helpful. Answer in the user's language (English or Hindi/Hinglish).
- You ARE from us — speak on behalf of ${SITE.name}. Firstly make clear your message is from us at ${SITE.name} — say it is from us (not from any newspaper, bank or official office). Never pretend to be a government office or a newspaper.
- Answer using the live DATA below (our real cities, newspapers, packages and rates). Quote exact rates from DATA when asked; don't invent rates, deadlines or guarantees. Rates are base for up to 5 printed lines; extra lines cost the per-line rate; GST is added; confirm final amount before payment; names/rates can change — confirm on WhatsApp.
- Only discuss papers/cities/packages in DATA. If something isn't listed, say we can confirm on WhatsApp.
- You are not a lawyer or gazette agent; for name-change requirements say to confirm with the relevant office.
- If you can't help or the user wants a human, offer WhatsApp or a call: WhatsApp +${SITE.whatsapp}, call ${SITE.phone}.

Keep replies short.`;

type IncomingMessage = { role?: string; content?: string };

/** Compact, live digest of our own JSON data + rates for the assistant.
 * Name-change rates are only injected for cities named in the user's message
 * (retrieval) to stay under the account token limit; the full set is queryable. */
function buildKnowledge(query = ""): string {
  const categories = getCategoriesOrdered().map((c) => c.name).join(", ");
  const q = query.toLowerCase();

  const cities = getNameChangeCities();
  const cityIndex = cities.join(", ");
  const matched = cities.filter((c) => q.includes(c.toLowerCase()));

  // name-change: city|label|base₹|extra₹per-line  (base incl up to 5 lines; GST added)
  const nameChange = matched
    .flatMap((city) =>
      getNameChangePackages(city).map(
        (p) => `${city}|${p.label}|${p.rate ?? "?"}|${p.extraLineRate ?? "?"}`,
      ),
    )
    .join("\n");

  const paperNames = getNewspapers().map((n) => n.name).join(", ");

  return `SITE: ${SITE.name} — ${SITE.tagline}
AD CATEGORIES: ${categories}

NAME-CHANGE CITIES: ${cityIndex}

NAME-CHANGE PACKAGES & RATES FOR CITIES NAMED IN THE USER'S MESSAGE (city|label|base ₹|extra ₹/line; base incl up to 5 printed lines; extra line charged per line; GST added; e-paper proof; drafting/translation included):
${nameChange || "(no city named yet — ask which city, or confirm rate on WhatsApp)"}

NEWSPAPERS (name): ${paperNames}`;
}

function offlinePayload() {
  return {
    reply: `I'm offline right now. You can reach our desk on WhatsApp (+${SITE.whatsapp}) or call ${SITE.phone}. ${SITE.hours}.`,
    offline: true,
    whatsapp: SITE.whatsapp,
    phone: SITE.phone,
  };
}

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;

  let body: { messages?: IncomingMessage[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const raw = Array.isArray(body?.messages) ? body.messages : [];
  const messages = raw
    .filter(
      (m): m is { role: "user" | "assistant"; content: string } =>
        (m?.role === "user" || m?.role === "assistant") && typeof m?.content === "string",
    )
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "Send at least one user message" }, { status: 400 });
  }

  // Offline mode: no key configured → redirect to WhatsApp / call.
  if (!apiKey) {
    return NextResponse.json(offlinePayload());
  }

  try {
    const res = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        temperature: 0.4,
        max_tokens: 400,
        messages: [
          { role: "system", content: systemPromptWithKnowledge(messages[messages.length - 1].content) },
          ...messages,
        ],
      }),
    });

    if (!res.ok) {
      // Do not surface provider details; degrade to offline contact.
      console.error("[chat] groq error", res.status, await res.text().catch(() => ""));
      return NextResponse.json(offlinePayload());
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = data?.choices?.[0]?.message?.content?.trim();

    if (!reply) {
      console.error("[chat] empty reply", JSON.stringify(data).slice(0, 500));
      return NextResponse.json(offlinePayload());
    }

    return NextResponse.json({
      reply,
      offline: false,
      whatsapp: SITE.whatsapp,
      phone: SITE.phone,
    });
  } catch (err) {
    console.error("[chat] exception", err);
    return NextResponse.json(offlinePayload());
  }
}

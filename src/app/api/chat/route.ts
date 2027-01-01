import { NextResponse } from "next/server";
import { createRetriever, respond, withLiveIndex } from "@/server/sol/sol";
import passages from "@/server/sol/passages.json";
import { getSolFallbackReply } from "@/lib/sol-guide";
import { type SolChatMessage, type SolChatResponse } from "@/lib/chatbot";

const retrieve = withLiveIndex(createRetriever(passages));
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 30;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

export async function POST(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim() || "local";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        reply:
          "You’ve sent quite a few messages in a short window! Feel free to send your brief directly to our team via the enquiry form below.",
        handoffBrief:
          "I'd like to discuss my project with the Solutioneers team.",
        mode: "guide",
      } satisfies SolChatResponse,
      { status: 429 },
    );
  }

  let body: { messages?: unknown };
  try {
    body = (await request.json()) as { messages?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!Array.isArray(body?.messages)) {
    return NextResponse.json(
      { error: "messages must be an array" },
      { status: 400 },
    );
  }

  const sanitized: SolChatMessage[] = body.messages
    .filter(
      (m): m is SolChatMessage =>
        Boolean(m) &&
        typeof m === "object" &&
        ((m as SolChatMessage).role === "user" ||
          (m as SolChatMessage).role === "assistant") &&
        typeof (m as SolChatMessage).text === "string" &&
        (m as SolChatMessage).text.trim().length > 0,
    )
    .slice(-16)
    .map((m) => ({
      role: m.role,
      text: m.text.trim().slice(0, 500),
    }));

  if (sanitized.at(-1)?.role !== "user") {
    return NextResponse.json(
      { error: "At least one user message is required" },
      { status: 400 },
    );
  }

  const answer = await respond(sanitized, retrieve, getSolFallbackReply);
  return NextResponse.json(answer);
}

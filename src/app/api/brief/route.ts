import { Resend } from "resend";
import { connectDB } from "@/lib/db";
import { EditorError, readBody, rateLimit, hash } from "@/lib/editor-auth";
import { findTopic } from "@/lib/briefTopics";
import { draft, parseAnswers, subject, team } from "@/lib/brief";

export const maxDuration = 30;
function configured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.MONGODB_URI);
}
export function GET() {
  return Response.json(
    { delivery: configured() ? "email" : "manual" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(request: Request) {
  try {
    const body = await readBody(request);
    const topic = findTopic(body.slug);
    const answers = topic && parseAnswers(topic, body);
    if (!answers || !topic || body.consent !== true) {
      return Response.json({ error: "invalid" }, { status: 400 });
    }
    const internal = body.action === "create";
    if (!internal && body.action !== undefined && body.action !== "share")
      return Response.json({ error: "invalid" }, { status: 400 });
    const text = draft(topic, answers);
    // Only send what the visitor reviewed, even after a deployment changes the copy.
    if (body.reviewed !== text)
      return Response.json({ error: "changed" }, { status: 409 });
    if (!configured())
      return Response.json({ error: "manual" }, { status: 503 });
    await connectDB();
    await rateLimit("brief-global", 100, 3600);
    await rateLimit(
      (internal ? "draft-address:" : "brief-address:") +
        answers.email.toLowerCase(),
      4,
      3600,
    );
    const client = new Resend(process.env.RESEND_API_KEY);
    const result = await client.emails.send(
      {
        from:
          process.env.RESEND_FROM_EMAIL ||
          "Solutioneers <no-reply@solutioneers.in>",
        ...(internal
          ? { to: "solutioneers.infotech@gmail.com", replyTo: answers.email }
          : { to: team, cc: answers.email, replyTo: team }),
        subject: subject(topic),
        text,
      },
      { idempotencyKey: (internal ? "draft/" : "brief/") + hash(text) },
    );
    if (result.error || !result.data?.id)
      return Response.json({ error: "delivery" }, { status: 502 });
    return Response.json({ success: true });
  } catch (error) {
    if (error instanceof EditorError)
      return Response.json(
        { error: error.status === 429 ? "limit" : "invalid" },
        { status: error.status },
      );
    return Response.json({ error: "unconfirmed" }, { status: 503 });
  }
}

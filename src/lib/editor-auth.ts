import "server-only";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import {
  EditorialRate,
  EditorialSession,
  EditorialUser,
} from "@/lib/models/Editorial";
import type { EditorUser } from "@/lib/editor-content";

export const SESSION_COOKIE =
  process.env.NODE_ENV === "production"
    ? "__Host-editor-session"
    : "editor-session";
export const SESSION_SECONDS = 7 * 24 * 60 * 60;
export class EditorError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export const token = () => randomBytes(32).toString("hex");
export function codeDigest(challenge: string, code: string) {
  const secret = process.env.ARTICLE_AUTH_SECRET;
  if (!secret || secret.length < 32)
    throw new EditorError(
      "Article login is not configured yet. Please contact Solutioneers.",
      503,
    );
  return createHmac("sha256", secret)
    .update(`${challenge}:${code}`)
    .digest("hex");
}
export function isAdmin(email: string) {
  return (process.env.ARTICLE_ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email);
}
export async function currentUser(): Promise<EditorUser | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value || !/^[a-f0-9]{64}$/.test(value)) return null;
  await connectDB();
  const session = await EditorialSession.findOne({
    _id: hash(value),
    expiresAt: { $gt: new Date() },
  });
  if (!session) return null;
  const user = await EditorialUser.findById(session.userId);
  return user
    ? {
        id: String(user._id),
        name: user.name,
        email: user.email,
        admin: isAdmin(user.email),
      }
    : null;
}
export async function requireUser() {
  const user = await currentUser();
  if (!user) throw new EditorError("Please sign in to continue.", 401);
  return user;
}
export function assertOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const expected = process.env.ARTICLE_SITE_URL || new URL(request.url).origin;
  if (
    !origin ||
    origin !== new URL(expected).origin ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    throw new EditorError(
      "This request must come from the Solutioneers website.",
      403,
    );
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    throw new EditorError("Expected a JSON request.", 415);
}
export async function readBody(
  request: Request,
): Promise<Record<string, unknown>> {
  assertOrigin(request);
  // Stream with a hard limit, including requests without Content-Length.
  const reader = request.body?.getReader();
  if (!reader) throw new EditorError("Request body is missing.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 100000) {
      await reader.cancel();
      throw new EditorError("Article is too large.", 413);
    }
    chunks.push(value);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!body || typeof body !== "object" || Array.isArray(body))
      throw new Error();
    return body;
  } catch {
    throw new EditorError("Invalid JSON request.");
  }
}
export async function rateLimit(key: string, maximum: number, seconds: number) {
  const bucket = Math.floor(Date.now() / (seconds * 1000));
  const id = hash(`${key}:${bucket}`);
  // Atomic increment; the unique _id also makes the limiter work across instances.
  let entry;
  try {
    entry = await EditorialRate.findOneAndUpdate(
      { _id: id },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date((bucket + 2) * seconds * 1000) },
      },
      { upsert: true, new: true },
    );
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
    entry = await EditorialRate.findOneAndUpdate(
      { _id: id },
      { $inc: { count: 1 } },
      { new: true },
    );
  }
  if (!entry || entry.count > maximum)
    throw new EditorError(
      "Too many attempts. Please wait before trying again.",
      429,
    );
}
export function editorResponse(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export function editorFailure(error: unknown) {
  if (error instanceof EditorError)
    return editorResponse({ error: error.message }, error.status);
  console.error(
    "Editorial request failed",
    error instanceof Error ? error.name : "Unknown error",
    error && typeof error === "object" && "code" in error ? error.code : "",
  );
  return editorResponse(
    {
      error:
        "The article service is temporarily unavailable. Your work has not been discarded; please try again.",
    },
    503,
  );
}

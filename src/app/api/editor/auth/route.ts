import { randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { Resend } from "resend";
import { connectDB } from "@/lib/db";
import {
  EditorialChallenge,
  EditorialSession,
  EditorialUser,
} from "@/lib/models/Editorial";
import {
  codeDigest,
  currentUser,
  editorFailure,
  EditorError,
  editorResponse,
  hash,
  rateLimit,
  readBody,
  SESSION_COOKIE,
  SESSION_SECONDS,
  token,
} from "@/lib/editor-auth";

export const runtime = "nodejs";
export const maxDuration = 60;
export async function GET() {
  try {
    return editorResponse({ user: await currentUser() });
  } catch (error) {
    return editorFailure(error);
  }
}
export async function POST(request: Request) {
  try {
    const body = await readBody(request);
    await connectDB();
    if (body.action === "logout") {
      const jar = await cookies();
      const value = jar.get(SESSION_COOKIE)?.value;
      if (value) await EditorialSession.deleteOne({ _id: hash(value) });
      jar.delete(SESSION_COOKIE);
      return editorResponse({ success: true });
    }
    if (body.action === "request") {
      const email =
        typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      const name = typeof body.name === "string" ? body.name.trim() : "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
        throw new EditorError("Enter a valid email address.");
      if (name.length < 2 || name.length > 80)
        throw new EditorError("Enter your name (2–80 characters).");
      if (!process.env.RESEND_API_KEY)
        throw new EditorError(
          "Email login is not configured yet. Please contact Solutioneers.",
          503,
        );
      const challenge = token();
      const code = String(randomInt(0, 1000000)).padStart(6, "0");
      const digest = codeDigest(challenge, code);
      await rateLimit("login-global", 100, 3600);
      await rateLimit(`login-minute:${email}`, 1, 60);
      await rateLimit(`login-hour:${email}`, 5, 3600);
      await EditorialChallenge.create({
        _id: hash(challenge),
        email,
        name,
        digest,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      });
      try {
        const result = await new Resend(process.env.RESEND_API_KEY).emails.send(
          {
            from:
              process.env.RESEND_FROM_EMAIL ||
              "Solutioneers <no-reply@solutioneers.in>",
            to: email,
            subject: "Your Solutioneers sign-in code",
            text: `Your Solutioneers sign-in code is ${code}.\n\nIt expires in 10 minutes and can be used once. Never share this code. If you did not request it, you can ignore this email.`,
          },
        );
        if (result.error) throw new Error("Email rejected");
      } catch {
        await EditorialChallenge.deleteOne({ _id: hash(challenge) });
        throw new EditorError(
          "We couldn’t send a sign-in code. Please wait a minute and try again, or contact info@solutioneers.in.",
          503,
        );
      }
      return editorResponse({ challenge });
    }
    if (body.action === "verify") {
      const challenge =
        typeof body.challenge === "string" ? body.challenge : "";
      const code = typeof body.code === "string" ? body.code : "";
      if (!/^[a-f0-9]{64}$/.test(challenge) || !/^\d{6}$/.test(code))
        throw new EditorError("Enter the six-digit code from your email.");
      const digest = codeDigest(challenge, code);
      const attempt = await EditorialChallenge.findOneAndUpdate(
        {
          _id: hash(challenge),
          expiresAt: { $gt: new Date() },
          attempts: { $lt: 5 },
        },
        { $inc: { attempts: 1 } },
        { new: true },
      );
      if (!attempt)
        throw new EditorError(
          "This code has expired or has had too many attempts. Request a new code.",
        );
      // Atomic consume prevents replay and two successful concurrent exchanges.
      const verified = await EditorialChallenge.findOneAndDelete({
        _id: hash(challenge),
        digest,
        expiresAt: { $gt: new Date() },
      });
      if (!verified)
        throw new EditorError("That code is incorrect. Please try again.");
      const user = await EditorialUser.findOneAndUpdate(
        { email: verified.email },
        { $setOnInsert: { name: verified.name } },
        { upsert: true, new: true },
      );
      const value = token();
      const jar = await cookies();
      const previous = jar.get(SESSION_COOKIE)?.value;
      if (previous) await EditorialSession.deleteOne({ _id: hash(previous) });
      await EditorialSession.create({
        _id: hash(value),
        userId: user._id,
        expiresAt: new Date(Date.now() + SESSION_SECONDS * 1000),
      });
      jar.set(SESSION_COOKIE, value, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_SECONDS,
      });
      return editorResponse({ success: true });
    }
    throw new EditorError("Unknown login action.");
  } catch (error) {
    return editorFailure(error);
  }
}

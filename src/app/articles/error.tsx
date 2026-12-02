"use client";
import Link from "next/link";

export default function ArticlesError({ reset }: { reset: () => void }) {
  return (
    <main className="shell article-page">
      <h1>Articles are temporarily unavailable.</h1>
      <p>We couldn’t load this article. Please try again in a moment.</p>
      <button className="button" onClick={reset}>
        Try again
      </button>
      <p>
        <Link href="/">Return to Solutioneers</Link>
      </p>
    </main>
  );
}

"use client";

import { Key, KeyFaces, keyClass } from "@/components/site/key";

/** Error boundary: shows a friendly page instead of a crash for any render error below it. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="wrap flex flex-1 flex-col items-start justify-center gap-6 py-16">
      <h1 className="sign text-[clamp(2.25rem,6vw,4.5rem)]">This page broke.</h1>
      <p className="text-lg text-muted">That’s on my side, not yours. Loading it again often helps.</p>
      <div className="keys">
        <button type="button" onClick={reset} className={keyClass("solid")}>
          <KeyFaces label="Load it again" />
        </button>
        <Key href="/" label="Home" />
      </div>
    </main>
  );
}

"use client";

import { Button } from "@/components/ui/button";

/** Error boundary: shows a friendly page instead of a crash for any render error below it. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-mono text-sm text-accent">$ error</p>
      <h1 className="text-3xl font-semibold">Something went wrong</h1>
      <p className="text-muted">Please try again.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}

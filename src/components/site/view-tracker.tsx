"use client";

import { useEffect } from "react";

/**
 * Counts one view of a post/project. Runs only in the browser (useEffect),
 * which also means most crawlers, which don't run JavaScript, aren't counted.
 * Renders nothing. The page stays static and cacheable; counting is a
 * separate fire-and-forget request.
 */
export function ViewTracker({ kind, slug }: { kind: "post" | "project"; slug: string }) {
  useEffect(() => {
    fetch("/api/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, slug }),
      keepalive: true, // lets the request finish even if the user navigates away
    }).catch(() => {});
  }, [kind, slug]);
  return null;
}

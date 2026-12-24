"use client";

import { useEffect, useState } from "react";

/**
 * Current time, ticking every `intervalMs`. Starts as null so the server
 * render and the first client render match (no hydration mismatch).
 */
export function useNow(intervalMs = 1000): Date | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return now;
}

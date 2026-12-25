"use client";

import { useEffect, useRef } from "react";
import { createFlaps, DIGITS } from "@/lib/flaps";
import { FlapCell } from "./flap-cell";

/**
 * The current time where I live, on small flaps. The server can't know when the
 * page will be read, so it sends blank flaps and the browser fills them in.
 */
export function Clock({ city, timeZone }: { city: string; timeZone: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const flaps = createFlaps(root, DIGITS);
    const format = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" });
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const now = new Date();
      const time = format.format(now); // "09:41"
      root.setAttribute("aria-label", `${time} in ${city} right now`);
      flaps.show(time.replace(":", ""), { spins: 2, stagger: 60 });
      timer = setTimeout(tick, 60_000 - (now.getTime() % 60_000) + 30); // just after the next full minute
    };
    tick();

    return () => {
      clearTimeout(timer);
      flaps.destroy();
    };
  }, [city, timeZone]);

  return (
    <span ref={ref} role="img" aria-label={`Local time in ${city}`} className="flap-clock">
      <FlapCell char=" " />
      <FlapCell char=" " />
      <span className="flap-colon" />
      <FlapCell char=" " />
      <FlapCell char=" " />
    </span>
  );
}

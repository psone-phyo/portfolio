"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Wrapped around the buttons at the top of Home. While they are on screen, the
 * header leaves out my name and the resume button (CSS in globals.css looks for
 * `data-visible`), so nothing shows twice at once.
 */
export function HeroContact(props: React.ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: "-64px 0px 0px", // the part hidden behind the sticky header doesn't count
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} id="hero-contact" data-visible={visible ? "" : undefined} {...props} />;
}

"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Wrap this around contact links in the page. While they are on screen, the
 * header hides its own copy (CSS in globals.css looks for `data-visible`), so
 * the same links never show twice at once.
 */
export function ContactArea({
  startsVisible = false,
  ...props
}: {
  /** True for links at the top of a page: the header then starts without its copy. */
  startsVisible?: boolean;
} & React.ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(startsVisible);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: "-64px 0px 0px", // the part hidden behind the sticky header doesn't count
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} data-contact-area data-visible={visible ? "" : undefined} {...props} />;
}

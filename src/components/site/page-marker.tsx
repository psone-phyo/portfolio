"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Tells the header and footer (through CSS, see "header" in globals.css) that
 * this part of a page is showing, so they can leave out what it already shows.
 *
 * Next.js keeps the pages you just left in the document, only hidden. An
 * element merely being there therefore proves nothing: `data-showing` is
 * removed when the page is hidden (React then runs the effect's cleanup) and
 * comes back with it. The attribute is changed directly, not through state,
 * because a hidden page doesn't render right away.
 */
export function PageMarker({
  whileInView = false,
  ...props
}: {
  /** Only count while this part is on screen, not just on the page. */
  whileInView?: boolean;
} & React.ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.toggleAttribute("data-showing", true);
    const observer = whileInView
      ? new IntersectionObserver(([entry]) => el.toggleAttribute("data-showing", entry.isIntersecting), {
          rootMargin: "-64px 0px 0px", // the part hidden behind the sticky header doesn't count
        })
      : null;
    observer?.observe(el);
    return () => {
      observer?.disconnect();
      el.removeAttribute("data-showing");
    };
  }, [whileInView]);

  return <div ref={ref} data-showing="" {...props} />;
}

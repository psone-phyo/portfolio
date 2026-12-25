import { useEffect, useRef } from "react";

/**
 * The marker that slides between tabs. Put the returned ref on the element
 * around the tabs and a `.slider-mark` inside it: this hook writes the position
 * and width of the current tab to `--x` and `--w`, and CSS animates the marker.
 *
 * `current` only tells the hook when to measure again. The current tab itself is
 * found in the HTML by `aria-current` or `aria-pressed`, which screen readers
 * need anyway, so the two can never disagree.
 */
export function useSlider<T extends HTMLElement>(current: string | null, { followPointer = false } = {}) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;

    const moveTo = (tab: HTMLElement | null) => {
      // No current tab, or the tabs are hidden (a phone turned sideways can bring them back).
      if (!tab?.offsetWidth) {
        delete box.dataset.marked;
        return;
      }
      // Coming from nowhere: appear under the tab instead of flying in from the left.
      if (box.dataset.marked === undefined) box.dataset.jump = "";
      box.style.setProperty("--x", `${tab.offsetLeft}px`);
      box.style.setProperty("--y", `${tab.offsetTop}px`);
      box.style.setProperty("--w", `${tab.offsetWidth}px`);
      box.style.setProperty("--h", `${tab.offsetHeight}px`);
      void box.offsetWidth; // apply the jump before transitions are switched back on
      delete box.dataset.jump;
      box.dataset.marked = "";
    };
    const rest = () => moveTo(box.querySelector<HTMLElement>('[aria-current], [aria-pressed="true"]'));

    rest();
    // Tab widths change when the web font arrives or the window is resized.
    const observer = new ResizeObserver(rest);
    observer.observe(box);

    const follow = (e: Event) => {
      const tab = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-tab]") : null;
      if (tab) moveTo(tab);
    };
    if (followPointer) {
      box.addEventListener("pointerover", follow);
      box.addEventListener("pointerleave", rest);
      box.addEventListener("focusin", follow);
      box.addEventListener("focusout", rest);
    }
    return () => {
      observer.disconnect();
      box.removeEventListener("pointerover", follow);
      box.removeEventListener("pointerleave", rest);
      box.removeEventListener("focusin", follow);
      box.removeEventListener("focusout", rest);
    };
  }, [current, followPointer]);

  return ref;
}

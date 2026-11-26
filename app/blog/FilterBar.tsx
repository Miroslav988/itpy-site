"use client";

import { useEffect, useRef, type ReactNode } from "react";

// The phone filter bar: two <details> dropdowns that open by tapping their summary even without a
// script. This closes them on a tap outside, on Escape and once an item is picked, and keeps only
// one open in browsers that ignore the shared `name`.
export default function FilterBar({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const close = (except?: Element) =>
      bar.querySelectorAll("details[open]").forEach((details) => details !== except && details.removeAttribute("open"));
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!bar.contains(target) || target.closest("a")) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    // «toggle» does not bubble: listen while it passes the bar on the way down.
    const onToggle = (event: Event) => {
      const details = event.target as HTMLDetailsElement;
      if (details.open) close(details);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    bar.addEventListener("toggle", onToggle, true);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      bar.removeEventListener("toggle", onToggle, true);
    };
  }, []);

  return (
    <div className="blog-bar" ref={ref}>
      {children}
    </div>
  );
}

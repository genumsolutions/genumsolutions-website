"use client";

import { useEffect, useRef } from "react";
import { tabBase, tabActive, tabInactive } from "../../lib/styles";

/**
 * One consistent sub-tab strip for every admin section.
 *
 * This is deliberately NOT sticky: the console's main tab bar already owns the
 * sticky top edge, and a second `top-0` strip covered it while scrolling. The
 * strip is one horizontally scrolling row, matching the app's AdminSubTabs.
 *
 * Scroll rule (2026-12-30): scroll only when the active chip is not fully
 * visible, and only by the minimum amount. No smooth animation on first paint,
 * so the strip does not slide left/right before it settles.
 */
const EDGE_PADDING = 16;

export default function AdminSubTabs<T extends string>({
  items,
  value,
  onChange,
  label,
}: {
  items: readonly T[];
  value: T;
  onChange: (next: T) => void;
  label: string;
}) {
  const stripRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const mounted = useRef(false);

  useEffect(() => {
    const strip = stripRef.current;
    const chip = chipRefs.current[value];
    if (!strip || !chip) return;
    const first = !mounted.current;
    mounted.current = true;
    const chipRect = chip.getBoundingClientRect();
    const stripRect = strip.getBoundingClientRect();
    const chipWidth = chipRect.width;
    const left = chipRect.left - stripRect.left + strip.scrollLeft;
    const right = left + chipWidth;
    const min = strip.scrollLeft + EDGE_PADDING;
    const max = strip.scrollLeft + strip.clientWidth - EDGE_PADDING;
    let target: number | null = null;
    if (chipWidth + EDGE_PADDING * 2 >= strip.clientWidth) {
      target = Math.max(0, left - EDGE_PADDING);
    } else if (left < min) {
      target = Math.max(0, left - EDGE_PADDING);
    } else if (right > max) {
      target = Math.max(0, right + EDGE_PADDING - strip.clientWidth);
    }
    if (target === null) return;
    strip.scrollTo({ left: target, behavior: first ? "auto" : "smooth" });
  }, [value, items]);

  return (
    <div
      ref={stripRef}
      role="tablist"
      aria-label={label}
      className="mb-3 flex items-center gap-2 overflow-x-auto border-b border-line pb-2"
    >
      {items.map((item) => (
        <button
          key={item}
          ref={(node) => {
            chipRefs.current[item] = node;
          }}
          type="button"
          role="tab"
          aria-selected={item === value}
          tabIndex={item === value ? 0 : -1}
          onClick={() => onChange(item)}
          className={`${tabBase} shrink-0 text-[10px] ${item === value ? tabActive : tabInactive}`}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

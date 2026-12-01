import { tabBase, tabActive, tabInactive } from "../../lib/styles";

/**
 * One consistent sub-tab strip for every admin section.
 *
 * This is deliberately NOT sticky: the console's main tab bar already owns the
 * sticky top edge, and a second `top-0` strip covered it while scrolling. The
 * strip is one horizontally scrolling row, matching the app's AdminSubTabs.
 */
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
  return (
    <div
      role="tablist"
      aria-label={label}
      className="mb-3 flex items-center gap-2 overflow-x-auto border-b border-line pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {items.map((item) => (
        <button
          key={item}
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

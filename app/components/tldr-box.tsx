import { Sparkles } from "lucide-react";

interface TldrBoxProps {
  id?: string;
  title: string;
  badgeLabel?: string;
  items: string[];
  className?: string;
}

/**
 * High-signal bullet summary card wired directly into JSON-LD
 * SpeakableSpecification (`#tldr`) for GEO & voice/AI extraction.
 */
export function TldrBox({ id = "tldr", title, badgeLabel, items, className = "" }: TldrBoxProps) {
  if (items.length === 0) return null;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`rounded-2xl border border-emerald-500/30 bg-emerald-500/5 dark:bg-[#0d1520]/85 p-5 sm:p-6 shadow-xs ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2
          id={`${id}-heading`}
          className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-2"
        >
          <Sparkles size={14} aria-hidden="true" />
          <span>{title}</span>
        </h2>
        {badgeLabel && (
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-md border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            {badgeLabel}
          </span>
        )}
      </div>

      <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2.5 text-pretty">
            <span
              aria-hidden="true"
              className="font-mono text-emerald-500 font-bold shrink-0 mt-0.5"
            >
              ▸
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

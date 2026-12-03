import { ArrowRight, Brain, Cloud, Cpu, Layers, Mail } from "lucide-react";
import { Link } from "react-router";
import { useI18n, useLocalizedPath } from "~/i18n";
import { HighlightChip } from "../highlight-chip";

export function Hero() {
  const { dict } = useI18n();
  const localizedPath = useLocalizedPath();

  return (
    <header className="relative overflow-hidden pt-28 pb-16 container mx-auto px-4 max-w-5xl">
      {/* Background terminal ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center -z-10"
      >
        <div className="w-130 h-70 rounded-full bg-emerald-500/10 blur-[110px] dark:bg-emerald-500/15" />
      </div>

      <div className="relative mx-auto text-center">
        {/* Identity eyebrow */}
        <p className="animate-fade-in-up font-mono text-xs sm:text-sm font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
          {dict.hero.role}
        </p>

        {/* Official Handle & Domain Strip */}
        <p className="animate-fade-in-up delay-100 mt-1.5 font-mono text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
          <Link to={localizedPath("/about")} className="hover:text-primary transition-colors">
            {dict.hero.identityHandles}
          </Link>
        </p>

        {/* Entity Headline */}
        <div className="animate-fade-in-up delay-200 mt-3 max-w-4xl mx-auto">
          <h1 className="text-xl sm:text-4xl font-semibold text-slate-800 dark:text-slate-200 leading-snug text-balance">
            <span className="font-extrabold text-slate-900 dark:text-white">{dict.hero.title}</span>
            {" — "}
            {dict.hero.tagline}
          </h1>
        </div>

        {/* Bio */}
        <div className="animate-fade-in-up delay-300 mt-3 max-w-2xl mx-auto">
          <p
            id="hero-summary"
            className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed text-pretty"
          >
            {dict.hero.bio}
          </p>
        </div>

        {/* Technical highlight chips */}
        <div className="animate-fade-in-up delay-400 mt-6 flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
          <HighlightChip>
            <Brain size={12} className="text-emerald-500" aria-hidden="true" /> {dict.hero.chips[0]}
          </HighlightChip>
          <HighlightChip>
            <Cloud size={12} className="text-emerald-500" aria-hidden="true" /> {dict.hero.chips[1]}
          </HighlightChip>
          <HighlightChip>
            <Cpu size={12} className="text-emerald-500" aria-hidden="true" /> {dict.hero.chips[2]}
          </HighlightChip>
          <HighlightChip>
            <Layers size={12} className="text-emerald-500" aria-hidden="true" />{" "}
            {dict.hero.chips[3]}
          </HighlightChip>
        </div>

        {/* Commercial CTA buttons */}
        <div className="animate-fade-in-up delay-500 mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#ecosystem"
            className="inline-flex items-center gap-2 rounded-xl bg-primary text-white hover:bg-emerald-600 px-6 py-2.5 text-xs font-bold font-mono transition-all hover:scale-105 shadow-md shadow-emerald-500/20"
          >
            <span>{dict.hero.ctaEcosystem}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </a>

          <Link
            to={localizedPath("/blog")}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-[#212836] bg-white/70 dark:bg-[#111620]/70 hover:border-emerald-500/50 text-slate-800 dark:text-slate-200 px-5 py-2.5 text-xs font-semibold font-mono transition-all hover:scale-105"
          >
            <span>{dict.hero.ctaBlog}</span>
          </Link>

          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-[#212836] bg-white/50 dark:bg-[#111620]/50 hover:text-primary px-5 py-2.5 text-xs font-medium font-mono transition-all"
          >
            <Mail size={14} aria-hidden="true" />
            <span>{dict.hero.ctaContact}</span>
          </a>
        </div>
      </div>
    </header>
  );
}

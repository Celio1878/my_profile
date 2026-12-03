import { ArrowUpRight, X as CloseIcon, Menu as MenuIcon } from "lucide-react";
import type { FC } from "react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { HashLink } from "~/components/hash-link";
import { useI18n, useLocalizedPath, type SupportedLocale } from "~/i18n";
import { localizePath, stripLocalePrefix } from "~/lib/locale-routing";

export const Nav: FC = () => {
  const { dict, locale, setLocale } = useI18n();
  const localizedPath = useLocalizedPath();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  const pathname = location.pathname;
  const cleanPathname = stripLocalePrefix(pathname);
  const isHome = cleanPathname === "/";
  const isBlog = cleanPathname.startsWith("/blog");
  const isAcademy = cleanPathname.startsWith("/academy");
  const isAbout = cleanPathname === "/about";

  // rAF-throttled scrolled shadow state.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(document.documentElement.scrollTop > 8);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    queueMicrotask(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Close menus on route change.
  useEffect(() => {
    queueMicrotask(() => {
      setMenuOpen(false);
    });
  }, [pathname]);

  // Escape closes the drawer.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Mobile drawer: focus trap + body scroll lock while open.
  useEffect(() => {
    if (!menuOpen) return;
    const drawer = drawerRef.current;
    if (!drawer) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusables = Array.from(
      drawer.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
    );
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    queueMicrotask(() => first?.focus());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || focusables.length === 0) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    drawer.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      drawer.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const switchLocale = (nextLocale: SupportedLocale) => {
    setLocale(nextLocale);
    const targetPath = localizePath(pathname, nextLocale);
    if (targetPath !== pathname) {
      void navigate(`${targetPath}${location.search}${location.hash}`);
    }
  };

  const navLinkClass = (isActive: boolean) =>
    "relative px-2 py-1 transition-colors text-xs font-semibold tracking-wide " +
    (isActive
      ? "text-primary font-bold"
      : "text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-primary") +
    " after:content-[''] after:absolute after:left-2 after:right-2 after:-bottom-1 " +
    " after:h-[2px] after:rounded-full after:bg-primary " +
    " after:transition-transform after:duration-200 " +
    (isActive ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100");

  const languageToggle = (extraClass: string) => (
    <div
      role="group"
      aria-label={dict.nav.toggleLanguage}
      title={dict.nav.switchLanguage}
      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#212836] bg-slate-100/60 dark:bg-[#111620] text-xs font-mono font-bold text-slate-700 dark:text-slate-300 hover:border-emerald-500/50 transition-colors ${extraClass}`}
    >
      <button
        type="button"
        onClick={() => switchLocale("en")}
        aria-pressed={locale === "en"}
        className={`cursor-pointer transition-colors ${
          locale === "en" ? "text-emerald-500" : "text-muted-foreground hover:text-primary"
        }`}
      >
        EN
      </button>
      <span className="text-muted-foreground font-normal" aria-hidden="true">
        /
      </span>
      <button
        type="button"
        onClick={() => switchLocale("pt-BR")}
        aria-pressed={locale === "pt-BR"}
        className={`cursor-pointer transition-colors ${
          locale === "pt-BR" ? "text-emerald-500" : "text-muted-foreground hover:text-primary"
        }`}
      >
        PT
      </button>
    </div>
  );

  return (
    <nav
      aria-label={dict.nav.primary}
      className={
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 " +
        "backdrop-blur-xl border-b " +
        (scrolled
          ? "bg-white/85 dark:bg-[#090b10]/85 border-slate-200/90 dark:border-[#212836] shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
          : "bg-white/50 dark:bg-[#090b10]/50 border-transparent")
      }
    >
      <div className="container mx-auto px-4 sm:px-6 py-3 max-w-6xl">
        <div className="flex items-center justify-between">
          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center gap-6">
            <Link to={localizedPath("/")} className={navLinkClass(isHome)}>
              {dict.nav.home}
            </Link>

            <HashLink hash="ecosystem" className={navLinkClass(false)}>
              {dict.nav.ecosystem}
            </HashLink>

            <HashLink hash="capabilities" className={navLinkClass(false)}>
              {dict.nav.capabilities}
            </HashLink>

            <Link to={localizedPath("/blog")} className={navLinkClass(isBlog)}>
              {dict.nav.blog}
            </Link>

            <Link to={localizedPath("/academy")} className={navLinkClass(isAcademy)}>
              {dict.nav.academy}
            </Link>

            <Link to={localizedPath("/about")} className={navLinkClass(isAbout)}>
              {dict.nav.about}
            </Link>
          </div>

          {/* Desktop Right Controls: Binary Language Switch & CTA */}
          <div className="hidden md:flex items-center gap-3">
            {languageToggle("")}

            <HashLink
              hash="contact"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-emerald-600 transition-all hover:scale-105 shadow-sm shadow-emerald-500/20"
            >
              <span>{dict.nav.contact}</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </HashLink>
          </div>

          {/* Mobile hamburger & controls */}
          <div className="flex md:hidden items-center gap-2">
            {languageToggle("")}

            <button
              type="button"
              aria-label={menuOpen ? dict.ui.closeMenu : dict.ui.openMenu}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex items-center justify-center h-9 w-9 rounded-xl border border-slate-200 dark:border-[#212836] bg-white/80 dark:bg-[#111620] text-slate-700 dark:text-slate-300"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? (
                <CloseIcon size={18} aria-hidden="true" />
              ) : (
                <MenuIcon size={18} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu drawer */}
        {menuOpen && (
          <div
            id="mobile-nav-drawer"
            ref={drawerRef}
            className="md:hidden mt-3 p-4 rounded-2xl border border-slate-200 dark:border-[#212836] bg-white/95 dark:bg-[#0c1017]/95 backdrop-blur-xl shadow-2xl animate-fade-in-up"
          >
            <div className="flex flex-col gap-2.5 text-sm font-semibold">
              <Link
                to={localizedPath("/")}
                onClick={() => setMenuOpen(false)}
                className={`px-3 py-2 rounded-xl transition-colors ${
                  isHome
                    ? "bg-primary/10 text-primary"
                    : "text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#161e2b]"
                }`}
              >
                {dict.nav.home}
              </Link>
              <HashLink
                hash="ecosystem"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2 rounded-xl text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#161e2b] transition-colors"
              >
                {dict.nav.ecosystem}
              </HashLink>
              <HashLink
                hash="capabilities"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2 rounded-xl text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#161e2b] transition-colors"
              >
                {dict.nav.capabilities}
              </HashLink>
              <Link
                to={localizedPath("/blog")}
                onClick={() => setMenuOpen(false)}
                className={`px-3 py-2 rounded-xl transition-colors ${
                  isBlog
                    ? "bg-primary/10 text-primary"
                    : "text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#161e2b]"
                }`}
              >
                {dict.nav.blog}
              </Link>
              <Link
                to={localizedPath("/academy")}
                onClick={() => setMenuOpen(false)}
                className={`px-3 py-2 rounded-xl transition-colors ${
                  isAcademy
                    ? "bg-primary/10 text-primary"
                    : "text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#161e2b]"
                }`}
              >
                {dict.nav.academy}
              </Link>
              <Link
                to={localizedPath("/about")}
                onClick={() => setMenuOpen(false)}
                className={`px-3 py-2 rounded-xl transition-colors ${
                  isAbout
                    ? "bg-primary/10 text-primary"
                    : "text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#161e2b]"
                }`}
              >
                {dict.nav.about}
              </Link>
              <HashLink
                hash="contact"
                onClick={() => setMenuOpen(false)}
                className="mt-2 w-full py-2.5 rounded-xl text-center text-xs font-bold bg-primary text-white shadow-sm"
              >
                {dict.nav.contact}
              </HashLink>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

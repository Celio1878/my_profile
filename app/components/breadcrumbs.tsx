import { Link } from "react-router";
import { useI18n } from "~/i18n";
import { SITE_URL } from "~/lib/locale-routing";
import type { BreadcrumbItem } from "~/lib/seo";

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

function toInternalPath(url: string): string {
  if (url.startsWith(SITE_URL)) {
    const rest = url.slice(SITE_URL.length);
    return rest || "/";
  }
  return url;
}

/**
 * Accessible visible breadcrumb trail paired 1:1 with JSON-LD BreadcrumbList
 * builders in app/lib/seo.ts so Google Rich Results and rendered DOM always align.
 */
export function Breadcrumbs({ items, className = "" }: BreadcrumbsProps) {
  const { locale } = useI18n();
  const navLabel = locale === "pt-BR" ? "Trilha de navegação" : "Breadcrumb";

  if (items.length === 0) return null;

  return (
    <nav
      aria-label={navLabel}
      className={`font-mono text-xs text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`}
    >
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const path = toInternalPath(item.url);
          return (
            <li key={item.url} className="inline-flex items-center gap-2 min-w-0">
              {idx > 0 && (
                <span aria-hidden="true" className="text-slate-400 dark:text-slate-600 select-none">
                  /
                </span>
              )}
              {isLast ? (
                <span
                  aria-current="page"
                  className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[260px] sm:max-w-md"
                >
                  {item.name}
                </span>
              ) : (
                <Link
                  to={path}
                  className="hover:text-primary transition-colors underline-offset-4 hover:underline"
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

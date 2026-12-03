import type { FC, ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { useLocalizedPath } from "~/i18n";
import { stripLocalePrefix } from "~/lib/locale-routing";

interface HashLinkProps {
  /** Target element id on the home page (without '#'). */
  hash: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}

/**
 * Navigates to a home-page section without a full page reload:
 * plain anchor when already on '/' or '/pt', client-side Link otherwise.
 */
export const HashLink: FC<HashLinkProps> = ({ hash, className, children, onClick }) => {
  const { pathname } = useLocation();
  const localizedPath = useLocalizedPath();
  if (stripLocalePrefix(pathname) === "/") {
    return (
      <a href={`#${hash}`} className={className} onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <Link to={`${localizedPath("/")}#${hash}`} className={className} onClick={onClick}>
      {children}
    </Link>
  );
};

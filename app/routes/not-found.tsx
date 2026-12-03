import { data } from "react-router";
import { getLocaleFromPathname } from "~/lib/locale-routing";
import { dictionaries } from "~/lib/profile-translations";
import { ROBOTS_NOINDEX } from "~/lib/seo";
import type { Route } from "./+types/not-found";

export function loader() {
  throw data("Page not found", { status: 404 });
}

export function meta({ location }: Route.MetaArgs) {
  const locale = getLocaleFromPathname(location.pathname);
  return [
    { title: dictionaries[locale].meta.notFoundTitle },
    { name: "robots", content: ROBOTS_NOINDEX },
  ];
}

export default function NotFoundRoute() {
  return null;
}

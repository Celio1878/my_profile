import { redirect } from "react-router";
import { getLocaleFromPathname, localizePath } from "~/lib/locale-routing";
import type { Route } from "./+types/redirect-handle";

export function loader({ request }: Route.LoaderArgs) {
  const pathname = new URL(request.url).pathname;
  const locale = getLocaleFromPathname(pathname);
  return redirect(localizePath("/about", locale), 308);
}

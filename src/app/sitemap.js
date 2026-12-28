import { routes } from "@/lib/site-meta";
export default function sitemap() {
  return routes.map(({ url }) => ({ url }));
}

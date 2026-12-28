import { routes } from "@/lib/site-meta";
import { shareImage } from "@/lib/share-image";

export const alt = "Dalron J. Robertson — research, pharmacy and writing";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OpenGraphImage() {
  return shareImage(routes.find(r => r.path === "/"));
}

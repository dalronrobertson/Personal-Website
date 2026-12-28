import { routes } from "@/lib/site-meta";
import { shareImage } from "@/lib/share-image";

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return routes.map(({ card }) => ({ card }));
}
export async function GET(_, { params }) {
  const { card } = await params;
  const page = routes.find(r => r.card === card);
  return page ? shareImage(page) : new Response(null, { status: 404 });
}

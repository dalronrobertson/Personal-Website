import AlbumPage from "@/components/editorial/AlbumPage";
import { PageSchema, pageMetadata } from "@/lib/site-meta";
export const metadata = pageMetadata("/creative-studio/texas-state-fair");
export const revalidate = 3600;
export default function Page() {
  return (
    <>
      <PageSchema path="/creative-studio/texas-state-fair" />
      <AlbumPage slug="texas-state-fair" />
    </>
  );
}

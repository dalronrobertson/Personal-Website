import AlbumPage from "@/components/editorial/AlbumPage";
import { PageSchema, pageMetadata } from "@/lib/site-meta";
export const metadata = pageMetadata("/creative-studio/9-1-2023");
export const revalidate = 3600;
export default function Page() {
  return (
    <>
      <PageSchema path="/creative-studio/9-1-2023" />
      <AlbumPage slug="9-1-2023" />
    </>
  );
}

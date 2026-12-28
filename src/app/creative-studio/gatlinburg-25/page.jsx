import AlbumPage from "@/components/editorial/AlbumPage";
import { PageSchema, pageMetadata } from "@/lib/site-meta";
export const metadata = pageMetadata("/creative-studio/gatlinburg-25");
export const revalidate = 3600;
export default function Page() {
  return (
    <>
      <PageSchema path="/creative-studio/gatlinburg-25" />
      <AlbumPage slug="gatlinburg-25" />
    </>
  );
}

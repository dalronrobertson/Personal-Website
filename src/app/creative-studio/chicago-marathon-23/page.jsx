import AlbumPage from "@/components/editorial/AlbumPage";
import { PageSchema, pageMetadata } from "@/lib/site-meta";
export const metadata = pageMetadata("/creative-studio/chicago-marathon-23");
export const revalidate = 3600;
export default function Page() {
  return (
    <>
      <PageSchema path="/creative-studio/chicago-marathon-23" />
      <AlbumPage slug="chicago-marathon-23" />
    </>
  );
}

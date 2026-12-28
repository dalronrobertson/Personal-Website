import AlbumPage from "@/components/editorial/AlbumPage";
import { PageSchema, pageMetadata } from "@/lib/site-meta";
export const metadata = pageMetadata("/creative-studio/masters-graduation");
export const revalidate = 3600;
export default function Page() {
  return (
    <>
      <PageSchema path="/creative-studio/masters-graduation" />
      <AlbumPage slug="masters-graduation" />
    </>
  );
}

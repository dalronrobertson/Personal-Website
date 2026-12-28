import Image from "next/image";

import { collections } from "@/lib/collections";
import { loadAlbum } from "@/lib/album-loader";
import PhotoGallery from "@/components/PhotoGallery";

export default async function AlbumPage({ slug }) {
  const index = collections.findIndex((c) => c.slug === slug),
    collection = collections[index],
    next = collections[(index + 1) % collections.length];
  const images = await loadAlbum(collection);
  return (
    <div id="site-content" tabIndex={-1}><main className="album-page">
      <header className="album-header shell">
        <a className="album-back" href="/life#collections">
          The photo journal
        </a>
        <p className="eyebrow">
          {collection.category} / {collection.year}
        </p>
        <h1>
          {collection.name}

        </h1>
        <div className="album-description">
          <p>{collection.description}</p>
          {images.length > 0 && <span>{images.length} photographs</span>}
        </div>
        {collection.credit && (
          <a
            className="photo-credit"
            href={collection.creditHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            {collection.credit}
          </a>
        )}
      </header>
      {images.length ? (
        <PhotoGallery images={images} title={collection.name} />
      ) : (
        <div className="album-unavailable shell">
          <div>
            <Image
              src={collection.cover}
              alt={collection.name}
              fill
              sizes="90vw"
            />
          </div>
          <p>
            The full collection is temporarily unavailable. Please visit again
            soon.
          </p>
        </div>
      )}
      <p className="next-album">Next album · <a href={'/creative-studio/'+next.slug}>{next.name}</a></p>
    </main></div>
  );
}

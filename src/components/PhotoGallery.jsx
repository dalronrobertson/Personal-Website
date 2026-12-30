"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const batchSize = 18;

export default function PhotoGallery({ images, title = "Photo journal" }) {
  const [selected, setSelected] = useState(null),
    [count, setCount] = useState(batchSize),
    [failed, setFailed] = useState(false);
  const grid = useRef(null),
    firstNew = useRef(null),
    dialog = useRef(null),
    closeButton = useRef(null),
    opener = useRef(null),
    touch = useRef(null);
  const open = selected !== null;
  function loadMore() {
    firstNew.current = count;
    setCount(Math.min(count + batchSize, images.length));
  }
  useEffect(() => {
    if (firstNew.current === null) return;
    grid.current?.children[firstNew.current]?.focus();
    firstNew.current = null;
  }, [count]);

  function show(index, tile) {
    opener.current = tile;
    setSelected(index);
    setFailed(false);
  }
  function close() {
    touch.current = null;
    setSelected(null);
    setFailed(false);
  }
  function move(direction) {
    const index = selected + direction;
    if (!open || index < 0 || index >= images.length) return;
    setSelected(index);
    setFailed(false);
  }
  useEffect(() => {
    if (!open) return;
    const el = dialog.current,
      previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!el.open) el.showModal();
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      el.close();
      document.body.style.overflow = previous;
      opener.current?.focus({ preventScroll: true });
    };
  }, [open]);
  return (
    <>
      <div ref={grid} className="photo-masonry">
        {images.slice(0, count).map((image, index) => (
          <button
            key={image.preview}
            type="button"
            className={`photo-tile tile-${index % 5}`}
            onClick={(e) => show(index, e.currentTarget)}
            aria-label={`Open photo ${index + 1} of ${images.length}. ${image.alt || title}`}
          >
            <Image
              src={image.preview}
              alt={image.alt || title}
              width={image.width || 3}
              height={image.height || 4}
              style={image.width && image.height ? {
                aspectRatio: `auto ${image.width} / ${image.height}`,
              } : undefined}
              sizes="(max-width:640px) 100vw, (max-width:1254px) 44vw, 552px"
              loading="lazy"
              decoding="async"
              quality={80}
            />
          </button>
        ))}
      </div>
      {count < images.length && (
        <div className="more-photos">
          <button type="button" onClick={loadMore}>
            More photographs
          </button>
          <p role="status">
            {count} of {images.length}
          </p>
        </div>
      )}
      <dialog
        ref={dialog}
        className="photo-dialog"
        aria-label={
          open ? `${title}, photo ${selected + 1} of ${images.length}` : title
        }
        onCancel={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            move(1);
          }
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            move(-1);
          }
        }}
      >
        {open && (
          <>
            <div className="viewer-top">
              <span>{title}</span>
              <button ref={closeButton} type="button" onClick={close} aria-label="Close photo viewer">
                ×
              </button>
            </div>
            <div
              className="viewer-image"
              onTouchStart={(e) => {
                touch.current = e.touches.length === 1 ? e.touches[0] : null;
              }}
              onTouchCancel={() => { touch.current = null; }}
              onTouchEnd={(e) => {
                const start = touch.current;
                touch.current = null;
                if (!start) return;
                const end = e.changedTouches[0];
                const dx = end.clientX - start.clientX;
                const dy = end.clientY - start.clientY;
                if (Math.abs(dx) > Math.max(60, Math.abs(dy))) move(-Math.sign(dx));
              }}
            >
              {failed ? (
                <p role="status">{images[selected].alt || title} This photograph couldn’t be loaded.</p>
              ) : (
                <Image
                  key={selected}
                  src={images[selected].preview}
                  alt={images[selected].alt || title}
                  loading="eager"
                  decoding="async"
                  fill
                  sizes="95vw"
                  quality={90}
                  onError={() => setFailed(true)}
                />
              )}
            </div>
            <div className="viewer-bottom">
              <button
                type="button"
                onClick={() => move(-1)}
                disabled={selected === 0}
                aria-label="Previous photograph"
              >
                Previous
              </button>
              <span aria-live="polite">
                {String(selected + 1).padStart(2, "0")} / {images.length}
              </span>
              <button
                type="button"
                onClick={() => move(1)}
                disabled={selected === images.length - 1}
                aria-label="Next photograph"
              >
                Next
              </button>
              {images[selected].full && (
                <a
                  href={images[selected].full}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View original
                </a>
              )}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}

"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { GalleryImage } from "./galleryImages";
import styles from "./ImageGallery.module.css";

export default function ImageGallery({ images }: { images: GalleryImage[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (selected !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [selected]);

  const step = (direction: number) => setSelected((index) => index === null ? null : (index + direction + images.length) % images.length);

  return <>
    <div className={styles.grid} aria-label="Gallery images">
      {images.map((image, index) => <figure className={styles.figure} key={image.src}>
        <button type="button" className={styles.tile} onClick={(event) => {
          trigger.current = event.currentTarget;
          setSelected(index);
        }} aria-label={`View ${image.title}`}>
          <svg className={styles.outline} viewBox="0 0 400 350" preserveAspectRatio="none" aria-hidden="true">
            <path d="M8 1H392Q399 1 399 8V305Q399 312 392 312H260Q251 312 245 320L227 342Q222 349 212 349H8Q1 349 1 342V8Q1 1 8 1Z" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className={`${styles.picture} ${styles[image.kind]}`}>
            <Image src={image.src} alt="" fill sizes="(max-width: 700px) 45vw, 32vw" />
          </span>
          <span className={styles.shine} aria-hidden="true" />
        </button>
        <figcaption className={styles.caption}>{image.title}</figcaption>
      </figure>)}
    </div>
    <dialog ref={dialog} className={styles.dialog} onClose={() => {
      setSelected(null);
      trigger.current?.focus();
    }} onKeyDown={(event) => {
      if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
    }} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      {selected !== null && <div className={styles.viewer}>
        <button className={styles.close} type="button" aria-label="Close image" onClick={() => dialog.current?.close()}>×</button>
        <div className={styles.fullImage} key={images[selected].src}>
          <Image src={images[selected].src} alt={images[selected].title} fill sizes="90vw" />
        </div>
        <div className={styles.controls}>
          <button type="button" onClick={() => step(-1)} aria-label="Previous image">←</button>
          <span>{images[selected].title}</span>
          <button type="button" onClick={() => step(1)} aria-label="Next image">→</button>
        </div>
      </div>}
    </dialog>
  </>;
}

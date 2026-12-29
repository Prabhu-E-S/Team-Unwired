export type GalleryImage = { src: string; title: string; kind: "photo" | "portrait" | "graphic" };

export const galleryImages: GalleryImage[] = [
  { src: "/assets/gallery/formula-bharat.webp", title: "Formula Bharat", kind: "photo" },
  { src: "/assets/ATVC.jpeg", title: "ATVC Buggy", kind: "photo" },
  { src: "/assets/FB-26.jpeg", title: "Formula Bharat 2026", kind: "photo" },
  { src: "/assets/achievements/supra-2025.jpg", title: "SAE Supra", kind: "photo" },
  { src: "/assets/achievements/kart-2026.jpg", title: "Go Kart Design Challenge", kind: "photo" },
  { src: "/assets/achievements/baja-2012.jpg", title: "Unwind 2.0", kind: "photo" },
  // Vehicle photos from https://teamunwired.in/gallery.html
  { src: "/assets/gallery/g6.webp", title: "BAJA in the dirt", kind: "photo" },
  { src: "/assets/gallery/g7.webp", title: "Formula car on track", kind: "photo" },
  { src: "/assets/gallery/g9.webp", title: "Go kart on track", kind: "photo" },
  { src: "/assets/gallery/g10.webp", title: "Formula Student car", kind: "photo" },
  { src: "/assets/gallery/g14.webp", title: "BAJA buggy E27", kind: "photo" },
  { src: "/assets/gallery/g16.webp", title: "BAJA buggy 12", kind: "photo" },
  { src: "/assets/gallery/g20.webp", title: "Electric go kart", kind: "photo" },
];

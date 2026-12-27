import type { Metadata } from "next";
import WorkshopPage from "@/components/workshop/WorkshopPage";
import styles from "@/components/workshop/WorkshopPage.module.css";

export const metadata: Metadata = {
  title: "Gallery | Team Unwired",
};

export default function GalleryPage() {
  return (
    <WorkshopPage>
      <h1 className={styles.title}>Gallery</h1>
    </WorkshopPage>
  );
}

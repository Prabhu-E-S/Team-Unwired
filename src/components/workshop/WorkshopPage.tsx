import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import SiteNav from "@/components/site-nav/SiteNav";
import styles from "./WorkshopPage.module.css";

export default function WorkshopPage({ children }: { children: ReactNode }) {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={`${styles.wrap} flex min-h-16 items-center justify-between gap-4`}>
          <Link href="/" className={styles.home} aria-label="Back to home">
            <Image src="/assets/logo1.png" alt="Team Unwired" width={107} height={60} />
            <span className="flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                <path d="M20 12H4m6-6-6 6 6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Home
            </span>
          </Link>
          <div className={styles.headerNav}>
            <span className={styles.institute}>NIT Calicut</span>
            <SiteNav />
          </div>
        </div>
      </header>
      <div className={`${styles.wrap} ${styles.content}`}>{children}</div>
    </main>
  );
}

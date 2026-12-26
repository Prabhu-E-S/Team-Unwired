"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import styles from "./SiteNav.module.css";

const links = [
  ["Home", "home"], ["About", "about"], ["Projects", "projects"],
  ["Gallery", "/gallery"], ["Team", "/team"], ["Sponsors", "sponsors"], ["Contacts", "contacts"],
];

export default function SiteNav({ onSectionNavigate }: { onSectionNavigate?: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 700px)");
    const onViewportChange = () => {
      if (desktop.matches) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onViewportChange);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onViewportChange);
    };
  }, [open]);

  const renderLink = ([label, id]: string[]) => {
    if (id.startsWith("/")) return <Link key={id} href={id} onClick={() => setOpen(false)}>{label}</Link>;
    return <a key={id} href={`/#${id}`} onClick={(event) => {
      if (onSectionNavigate && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        onSectionNavigate(id);
      }
      setOpen(false);
    }}>{label}</a>;
  };

  return <nav ref={container} className={styles.nav} aria-label="Main navigation">
    <div className={styles.links}>{links.map(renderLink)}</div>
    <button ref={button} type="button" className={styles.toggle} aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(!open)}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
        {open ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
      </svg>
    </button>
    <div id={menuId} className={styles.menu} data-open={open} inert={!open} aria-hidden={!open}>{links.map(renderLink)}</div>
  </nav>;
}

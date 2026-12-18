/* eslint-disable @next/next/no-img-element -- Original Figma artwork is displayed at measured dimensions. */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import RaceCalendar from "@/components/race-calendar/RaceCalendar";
import Achievements from "@/components/achievements/Achievements";
import WheelGarage from "@/components/wheel-garage/WheelGarage";
import PreviousSponsors from "@/components/sponsors/PreviousSponsors";
import SponsorContact from "@/components/sponsors/SponsorContact";
import SiteFooter from "@/components/footer/SiteFooter";

const asset = (name: string) => `/assets/${name}`;
const LANDING_VIDEO_URL = "https://landingvideocdn.elanprabhu009.workers.dev/landing.mp4";
const NEXT_SECTION_SCROLL_DURATION = 1; // seconds

type Box = { x: number; y: number; w: number; h: number; opacity?: number; radius?: number; fit?: "cover" | "contain" };

function Layer({ src, box, alt = "", className = "" }: { src: string; box: Box; alt?: string; className?: string }) {
  return <img src={asset(src)} alt={alt} className={`absolute ${className}`} style={{ left: box.x, top: box.y, width: box.w, height: box.h, opacity: box.opacity, borderRadius: box.radius, objectFit: box.fit ?? "cover" }} />;
}

function LandingVideo() {
  const [failed, setFailed] = useState(false);
  const configured = !LANDING_VIDEO_URL.includes("YOUR-ACTUAL-CLOUDFLARE-PROJECT");

  return <div className="landing-video" aria-hidden="true">
    {configured && !failed && <video
      src={LANDING_VIDEO_URL}
      autoPlay muted loop playsInline preload="metadata"
      onError={() => setFailed(true)}
    />}
  </div>;
}

function Nav({ mobile = false }: { mobile?: boolean }) {
  const links = [
    ["Home", "home"], ["About", "about"], ["Projects", "projects"],
    ["Gallery", "/gallery"], ["Team", "/team"], ["Sponsors", "sponsors"], ["Contacts", "contacts"],
  ];

  const goTo = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    const y = target.getBoundingClientRect().top + window.scrollY;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo(0, y);
    } else {
      gsap.registerPlugin(ScrollToPlugin);
      gsap.to(window, { scrollTo: { y, autoKill: true }, duration: 0.9, ease: "power2.inOut", overwrite: "auto" });
    }
    window.history.replaceState(null, "", `#${id}`);
  };

  return <nav aria-label="Main navigation" className={mobile ? "mobile-nav" : "desktop-nav"}>
    {links.map(([label, id]) => {
      if (id.startsWith("/")) return <Link href={id} key={label}>{label}</Link>;
      const target = mobile ? `mobile-${id}` : id;
      return <a href={`#${target}`} key={label} onClick={(event) => goTo(event, target)}>{label}</a>;
    })}
  </nav>;
}

function DesktopPage() {
  const [viewport, setViewport] = useState({ width: 1440, height: 859 });
  useEffect(() => {
    const update = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const heroScale = Math.max(viewport.width / 1440, viewport.height / 859);

  return <div className="desktop-page">
    <div className="desktop-hero">
      <section id="home" className="hero-art" style={{ transform: `scale(${heroScale})` }} aria-label="Team Unwired" data-landing-hero>
        <Layer src="gemini-generated-image-y1-m8-pgy1-m8-pgy1-m81.png" box={{ x: -18, y: 231, w: 783, h: 193, opacity: 0.42 }} alt="TEAM" />
        <Layer src="gemini-generated-image-bogtqzbogtqzbogt1.png" box={{ x: 438, y: 378, w: 922, h: 226 }} alt="UNWIRED" />
      </section>
      <div className="hero-header">
        <img src={asset("logo1.png")} alt="Team Unwired logo" className="hero-logo" />
        <Nav />
      </div>
    </div>
    <main>
      <RaceCalendar id="gallery" />
      <Achievements id="about" />
      <WheelGarage id="projects" />
      <PreviousSponsors id="sponsors" />
      <SponsorContact id="sponsor-contact" />
    </main>
    <SiteFooter id="contacts" />
  </div>;
}

function MobilePage() {
  return <div className="mobile-page">
    <header id="mobile-home" className="mobile-hero" data-landing-hero>
      <img src={asset("logo1.png")} alt="Team Unwired logo" className="relative z-10 w-28" />
      <Nav mobile />
      <div className="absolute inset-x-0 bottom-[25%] z-10">
        <img src={asset("gemini-generated-image-y1-m8-pgy1-m8-pgy1-m81.png")} alt="TEAM" className="w-[72%] opacity-60" />
        <img src={asset("gemini-generated-image-bogtqzbogtqzbogt1.png")} alt="UNWIRED" className="ml-[18%] w-[81%]" />
      </div>
    </header>
    <main>
      <RaceCalendar id="mobile-gallery" />
      <Achievements id="mobile-about" />
      <WheelGarage id="mobile-projects" />
      <PreviousSponsors id="mobile-sponsors" />
      <SponsorContact id="mobile-sponsor-contact" />
    </main>
    <SiteFooter id="mobile-contacts" />
  </div>;
}

export default function Home() {
  useEffect(() => {
    let snapping = false;
    const onWheel = (event: WheelEvent) => {
      if (snapping) {
        event.preventDefault();
        return;
      }
      if (event.deltaY <= 0) return;
      const mobile = window.matchMedia("(max-width: 699px)").matches;
      const next = document.getElementById(mobile ? "mobile-gallery" : "gallery");
      if (!next || window.scrollY >= window.innerHeight - 8) return;
      event.preventDefault();
      snapping = true;
      const y = next.getBoundingClientRect().top + window.scrollY;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.scrollTo(0, y);
        snapping = false;
      } else {
        gsap.registerPlugin(ScrollToPlugin);
        gsap.to(window, { scrollTo: { y, autoKill: false }, duration: NEXT_SECTION_SCROLL_DURATION, ease: "power2.inOut", overwrite: "auto", onComplete: () => { snapping = false; }, onInterrupt: () => { snapping = false; } });
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);
  return <div className="landing-page"><LandingVideo /><DesktopPage /><MobilePage /></div>;
}

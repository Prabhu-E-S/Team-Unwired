/* eslint-disable @next/next/no-img-element -- Original Figma artwork is displayed at measured dimensions. */
"use client";

import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import RaceCalendar from "@/components/race-calendar/RaceCalendar";
import Achievements from "@/components/achievements/Achievements";

const asset = (name: string) => `/assets/${name}`;
const NEXT_SECTION_SCROLL_DURATION = 40; // seconds

type Box = { x: number; y: number; w: number; h: number; opacity?: number; radius?: number; fit?: "cover" | "contain" };

function Layer({ src, box, alt = "", className = "" }: { src: string; box: Box; alt?: string; className?: string }) {
  return <img src={asset(src)} alt={alt} className={`absolute ${className}`} style={{ left: box.x, top: box.y, width: box.w, height: box.h, opacity: box.opacity, borderRadius: box.radius, objectFit: box.fit ?? "cover" }} />;
}

function Nav({ mobile = false }: { mobile?: boolean }) {
  const links = [
    ["Home", "home"], ["About", "about"], ["Projects", "projects"],
    ["Gallery", "gallery"], ["Team", "team"], ["Sponsers", "sponsors"], ["Contacts", "contacts"],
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
      const target = mobile ? `mobile-${id}` : id;
      return <a href={`#${target}`} key={id} onClick={(event) => goTo(event, target)}>{label}</a>;
    })}
  </nav>;
}

const sponsorLogos: { src: string; box: Box; alt: string }[] = [
  { src: "sp3.png", box: { x: 1113.58, y: 3319.1, w: 259.42, h: 134.37 }, alt: "Dassault Systèmes" },
  { src: "sp21.png", box: { x: 1173.61, y: 3674.44, w: 156.37, h: 156.37 }, alt: "ONGC" },
  { src: "sp9.png", box: { x: 374.86, y: 3531.45, w: 366.91, h: 92.81 }, alt: "Monogram sponsor" },
  { src: "sp10.png", box: { x: 71, y: 3515.04, w: 265.77, h: 112.21 }, alt: "Scolarian Racing" },
  { src: "sp8.png", box: { x: 817.84, y: 3526.62, w: 363.31, h: 103.62 }, alt: "Alkitech" },
  { src: "sp7.png", box: { x: 288.38, y: 3297.76, w: 240.27, h: 177.04 }, alt: "Hella" },
  { src: "sp5.png", box: { x: 567.59, y: 3319.1, w: 245.99, h: 134.32 }, alt: "HPL" },
  { src: "sp4.png", box: { x: 913.86, y: 3296.79, w: 107.75, h: 178.84 }, alt: "Suvire" },
  { src: "sp1.png", box: { x: 75.9, y: 3660.72, w: 163.39, h: 185.39 }, alt: "Kennametal" },
  { src: "sp12.png", box: { x: 340.99, y: 3674.82, w: 181.75, h: 180.94 }, alt: "NIT Calicut" },
  { src: "sp11.png", box: { x: 624.32, y: 3662.86, w: 163.6, h: 199.14 }, alt: "RS" },
  { src: "sp61.png", box: { x: 842.56, y: 3659.55, w: 282.88, h: 163.44 }, alt: "GasoTech" },
  { src: "black-simba-logo120-x1341.png", box: { x: 71, y: 3259, w: 189.94, h: 212.1 }, alt: "Black Simba Energy Drink" },
];

const socialIcons = [
  { src: "you-tube.png", label: "YouTube", x: 943.73, w: 82.85 },
  { src: "facebook.png", label: "Facebook", x: 1026.58, w: 97 },
  { src: "instagram-circle.png", label: "Instagram", x: 1130.66, w: 90.94 },
  { src: "linked-in.png", label: "LinkedIn", x: 1234.73, w: 80.83 },
  { src: "x.png", label: "X", x: 1338.8, w: 50.52 },
];

function ContactDetails({ mobile = false }: { mobile?: boolean }) {
  return <>
    <div className={mobile ? "contact-block" : "contact-block desktop-contact team-contact"}>
      <h2>Team Unwired</h2>
      <p>For Enquiries Contact<br />Dr.V Sajith , Associate Professor(MED) &amp; Faculty Advisor<br />Team Unwired, NIT Calicut<br /><a href="tel:+919446361125">+91 9446361125</a>, <a href="mailto:sajith@nitc.ac.in">sajith@nitc.ac.in</a><br /><a href="mailto:teamunwired@nitc.ac.in">teamunwired@nitc.ac.in</a></p>
    </div>
    <div className={mobile ? "contact-block" : "contact-block desktop-contact info-contact"}>
      <h2>For More Information</h2>
      <p>Dr.Shijo Thomas, Associate Professor(MED)&amp; Faculty Advisor<br />Team Unwired, NIT Calicut<br /><a href="tel:+919446276409">+91 9446276409</a>, <a href="mailto:shijo@nitc.ac.in">shijo@nitc.ac.in</a></p>
    </div>
    <div className={mobile ? "contact-block" : "contact-block desktop-contact address-contact"}>
      <h2>Contact Address</h2>
      <p>Team Unwired<br />C/o Dr.V Sajith / Dr.Shijo Thomas<br />Department of Materials Science and Engineering<br />National Institute of Technology Calicut<br />Kattangal , Kerala , India</p>
    </div>
  </>;
}

function DesktopPage() {
  const [viewport, setViewport] = useState({ width: 1440, height: 859 });
  useEffect(() => {
    const update = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const pageScale = Math.min(viewport.width / 1440, 1);
  const heroScale = Math.max(viewport.width / 1440, viewport.height / 859);

  return <div className="desktop-page">
    <div className="desktop-hero">
      <section id="home" className="hero-art" style={{ transform: `scale(${heroScale})` }} aria-label="Team Unwired" data-landing-hero>
        <div className="absolute inset-0 bg-[#070707]" />
        <Layer src="grid.png" box={{ x: 0, y: -23, w: 1439, h: 899, opacity: 0.63 }} />
        <div className="absolute inset-0 bg-black/20" />
        <Layer src="fscar.png" box={{ x: -56, y: 134, w: 1160, h: 863, opacity: 0.65, radius: 119 }} className="rotate-[2.36deg]" alt="Team Unwired formula style race car" />
        <Layer src="bajacar.png" box={{ x: 917, y: -325, w: 668, h: 1187, opacity: 0.71 }} alt="Team Unwired off road race car" />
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
      <div className="relative overflow-hidden" style={{ height: 2629 * pageScale }}>
        <DesktopArchive scale={pageScale} />
      </div>
    </main>
  </div>;
}

function DesktopArchive({ scale }: { scale: number }) {
  return <div className="desktop-canvas" style={{ transform: `scale(${scale})` }}>
      <section id="team" className="absolute left-[4px] top-0 h-[464px] w-[1432px]" aria-label="Become our sponsor">
        <Layer src="image21.png" box={{ x: 0, y: 0, w: 1432, h: 464 }} alt="Team Unwired members and sponsorship invitation" />
      </section>

      <section id="projects" className="absolute inset-x-0 top-[375px] h-[633px] overflow-hidden bg-[#070707]" aria-label="Active projects in our garage">
        <h2 className="projects-heading">ACTIVE PROJECTS IN OUR GARAGE</h2>
        <div className="absolute left-[425px] top-[257px] h-[294px] w-[602px] bg-[#d9d9d9]" />
        <img src={asset("rectangle22.svg")} alt="" className="absolute left-0 top-[163px] h-[459px] w-[351px] rotate-180" />
        <img src={asset("rectangle21.svg")} alt="" className="absolute left-[1100px] top-[158px] h-[457px] w-[325px]" />
        <Layer src="image17.png" box={{ x: 478, y: 257, w: 495, h: 290 }} alt="Disha Expo 2024 project story" />
        <Layer src="image17.png" box={{ x: 0, y: 317, w: 351, h: 206 }} alt="Disha Expo 2024 story preview" />
        <Layer src="image17.png" box={{ x: 1108, y: 329, w: 310, h: 182 }} alt="Disha Expo 2024 story preview" />
        <img src={asset("ellipse13.svg")} alt="" className="absolute left-[179px] top-[370px] h-[39px] w-[39px]" />
        <img src={asset("ellipse13.svg")} alt="" className="absolute left-[1193px] top-[370px] h-[39px] w-[39px]" />
        <img src={asset("back.png")} alt="" className="absolute left-[177px] top-[374px] h-[31px] w-[41px] object-contain" />
        <img src={asset("back.png")} alt="" className="absolute left-[1191px] top-[374px] h-[31px] w-[41px] rotate-180 object-contain" />
        <p className="absolute left-[646px] top-[593px] font-['Leelawadee_UI'] text-[20px] text-[#7d9bcc]">View All Stories →</p>
      </section>

      <section id="sponsors" className="absolute inset-x-0 top-[1098px] h-[748px] overflow-hidden" aria-label="Previous sponsors">
        <h2 className="sponsors-heading">PREVIOUS SPONSERS</h2>
        <Layer src="grid.png" box={{ x: 16, y: 108, w: 1439, h: 640, opacity: 0.46 }} />
        {sponsorLogos.map((logo) => <Layer key={logo.src} src={logo.src} alt={logo.alt} box={{ ...logo.box, y: logo.box.y - 3163 }} />)}
      </section>

      <footer id="contacts" className="absolute inset-x-0 top-[1846px] h-[783px] bg-[rgba(53,49,49,0.31)] text-white">
        <ContactDetails />
        <Layer src="lg11.png" box={{ x: 1181, y: 202, w: 218, h: 252 }} alt="National Institute of Technology Calicut crest" />
        <div className="absolute left-[85px] top-[602px] h-px w-[1308px] bg-white/35" />
        <p className="absolute left-[113px] top-[683px] text-[20px]">Copyright © 2025 Team Unwired. All rights reserved.</p>
        {socialIcons.map((icon) => <img key={icon.src} src={asset(icon.src)} alt={icon.label} title={icon.label} className="absolute top-[666px] h-[57px] object-contain" style={{ left: icon.x, width: icon.w }} />)}
      </footer>
  </div>;
}

function MobilePage() {
  return <main className="mobile-page">
    <header id="mobile-home" className="mobile-hero" data-landing-hero>
      <img src={asset("grid.png")} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />
      <img src={asset("fscar.png")} alt="Team Unwired race car" className="absolute bottom-0 left-[-30%] h-[68%] w-[115%] object-cover opacity-65" />
      <img src={asset("bajacar.png")} alt="Team Unwired off road car" className="absolute right-[-29%] bottom-0 h-[90%] w-[70%] object-cover opacity-70" />
      <div className="absolute inset-0 bg-black/25" />
      <img src={asset("logo1.png")} alt="Team Unwired logo" className="relative z-10 w-28" />
      <Nav mobile />
      <div className="absolute inset-x-0 bottom-[25%] z-10">
        <img src={asset("gemini-generated-image-y1-m8-pgy1-m8-pgy1-m81.png")} alt="TEAM" className="w-[72%] opacity-60" />
        <img src={asset("gemini-generated-image-bogtqzbogtqzbogt1.png")} alt="UNWIRED" className="ml-[18%] w-[81%]" />
      </div>
    </header>
    <RaceCalendar id="mobile-gallery" />
    <Achievements id="mobile-about" />
    <section id="mobile-team" className="mobile-team" aria-label="Become our sponsor"><img src={asset("image21.png")} alt="Team Unwired members and sponsorship invitation" /></section>
    <section id="mobile-projects" className="mobile-projects" aria-label="Active projects in our garage">
      <h2>ACTIVE PROJECTS IN OUR GARAGE</h2>
      <img src={asset("image17.png")} alt="Disha Expo 2024 project story" />
      <p>View All Stories →</p>
    </section>
    <section id="mobile-sponsors" className="mobile-sponsors" aria-label="Previous sponsors">
      <h2>PREVIOUS SPONSERS</h2>
      <div>{sponsorLogos.map((logo) => <img key={logo.src} src={asset(logo.src)} alt={logo.alt} />)}</div>
    </section>
    <footer id="mobile-contacts" className="mobile-footer">
      <ContactDetails mobile />
      <img src={asset("lg11.png")} alt="National Institute of Technology Calicut crest" className="mt-8 w-24" />
      <div className="mobile-footer-end"><p>Copyright © 2025 Team Unwired. All rights reserved.</p><div>{socialIcons.map((icon) => <img key={icon.src} src={asset(icon.src)} alt={icon.label} />)}</div></div>
    </footer>
  </main>;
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
  return <><DesktopPage /><MobilePage /></>;
}

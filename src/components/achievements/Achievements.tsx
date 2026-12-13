"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import GarageIcon from "@/components/motorsport/GarageIcon";
import garage from "@/components/motorsport/Garage.module.css";
import AchievementDialog, { type Achievement } from "./AchievementDialog";
import styles from "./Achievements.module.css";

const archiveUrl = "https://teamunwired.in/projects";
const fkdc = {
  year: "2026",
  event: "FKDC · Formula Kart Design Challenge",
};

const gkdc = {
  year: "2026",
  event: "GKDC · Go Kart Design Challenge",
  photo: "/assets/achievements/kart-2026.jpg",
  alt: "Team Unwired’s kart on the starting grid at Kari Motor Speedway",
};

const milestones: readonly Achievement[] = [
  {
    ...fkdc,
    title: "AIR 2 in Cost Report",
    photo: "/assets/fkdc-2.jpeg",
    alt: "Team Unwired’s purple and black electric kart in the paddock",
    story: "Team Unwired earned All India Rank 2 in the Cost Report across the combined EV and CV categories.",
  },
  {
    ...fkdc,
    title: "AIR 10 (EV Category)",
    photo: "/assets/fkdc.jpeg",
    photoPosition: "50% 79%",
    alt: "Team Unwired’s purple electric kart and driver at FKDC",
    story: "Team Unwired placed tenth overall in the EV category at the Formula Kart Design Challenge.",
  },
  {
    ...gkdc,
    title: "AIR 15 Overall (EV Category)",
    story: "Team Unwired was nominated for Best Team (Judges’ Choice). A Team Unwired member won Best Female Participant.",
  },
  {
    ...gkdc,
    title: "P7 in Endurance",
    story: "Team Unwired finished seventh in the final endurance race at Kari Motor Speedway.",
  },
  {
    year: "2025", event: "SUPRA SAEINDIA", title: "First among Kerala teams",
    photo: "/assets/achievements/supra-2025.jpg", alt: "The team’s black Formula Student car in the pit garage",
    story: "A student-built car powered by a Royal Enfield 350 engine carried NIT Calicut to 12th overall and seventh in endurance. It was the highest-placed entry from Kerala.",
  },
  {
    year: "2023", event: "SUPRA SAE India", title: "Seventh in design",
    photo: "/assets/achievements/senna-2023.jpg", alt: "Students gathered around Senna, the team’s 2023 Formula Student car",
    story: "Senna combined a Dominar 400 engine with front pull-rod and rear push-rod suspension. The car earned seventh in design, tenth in acceleration and 27th overall.",
  },
  {
    year: "2012", event: "BAJA SAE India", title: "Third-fastest hill climb",
    photo: "/assets/achievements/baja-2012.jpg", alt: "The Unwind 2.0 buggy kicking up dust on the off-road course",
    story: "Unwind 2.0 climbed to third in the hill climb and eighth in acceleration. The team finished 16th overall in a field of 246.",
  },
];

export default function Achievements({ id }: { id: string }) {
  const rail = useRef<HTMLUListElement>(null);
  const dialogTrigger = useRef<HTMLButtonElement>(null);
  const requested = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const [opened, setOpened] = useState<number | null>(null);

  function scrollToCard(index: number) {
    const list = rail.current;
    if (!list) return;
    const next = Math.max(0, Math.min(milestones.length - 1, index));
    const card = list.children[next] as HTMLElement;
    requested.current = next;
    list.scrollTo({
      left: card.offsetLeft - (list.children[0] as HTMLElement).offsetLeft,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  function syncPosition() {
    const list = rail.current;
    if (!list || list.clientWidth === 0) return;
    const max = list.scrollWidth - list.clientWidth;
    const firstLeft = (list.children[0] as HTMLElement).offsetLeft;
    const distances = Array.from(list.children, (card) =>
      Math.abs(Math.min((card as HTMLElement).offsetLeft - firstLeft, max) - list.scrollLeft)
    );
    const closest = distances.indexOf(Math.min(...distances));
    setActive(closest);
    if (distances[closest] < 2) requested.current = null;
  }

  function step(direction: number) {
    scrollToCard((requested.current ?? active) + direction);
  }

  return (
    <section id={id} className={`${garage.theme} ${styles.section}`} aria-labelledby={`${id}-heading`}>
      <div className={styles.intro}>
        <div>
          <h2 id={`${id}-heading`}>
            <span className={styles.headingLine}>Our <span className={garage.livery} aria-hidden="true" /></span>
            achievements
          </h2>
          <p>Competition highlights from the cars and karts built at NIT Calicut.</p>
          <a className={garage.action} href={archiveUrl}>
            Explore team archive <GarageIcon name="garage" />
          </a>
        </div>
        <div className={styles.controls} role="group" aria-label="Browse achievements">
          <button className={garage.tool} type="button" aria-label="Previous achievement" title="Previous achievement"
            disabled={active === 0} onClick={() => step(-1)}>
            <GarageIcon name="spanner" reverse />
            <span className={styles.direction}>Prev</span>
          </button>
          <button className={garage.tool} type="button" aria-label="Next achievement" title="Next achievement"
            disabled={active === milestones.length - 1} onClick={() => step(1)}>
            <span className={styles.direction}>Next</span>
            <GarageIcon name="spanner" />
          </button>
          <span className={styles.count} aria-hidden="true">{String(active + 1).padStart(2, "0")} <i>/</i> {String(milestones.length).padStart(2, "0")}</span>
          <span className="sr-only" role="status">{milestones[active].year}. {milestones[active].title}.</span>
        </div>
      </div>

      <ul className={styles.rail} ref={rail} aria-label="Team competition highlights"
        onScroll={syncPosition}
        onPointerDown={() => { requested.current = null; }}
        onWheel={() => { requested.current = null; }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          const focused = (event.target as HTMLElement).closest("li");
          const list = event.currentTarget;
          const from = focused ? Array.from(list.children).indexOf(focused) : active;
          const next = Math.max(0, Math.min(milestones.length - 1, from + (event.key === "ArrowRight" ? 1 : -1)));
          list.children[next].querySelector("button")?.focus({ preventScroll: true });
          scrollToCard(next);
        }}
      >
        {milestones.map((milestone, index) => (
          <li key={`${milestone.year}-${milestone.event}-${milestone.title}`} className={styles.item}>
            <button type="button" className={styles.card} aria-haspopup="dialog"
              aria-label={`${milestone.year}: ${milestone.title}. Read achievement.`}
              onClick={(event) => {
                dialogTrigger.current = event.currentTarget;
                setOpened(index);
              }}>
              <span className={styles.plate}>
                <span className={styles.photo}>
                  <Image src={milestone.photo ?? "/assets/logo1.png"} style={{ objectPosition: milestone.photoPosition }}
                    alt={milestone.alt ?? ""} data-team-logo={!milestone.photo || undefined} fill sizes="(max-width: 900px) 88vw, 40vw" />
                  <span className={styles.year}>{milestone.year}</span>
                </span>
                <span className={styles.caption}>
                  <span className={styles.event}>{milestone.event}</span>
                  <strong>{milestone.title}</strong>
                  <span className={styles.openIcon}><GarageIcon name="helmet" /></span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {opened !== null && (
        <AchievementDialog id={id} achievement={milestones[opened]}
          onDismiss={() => {
            setOpened(null);
            dialogTrigger.current?.focus({ preventScroll: true });
          }} />
      )}
    </section>
  );
}

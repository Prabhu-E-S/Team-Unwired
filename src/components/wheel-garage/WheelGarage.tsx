"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import garage from "@/components/motorsport/Garage.module.css";
import { competitions } from "@/components/race-calendar/competitions";
import styles from "./WheelGarage.module.css";

const projects = [
  {
    code: "FB2027", name: "Formula Bharat", category: "Formula Student",
    photo: "/assets/achievements/senna-2023.jpg", caption: "Archive photo · Senna", position: "50% 66%",
    alt: "Team Unwired members around their Senna Formula Student car",
    description: "The single-seater project for Formula Bharat brings the chassis, suspension and powertrain together for a tight circuit.",
  },
  {
    code: "ATVC", name: "ATVC Buggy", category: "Off-road development",
    photo: "/assets/ATVC.jpeg", caption: "Team Unwired · ATVC Buggy", position: "50% 40%",
    alt: "A driver in a yellow helmet with Team Unwired’s off-road buggy",
    description: "The off-road project for the Aravalli Terrain Vehicle Championship puts the focus on traction, ground clearance and durability over uneven terrain.",
  },
  {
    code: "SAE SUPRA", name: "SAE Supra", category: "Formula-style development",
    photo: "/assets/achievements/supra-2025.jpg", caption: "Archive photo · SUPRA SAEINDIA", position: "50% 60%",
    alt: "Team Unwired's black and orange Formula-style car in the pit garage",
    description: "The SAE Supra project is a Formula-style car for closed-circuit competition, with an emphasis on handling, braking and endurance.",
  },
];

const angles = [-50, 0, 50];
const lastProject = projects.length - 1;
const wheelThreshold = 36;
const wheelQuietTime = 155;

export default function WheelGarage({ id }: { id: string }) {
  const [active, setActive] = useState(0);
  const current = useRef(0);
  const dial = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const tap = useRef<{ id: number; index: number; x: number; y: number } | null>(null);

  const select = useCallback((target: number) => {
    const bounded = Math.max(0, Math.min(lastProject, target));
    current.current = bounded;
    setActive(bounded);
  }, []);

  useEffect(() => {
    const surface = dial.current;
    if (!surface) return;

    let previousTime = -Infinity;
    let previousDirection = 0;
    let distance = 0;
    let stepped = false;

    function onWheel(event: WheelEvent) {
      // Leave horizontal scrolling and trackpad zoom to the browser.
      if (event.ctrlKey || !event.cancelable || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const time = performance.now();
      const direction = Math.sign(event.deltaY);
      if (time - previousTime > wheelQuietTime || direction !== previousDirection) {
        distance = 0;
        stepped = false;
      }
      previousTime = time;
      previousDirection = direction;

      const next = current.current + direction;
      // Consume the rest of the current swipe, then allow scrolling past either end.
      if (!stepped && (next < 0 || next > lastProject)) return;
      event.preventDefault();
      if (stepped) return;

      const multiplier = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
      distance += Math.abs(event.deltaY * multiplier);
      if (distance >= wheelThreshold) {
        stepped = true;
        select(next);
      }
    }

    surface.addEventListener("wheel", onWheel, { passive: false });
    return () => surface.removeEventListener("wheel", onWheel);
  }, [select]);

  return (
    <section id={id} className={`${garage.theme} ${styles.section}`} aria-labelledby={`${id}-title`}>
      <div className={styles.frame}>
        <h2 id={`${id}-title`} className={styles.heading}>
          <span className={garage.livery} aria-hidden="true" />
          Active projects in our garage
        </h2>
        <div className={styles.stage}>
          <div className={styles.readout} aria-live="polite">
            <p className={styles.readoutTitle}>{projects[active].name}</p>
            <p className={styles.counter}>Project 0{active + 1} / 0{projects.length}</p>
            <p className={styles.hint} aria-hidden="true">
              <span>Scroll the wheel to switch</span>
              <span>Swipe the wheel to switch</span>
            </p>
          </div>
          <div className={styles.indicators} aria-hidden="true">
            {projects.map((project, index) => <span key={project.code} data-current={index === active} />)}
          </div>
          <div className={styles.wheelBay}>
            <div className={styles.dial} ref={dial}>
              <div className={styles.wheelSurface} aria-hidden="true"
                onPointerDown={(event) => {
                  if (!event.isPrimary || event.button !== 0) return;
                  drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
                  event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerCancel={() => { drag.current = null; }}
                onPointerUp={(event) => {
                  const start = drag.current;
                  if (start?.id !== event.pointerId) return;
                  drag.current = null;
                  const x = event.clientX - start.x;
                  const y = event.clientY - start.y;
                  if (Math.abs(x) >= wheelThreshold && Math.abs(x) > Math.abs(y)) {
                    select(current.current + (x < 0 ? 1 : -1));
                  }
                }}>
                <div className={styles.wheel} style={{ transform: `rotate(${active * 60}deg)` }}>
                  <Image src="/assets/motorsport/garage-dial-wheel.svg" alt="" width={512} height={512}
                    unoptimized draggable={false} />
                </div>
              </div>
              <svg className={styles.arcs} viewBox="0 0 512 512" fill="none" aria-hidden="true">
                {projects.map((project, index) => (
                  <circle key={project.code} cx="256" cy="256" r="243" pathLength="360"
                    strokeDasharray="34 326" transform={`rotate(${angles[index] - 17} 256 256)`}
                    data-current={index === active} />
                ))}
              </svg>
              <div className={styles.stops} role="tablist" aria-label="Select a garage project with the wheel"
                onKeyDown={(event) => {
                  let next: number;
                  if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (active + 1) % projects.length;
                  else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (active + lastProject) % projects.length;
                  else if (event.key === "Home") next = 0;
                  else if (event.key === "End") next = lastProject;
                  else return;
                  event.preventDefault();
                  select(next);
                  event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
                }}>
                {projects.map((project, index) => (
                  <div className={styles.stopPosition} key={project.code} style={{ "--angle": `${angles[index]}deg` } as CSSProperties}>
                    <button type="button" role="tab" id={`${id}-tab-${index}`} aria-selected={active === index}
                      className={styles.stop} tabIndex={active === index ? 0 : -1}
                      aria-controls={`${id}-panel-${index}`} onClick={() => select(index)}
                      onPointerDown={(event) => {
                        if (event.pointerType === "touch" && event.isPrimary) {
                          tap.current = { id: event.pointerId, index, x: event.clientX, y: event.clientY };
                        }
                      }}
                      onPointerCancel={() => { tap.current = null; }}
                      onPointerUp={(event) => {
                        const start = tap.current;
                        if (start?.id !== event.pointerId) return;
                        tap.current = null;
                        // A tap right after a swipe may not get a synthesized click.
                        if (start.index === index && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 12) {
                          select(index);
                        }
                      }}>
                      {project.name}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {projects.map((project, index) => {
            const competition = competitions.find(({ code }) => code === project.code);
            return (
              <div role="tabpanel" tabIndex={0} key={project.code} id={`${id}-panel-${index}`}
                aria-labelledby={`${id}-tab-${index}`} className={styles.panel} hidden={active !== index}>
                <figure className={styles.media}>
                  <Image src={project.photo} alt={project.alt} fill
                    sizes="(max-width: 599px) 91vw, (max-width: 840px) 46vw, 32vw"
                    style={{ objectPosition: project.position }} />
                  <figcaption>{project.caption}</figcaption>
                </figure>
                <div className={styles.info}>
                  <p className={styles.category}>{project.category}</p>
                  <h3>{project.name}</h3>
                  <p className={styles.description}>{project.description}</p>
                  {competition && (
                    <dl className={styles.venue}>
                      <dt>Competition venue</dt>
                      <dd>{competition.venue}<span>{competition.location}</span></dd>
                    </dl>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

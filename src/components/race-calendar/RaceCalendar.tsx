"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import GarageIcon from "@/components/motorsport/GarageIcon";
import garage from "@/components/motorsport/Garage.module.css";
import { CALENDAR_YEAR, competitions, datedCompetitions, DAY_MS, formatSchedule, IST_OFFSET_MS } from "./competitions";
import TireMarks from "./TireMarks";
import styles from "./RaceCalendar.module.css";

const AUTO_SLIDE_DELAY_MS = 5000;
const slots = ["farLeft", "previous", "current", "next", "farRight"] as const;

function RaceClock() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    function tick() {
      const time = Date.now();
      setNow(time);
      timer = window.setTimeout(tick, DAY_MS - ((time + IST_OFFSET_MS) % DAY_MS));
    }
    let timer = window.setTimeout(tick, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const ongoing = now === null ? undefined : datedCompetitions.find((event) => event.start <= now && now < event.end);
  const next = now === null ? undefined : datedCompetitions.find((event) => event.start > now);
  // The schedule only gives dates. Count calendar days in India without implying a start time.
  const days = next && now !== null ? Math.ceil((next.start - now) / DAY_MS) : null;

  return (
    <aside className={styles.clock} aria-label="Competition schedule">
      <span className={styles.clockLabel}>
        {ongoing ? "Scheduled now" : next ? "Next event with dates" : `${CALENDAR_YEAR} event schedule`}
      </span>
      <div className={styles.clockFace}>
        <GarageIcon name={next && !ongoing ? "ignition" : "flag"} />
        <strong className={styles.clockEvent}>
          {ongoing?.name ?? next?.name ?? (now === null ? "Checking dates" : "No upcoming dated events")}
        </strong>
        {!ongoing && next && days !== null && (
          <span className={styles.clockDays} role="timer" aria-label={`Days until ${next.name}`}>
            <b>{days}</b> {days === 1 ? "day" : "days"}
          </span>
        )}
      </div>
    </aside>
  );
}

export default function RaceCalendar({ id }: { id: string }) {
  const [index, setIndex] = useState(0);
  const section = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [touching, setTouching] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const competition = competitions[index];
  const dialog = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const swipeTime = useRef(-Infinity);

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.intersectionRatio >= 0.35);
    }, { threshold: [0, 0.35] });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const canAdvance = inView && !hovered && !keyboardFocus && !touching && !detailsOpen && !paused && index < competitions.length - 1;
  useEffect(() => {
    if (!canAdvance) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    function schedule() {
      window.clearTimeout(timer);
      if (!motion.matches && !document.hidden) {
        timer = window.setTimeout(() => setIndex(index + 1), AUTO_SLIDE_DELAY_MS);
      }
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, [canAdvance, index]);

  function openDetails() {
    dialog.current?.showModal();
    setDetailsOpen(true);
  }

  function move(by: number) {
    setIndex((value) => Math.max(0, Math.min(competitions.length - 1, value + by)));
  }

  return (
    <section id={id} ref={section} className={`${garage.theme} ${styles.calendar}`} aria-labelledby={`${id}-title`}
      onFocus={(event) => setKeyboardFocus(event.target.matches(":focus-visible"))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false);
      }}
    >
      <TireMarks active={inView && !paused && !detailsOpen} />
      <header className={styles.header}>
        <h2 id={`${id}-title`}>
          <span aria-hidden="true" className={garage.livery} />
          {CALENDAR_YEAR} Race Calendar
        </h2>
        <RaceClock />
      </header>
      <div className={styles.carousel} role="group" aria-label="Browse competitions"
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          const forward = event.key === "ArrowRight";
          if ((event.target as HTMLElement).closest("[data-slot]")) {
            event.currentTarget.querySelector<HTMLButtonElement>(forward ? '[data-slot="next"]' : '[data-slot="previous"]')?.focus({ preventScroll: true });
          }
          move(forward ? 1 : -1);
        }}
        onTouchStart={(event) => {
          setTouching(true);
          const point = event.touches[0];
          touchStart.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
        }}
        onTouchCancel={() => { touchStart.current = null; setTouching(false); }}
        onTouchEnd={(event) => {
          setTouching(false);
          const start = touchStart.current;
          touchStart.current = null;
          if (!start) return;
          const dx = event.changedTouches[0].clientX - start.x;
          const dy = event.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            swipeTime.current = performance.now();
            move(dx < 0 ? 1 : -1);
          }
        }}
        onClickCapture={(event) => {
          if (performance.now() - swipeTime.current < 250) event.stopPropagation();
        }}
      >
        <div className={styles.stage} data-active={index}>
          {competitions.map((entry, target) => {
            const slot = slots[target - index + 2];
            const dates = formatSchedule(entry.schedule);
            const selected = target === index;
            return (
              <button type="button" key={entry.code} data-slot={slot} className={styles.card}
                onPointerEnter={(event) => { if (event.pointerType !== "touch") setHovered(true); }}
                onPointerLeave={() => setHovered(false)}
                tabIndex={selected ? 0 : -1}
                aria-label={`${selected ? "View details for" : "Select"} ${entry.name}, ${dates}, ${entry.venue}, ${entry.location}`}
                onClick={() => selected ? openDetails() : setIndex(target)}>
                <span className={styles.cardFace}>
                  <span className={styles.caption}>
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className={`${styles.captionLine} ${styles.captionDate}`}>{dates}</span>
                      <strong className={styles.captionLine}>{entry.name}</strong>
                    </span>
                    <span className={styles.plate} aria-hidden="true">{entry.code}</span>
                  </span>
                  <span className={styles.panel}>
                    <span className={styles.photo}>
                      <span className={styles.photoFrame} data-rotate={entry.vehiclePhoto.rotateCounterclockwise || undefined}>
                        <Image className={styles.car} src={entry.vehiclePhoto.src} alt="" fill
                          sizes="(max-width: 900px) 80vw, 36vw" style={{ objectPosition: entry.vehiclePhoto.position }} />
                      </span>
                    </span>
                    <span className={styles.circuit}>{entry.venue}, {entry.location}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <div className={styles.actions}>
          <div className={styles.controls}>
            <button type="button" className={garage.tool} aria-label="Previous competition" title="Previous competition"
              disabled={index === 0} onClick={() => move(-1)}>
              <GarageIcon name="spanner" reverse />
              <span className={styles.direction}>Prev</span>
            </button>
            <button type="button" className={garage.tool} aria-label="Next competition" title="Next competition"
              disabled={index === competitions.length - 1} onClick={() => move(1)}>
              <span className={styles.direction}>Next</span>
              <GarageIcon name="spanner" />
            </button>
            <button type="button" className={`${garage.tool} ${styles.playback}`} data-paused={paused}
              aria-label={paused ? "Resume automatic slides" : "Pause automatic slides"}
              title={paused ? "Resume automatic slides" : "Pause automatic slides"}
              onClick={() => setPaused((value) => !value)}>
              <GarageIcon name={paused ? "ignition" : "brake"} />
            </button>
          </div>
          <button type="button" className={`${garage.action} ${styles.discover}`} aria-haspopup="dialog" onClick={openDetails}>
            Event details <GarageIcon name="flag" />
          </button>
        </div>
        <p className="sr-only" aria-live={canAdvance ? "off" : "polite"} aria-atomic="true">
          Event {index + 1} of {competitions.length}. {competition.name}. {formatSchedule(competition.schedule)}.
        </p>
      </div>
      <dialog className={styles.detail} ref={dialog} onClose={() => setDetailsOpen(false)} aria-labelledby={`${id}-detail-title`}>
        <form method="dialog">
          <button className={garage.tool} aria-label="Close event details"><GarageIcon name="close" /></button>
        </form>
        <p className={styles.dates}>{competition.code}</p>
        <h3 id={`${id}-detail-title`}>{competition.name} {CALENDAR_YEAR}</h3>
        <dl>
          <dt>Dates</dt><dd>{formatSchedule(competition.schedule)}</dd>
          <dt>Venue</dt><dd>{competition.venue}, {competition.location}</dd>
        </dl>
      </dialog>
    </section>
  );
}

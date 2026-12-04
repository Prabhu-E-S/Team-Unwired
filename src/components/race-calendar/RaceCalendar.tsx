"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import GarageIcon from "@/components/motorsport/GarageIcon";
import garage from "@/components/motorsport/Garage.module.css";
import { races } from "./races";
import styles from "./RaceCalendar.module.css";

const startingRound = races.findIndex((race) => race.slug === "azerbaijan");
const raceStarts = races.map((race) => Date.parse(race.start));
const AUTO_SLIDE_DELAY_MS = 5000;
// Keep a card just outside either edge so it can slide into view.
const slots = ["offLeft", "farLeft", "previous", "current", "next", "farRight", "offRight"] as const;

function RaceClock() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      const time = Date.now();
      setNow(time);
      if (time < raceStarts[raceStarts.length - 1]) {
        timer = setTimeout(tick, 1000 - (time % 1000));
      }
    }
    timer = setTimeout(tick, 0);
    return () => clearTimeout(timer);
  }, []);

  const next = now === null ? -1 : raceStarts.findIndex((start) => start > now);
  const finished = now !== null && next === -1;
  const seconds = next >= 0 && now !== null ? Math.ceil((raceStarts[next] - now) / 1000) : 0;
  const digits = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60, seconds % 60];

  return (
    <aside className={styles.clock} aria-label={next >= 0 ? `Countdown to ${races[next].name}` : "Season status"}>
      <span className={styles.clockLabel}>{finished ? "2025 championship" : "Next race starts in"}</span>
      <div className={styles.clockFace}>
        <GarageIcon name={finished ? "flag" : "ignition"} />
        {finished ? <strong className={styles.finished}>Season complete</strong> : (
          <div className={styles.digits} role="timer">
            {["Days", "Hours", "Minutes", "Seconds"].map((unit, index) => (
              <span key={unit}>
                <b>{now === null ? "––" : String(digits[index]).padStart(2, "0")}</b>
                <abbr title={unit}>{["DD", "HH", "MM", "SS"][index]}</abbr>
              </span>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

export default function RaceCalendar({ id }: { id: string }) {
  const [index, setIndex] = useState(startingRound);
  const section = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [touching, setTouching] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const race = races[index];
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

  const canAdvance = inView && !hovered && !keyboardFocus && !touching && !detailsOpen && !paused && index < races.length - 1;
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
    setIndex((value) => Math.max(0, Math.min(races.length - 1, value + by)));
  }

  return (
    <section id={id} ref={section} className={`${garage.theme} ${styles.calendar}`} aria-labelledby={`${id}-title`}
      onFocus={(event) => setKeyboardFocus(event.target.matches(":focus-visible"))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false);
      }}
    >
      <header className={styles.header}>
        <h2 id={`${id}-title`}>
          <span aria-hidden="true" className={garage.livery} />
          2025 Race Calendar
        </h2>
        <RaceClock />
      </header>
      <div className={styles.carousel} role="group" aria-label="Browse races"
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
        <div className={styles.stage}>
          {slots.map((slot, position) => {
            const target = index + position - 3;
            const entry = races[target];
            if (!entry) return null;
            const selected = target === index;
            return (
              <button type="button" key={entry.slug} data-slot={slot} className={styles.card}
                inert={slot === "offLeft" || slot === "offRight"}
                onPointerEnter={(event) => { if (event.pointerType !== "touch") setHovered(true); }}
                onPointerLeave={() => setHovered(false)}
                tabIndex={selected ? 0 : -1}
                aria-label={`${selected ? "Discover" : "Select"} ${entry.name}, ${entry.dates}`}
                onClick={() => selected ? openDetails() : setIndex(target)}>
                <span className={styles.cardFace}>
                  <span className={styles.caption}>
                    <Image src={`/assets/race-flags/${entry.flag}.svg`} width={32} height={20} alt="" unoptimized />
                    <span>
                      <span className={styles.dates}>{entry.dates}</span>
                      <strong>{entry.name}</strong>
                    </span>
                    <span className={styles.round} aria-hidden="true">
                      <span>Round</span>
                      <b>{String(target + 1).padStart(2, "0")}</b>
                    </span>
                  </span>
                  <span className={styles.panel}>
                    <Image className={styles.car} src="/assets/motorsport/formula-car.svg"
                      width={600} height={286} alt="" unoptimized />
                    <span className={styles.circuit}>{entry.circuit}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <div className={styles.actions}>
          <div className={styles.controls}>
            <button type="button" className={garage.tool} aria-label="Previous race" title="Previous race"
              disabled={index === 0} onClick={() => move(-1)}>
              <GarageIcon name="spanner" reverse />
              <span className={styles.direction}>Prev</span>
            </button>
            <button type="button" className={garage.tool} aria-label="Next race" title="Next race"
              disabled={index === races.length - 1} onClick={() => move(1)}>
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
            Discover the race <GarageIcon name="flag" />
          </button>
        </div>
        <p className="sr-only" aria-live={canAdvance ? "off" : "polite"} aria-atomic="true">
          Round {index + 1} of {races.length}. {race.name}. {race.dates}.
        </p>
      </div>
      <dialog className={styles.detail} ref={dialog} onClose={() => setDetailsOpen(false)} aria-labelledby={`${id}-detail-title`}>
        <form method="dialog">
          <button className={garage.tool} aria-label="Close race details"><GarageIcon name="close" /></button>
        </form>
        <p className={styles.dates}>Round {String(index + 1).padStart(2, "0")} / {races.length}</p>
        <h3 id={`${id}-detail-title`}>{race.name}</h3>
        <p>{race.dates} 2025</p>
        <dl>
          <dt>Circuit</dt><dd>{race.circuit}</dd>
          <dt>Scheduled start</dt><dd><time dateTime={race.start}>
            {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit",
              minute: "2-digit", timeZone: "UTC", timeZoneName: "short" }).format(Date.parse(race.start))}
          </time></dd>
          <dt>Race winner</dt><dd>{race.winner}</dd>
        </dl>
        <a className={garage.action} href={`https://www.formula1.com/en/racing/2025/${race.slug}`}>
          Official race results <GarageIcon name="flag" />
        </a>
      </dialog>
    </section>
  );
}

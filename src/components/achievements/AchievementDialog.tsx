"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import GarageIcon from "@/components/motorsport/GarageIcon";
import garage from "@/components/motorsport/Garage.module.css";
import styles from "./Achievements.module.css";

type Achievement = {
  year: string;
  event: string;
  title: string;
  photo: string;
  alt: string;
  story: string;
};

export type CardCenter = { x: number; y: number };

type Props = {
  id: string;
  achievement: Achievement;
  openingOrigin: CardCenter | null;
  onDismiss: () => void;
};

const EXPAND_SECONDS = 0.32;
const LIFT_SECONDS = 0.7;
const LOWER_SECONDS = 0.32;
const DISMISS_SECONDS = 0.16;
const ENTRANCE_SCALE = 0.91;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function AchievementDialog({ id, achievement, openingOrigin, onDismiss }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const shutter = useRef<HTMLDivElement>(null);
  const roller = useRef<HTMLDivElement>(null);
  const motion = useRef<gsap.core.Animation | null>(null);
  const closing = useRef(false);

  useLayoutEffect(() => {
    const panel = dialog.current;
    const door = shutter.current;
    const axle = roller.current;
    if (!panel || !door || !axle) return;

    panel.showModal();
    if (openingOrigin && !prefersReducedMotion()) {
      const bounds = panel.getBoundingClientRect();
      const maxX = Math.min(96, bounds.left + bounds.width * (1 - ENTRANCE_SCALE) / 2);
      const maxY = Math.min(64, bounds.top + bounds.height * (1 - ENTRANCE_SCALE) / 2);

      motion.current = gsap.timeline()
        .fromTo(panel, {
          x: gsap.utils.clamp(-maxX, maxX, openingOrigin.x - bounds.left - bounds.width / 2),
          y: gsap.utils.clamp(-maxY, maxY, openingOrigin.y - bounds.top - bounds.height / 2),
          scale: ENTRANCE_SCALE,
          opacity: 0.4,
        }, {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          duration: EXPAND_SECONDS,
          ease: "power2.out",
        })
        .to(door, { yPercent: -100, duration: LIFT_SECONDS, ease: "sine.inOut" })
        .addLabel("top")
        .to(door, {
          keyframes: [
            { y: 5, duration: 0.04 },
            { y: -2, duration: 0.04 },
            { y: 2, duration: 0.04 },
            { y: 0, duration: 0.055 },
          ],
        }, "top")
        .to(axle, {
          keyframes: [
            { x: -1, y: 2, duration: 0.04 },
            { x: 1, y: -1, duration: 0.04 },
            { x: -0.5, y: 1, duration: 0.04 },
            { x: 0, y: 0, duration: 0.055 },
          ],
        }, "top");
    } else {
      gsap.set(door, { yPercent: -100 });
    }

    return () => {
      motion.current?.kill();
      gsap.set([panel, door, axle], { clearProps: "transform,opacity" });
      panel.close();
    };
  }, [openingOrigin]);

  function dismiss(animate: boolean) {
    const panel = dialog.current;
    const door = shutter.current;
    const axle = roller.current;
    if (!panel?.open || !door || !axle) return;

    const shouldAnimate = animate && !prefersReducedMotion();
    if (closing.current && shouldAnimate) return;
    motion.current?.kill();

    const finish = () => {
      panel.close();
      onDismiss();
    };

    if (!shouldAnimate) {
      finish();
      return;
    }

    closing.current = true;
    gsap.set(axle, { x: 0, y: 0 });
    const openFraction = Math.abs(Number(gsap.getProperty(door, "yPercent"))) / 100;
    const exit = gsap.timeline({ onComplete: finish });
    if (openFraction > 0) {
      exit.to(door, {
        yPercent: 0,
        y: 0,
        duration: Math.max(0.12, LOWER_SECONDS * openFraction),
        ease: "power2.inOut",
      });
    }
    motion.current = exit.to(panel, { scale: "-=0.03", opacity: 0, duration: DISMISS_SECONDS, ease: "power1.in" });
  }

  return createPortal(
    <dialog ref={dialog} className={`${garage.theme} ${styles.detail}`} aria-labelledby={`${id}-story`}
      onCancel={(event) => {
        event.preventDefault();
        dismiss(false);
      }}>
      <header className={styles.detailHeader}>
        <span className={styles.detailLabel}>
          <GarageIcon name="garage" />
          Achievement details
        </span>
        <button type="button" className={`${garage.tool} ${styles.close}`} aria-label="Close achievement"
          onClick={(event) => dismiss(event.detail > 0)}>
          <GarageIcon name="close" />
        </button>
      </header>
      <div className={styles.rollerHousing} aria-hidden="true">
        <div ref={roller} className={styles.roller} />
      </div>
      <div className={styles.bay}>
        <article className={styles.detailContent}>
          <div className={styles.detailPhoto}>
            <Image src={`/assets/achievements/${achievement.photo}`} alt={achievement.alt} fill
              sizes="(max-width: 640px) calc(100vw - 52px), 566px" loading="eager" />
          </div>
          <div className={styles.detailText}>
            <p className={styles.event}>{achievement.year} · {achievement.event}</p>
            <h3 id={`${id}-story`}>{achievement.title}</h3>
            <p>{achievement.story}</p>
          </div>
        </article>
        <div className={styles.shutterTrack} aria-hidden="true">
          <div ref={shutter} className={styles.shutter} />
        </div>
      </div>
    </dialog>,
    document.body,
  );
}

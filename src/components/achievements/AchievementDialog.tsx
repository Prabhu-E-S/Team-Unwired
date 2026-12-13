"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import GarageIcon from "@/components/motorsport/GarageIcon";
import garage from "@/components/motorsport/Garage.module.css";
import styles from "./Achievements.module.css";

export type Achievement = {
  year: string;
  event: string;
  title: string;
  photo?: string;
  photoPosition?: string;
  alt?: string;
  story: string;
};

type Props = {
  id: string;
  achievement: Achievement;
  onDismiss: () => void;
};

const SLIDE_IN_SECONDS = 0.46;
const LIFT_SECONDS = 0.7;
const LOWER_SECONDS = 0.32;
const SLIDE_OUT_SECONDS = 0.42;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function belowViewport(panel: HTMLDialogElement) {
  const restingTop = panel.getBoundingClientRect().top - Number(gsap.getProperty(panel, "y"));
  return window.innerHeight - restingTop;
}

export default function AchievementDialog({ id, achievement, onDismiss }: Props) {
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
    if (!prefersReducedMotion()) {
      motion.current = gsap.timeline()
        .fromTo(panel, { y: belowViewport(panel) }, {
          y: 0,
          duration: SLIDE_IN_SECONDS,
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
      gsap.set([panel, door, axle], { clearProps: "transform" });
      panel.close();
    };
  }, []);

  function dismiss() {
    const panel = dialog.current;
    const door = shutter.current;
    const axle = roller.current;
    if (!panel?.open || !door || !axle || closing.current) return;
    motion.current?.kill();

    const finish = () => {
      panel.close();
      onDismiss();
    };

    if (prefersReducedMotion()) {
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
    motion.current = exit.to(panel, { y: belowViewport(panel), duration: SLIDE_OUT_SECONDS, ease: "power2.in" });
  }

  return createPortal(
    <dialog ref={dialog} className={`${garage.theme} ${styles.detail}`} aria-labelledby={`${id}-story`}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}>
      <header className={styles.detailHeader}>
        <span className={styles.detailLabel}>
          <GarageIcon name="garage" />
          Achievement details
        </span>
        <button type="button" className={`${garage.tool} ${styles.close}`} aria-label="Close achievement" onClick={dismiss}>
          <GarageIcon name="close" />
        </button>
      </header>
      <div className={styles.rollerHousing} aria-hidden="true">
        <div ref={roller} className={styles.roller} />
      </div>
      <div className={styles.bay}>
        <article className={styles.detailContent}>
          <div className={styles.detailPhoto}>
            <Image src={achievement.photo ?? "/assets/logo1.png"} style={{ objectPosition: achievement.photoPosition }}
              alt={achievement.alt ?? ""} data-team-logo={!achievement.photo || undefined} fill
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

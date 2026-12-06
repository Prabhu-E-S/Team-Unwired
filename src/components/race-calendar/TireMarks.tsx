import { useEffect, useRef } from "react";
import styles from "./RaceCalendar.module.css";

export default function TireMarks({ active }: { active: boolean }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = track.current;
    const area = element?.parentElement;
    if (!element || !area) return;

    const observer = new ResizeObserver(() => {
      const width = area.clientWidth;
      const height = area.clientHeight;
      element.style.setProperty("--track-length", `${Math.hypot(width, height)}px`);
      element.style.setProperty("--track-angle", `${Math.atan2(-height, width)}rad`);
    });
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={styles.tireMarks} aria-hidden="true">
      <div className={styles.tireTrack} data-active={active} ref={track} />
    </div>
  );
}

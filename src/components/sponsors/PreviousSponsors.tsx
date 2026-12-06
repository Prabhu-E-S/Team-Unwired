import Image from "next/image";
import garage from "@/components/motorsport/Garage.module.css";
import styles from "./PreviousSponsors.module.css";

const sponsors = [
  { src: "black-simba-logo120-x1341.png", alt: "Black Simba Energy Drink", dark: true },
  { src: "sp7.png", alt: "HELLA" },
  { src: "sp5.png", alt: "HPL" },
  { src: "sp4.png", alt: "Suvire" },
  { src: "sp3.png", alt: "SOLIDWORKS" },
  { src: "sp10.png", alt: "Scolarian Racing" },
  { src: "sp9.png", alt: "Motoram", dark: true },
  { src: "sp8.png", alt: "Kalkitech" },
  { src: "sp61.png", alt: "Gasotech Consulting Services" },
  { src: "sp1.png", alt: "Kennametal" },
  { src: "sp12.png", alt: "NIT Calicut Alumni Association" },
  { src: "sp11.png", alt: "RS" },
  { src: "sp21.png", alt: "ONGC" },
];

export default function PreviousSponsors({ id }: { id: string }) {
  return (
    <section id={id} className={`${garage.theme} ${styles.section}`} aria-labelledby={`${id}-title`}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <h2 id={`${id}-title`}>
            <span className={garage.livery} aria-hidden="true" />
            Previous sponsors
          </h2>
          <Image src="/assets/motorsport/sponsor-racing-line.svg" width={352} height={36} alt="" className={styles.racingLine} />
        </header>
        <ul className={styles.board}>
          {sponsors.map(({ src, alt, dark }) => (
            <li key={src} className={styles.plate} data-dark={dark || undefined}>
              <span className={styles.logo}>
                <Image fill src={`/assets/${src}`} alt={alt} sizes="(max-width: 599px) 42vw, (max-width: 1000px) 29vw, (max-width: 1450px) 21vw, 305px" />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import Image from "next/image";
import garage from "@/components/motorsport/Garage.module.css";
import styles from "./SponsorContact.module.css";

export default function SponsorContact({ id }: { id: string }) {
  return (
    <section id={id} className={`${garage.theme} ${styles.section}`} aria-labelledby={`${id}-title`}>
      <Image src="/assets/sponsor-team.jpg" fill sizes="100vw" alt="" className={styles.photo} />
      <div className={styles.content}>
        <h2 id={`${id}-title`}>Become our Sponsor</h2>
        <p>
          Every aspiring automotive engineer starts with a first set of tools.
          Join Team Unwired on our journey into motorsport.
        </p>
        <a className={`${garage.action} ${styles.contact}`} href="mailto:teamunwired@nitc.ac.in?subject=Sponsorship%20Enquiry">
          Contact Us
        </a>
      </div>
    </section>
  );
}

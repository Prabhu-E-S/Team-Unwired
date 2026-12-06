import Image from "next/image";
import garage from "@/components/motorsport/Garage.module.css";
import styles from "./SiteFooter.module.css";

const socialLinks = [
  { name: "Facebook", icon: "facebook.png", href: "https://www.facebook.com/teamunwired/" },
  { name: "Instagram", icon: "instagram-circle.png", href: "https://www.instagram.com/teamunwired_nitcalicut/" },
  { name: "LinkedIn", icon: "linked-in.png", href: "https://www.linkedin.com/company/team-unwired/" },
  { name: "YouTube", icon: "you-tube.png", href: "https://www.youtube.com/channel/UCZ-1FWuBQePQeAdoZx1S7Pw" },
];

export default function SiteFooter({ id }: { id: string }) {
  return (
    <footer id={id} className={`${garage.theme} ${styles.footer}`}>
      <div className={styles.inner}>
        <div className={styles.details}>
          <section className={styles.group}>
            <h2>For Enquiries Contact</h2>
            <p>Sabarinath E<br /><a href="tel:+916369620981">6369620981</a></p>
            <p>Aswanth NK<br /><a href="tel:+916235927279">62359 27279</a></p>
            <p>Team Unwired, NIT Calicut</p>
          </section>
          <section className={styles.group}>
            <h2>For More Information</h2>
            <p>A. M. Sreenath<br />Assistant Professor (MED) &amp; Faculty Advisor<br />Team Unwired, NIT Calicut</p>
            <p><a href="tel:+919446245691">+91 9446245691</a><br /><a href="mailto:sreenath@nitc.ac.in">sreenath@nitc.ac.in</a></p>
          </section>
          <section className={styles.group}>
            <h2>Contact Address</h2>
            <address>
              A. M. Sreenath<br />
              Department of Mechanical Engineering<br />
              National Institute of Technology Calicut<br />
              Kattangal, Kerala, India
            </address>
          </section>
          <div className={styles.crest}>
            <Image
              src="/assets/lg11.png"
              width={374}
              height={431}
              sizes="(max-width: 800px) 112px, 150px"
              alt="National Institute of Technology Calicut crest"
            />
          </div>
        </div>
        <div className={styles.bottom}>
          <p>© Copyright 2026 Team Unwired</p>
          <nav className={styles.social} aria-label="Team Unwired social media">
            {socialLinks.map(({ name, icon, href }) => (
              <a key={name} href={href} className={garage.tool} aria-label={name}>
                <Image src={`/assets/${icon}`} width={22} height={22} alt="" />
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}

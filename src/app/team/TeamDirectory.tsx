"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import workshop from "@/components/workshop/WorkshopPage.module.css";
import { teamBatches, type TeamBatch, type TeamMember } from "./roster";
import styles from "./TeamDirectory.module.css";

type Layout = "grid" | "list";
type Entry = { member: TeamMember; batch: TeamBatch; searchableName: string };

const iconPaths = {
  search: "m16.5 16.5 4 4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  close: "m6 6 12 12M18 6 6 18",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  external: "M6 18 18 6M8 6h10v10",
};

function Icon({ name }: { name: keyof typeof iconPaths }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={iconPaths[name]} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function normalizeName(value: string) {
  return value.normalize("NFKD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const entries: readonly Entry[] = teamBatches.flatMap((batch) =>
  batch.members.map((member) => ({ member, batch, searchableName: normalizeName(member.name) })),
);

const maxCardTilt = 8;

function tiltCard({ currentTarget, pointerType, clientX, clientY }: PointerEvent<HTMLLIElement>) {
  if (pointerType !== "mouse") return;

  const { left, top, width, height } = currentTarget.getBoundingClientRect();
  const horizontal = Math.min(1, Math.max(-1, (clientX - left) / width * 2 - 1));
  const vertical = Math.min(1, Math.max(-1, (clientY - top) / height * 2 - 1));
  currentTarget.style.setProperty(
    "--card-tilt",
    `perspective(900px) rotateX(${-vertical * maxCardTilt}deg) rotateY(${horizontal * maxCardTilt}deg)`,
  );
}

function resetCardTilt({ currentTarget }: PointerEvent<HTMLLIElement>) {
  currentTarget.style.removeProperty("--card-tilt");
}

function BatchTimeline({ activeIndex, onSelect }: { activeIndex: number; onSelect: (index: number) => void }) {
  const trackStyle = {
    "--batch-count": teamBatches.length,
    "--active-batch": activeIndex,
  } as CSSProperties;

  return (
    <nav className={styles.timeline} aria-label="Batch timeline">
      <div className={styles.track} style={trackStyle}>
        <span className={styles.wheelCarrier} aria-hidden="true">
          <Image src="/assets/team/timeline-wheel.svg" className={styles.wheel} alt="" width={48} height={48} />
        </span>
        {teamBatches.map((batch, index) => (
          <button
            className={styles.batchStop}
            key={batch.id}
            type="button"
            aria-label={batch.label === batch.title ? batch.title : `${batch.label}, ${batch.title}`}
            title={batch.title}
            aria-pressed={index === activeIndex}
            onClick={() => onSelect(index)}
          >
            {batch.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

function MemberCard({ entry, layout, showBatch, eager }: {
  entry: Entry;
  layout: Layout;
  showBatch: boolean;
  eager: boolean;
}) {
  const { member, batch } = entry;
  const featured = batch.id === "faculty" && layout === "grid" && !showBatch;
  const link = member.linkedin ?? member.profile;
  const linkLabel = member.linkedin ? "LinkedIn" : "Faculty profile";
  const imageSizes = layout === "list"
    ? "90px"
    : featured
      ? "(max-width: 540px) 90vw, 255px"
      : "(max-width: 360px) 90vw, (max-width: 760px) 46vw, (max-width: 1080px) 30vw, 300px";

  return (
    <li
      className={styles.cardSlot}
      data-featured={featured || undefined}
      onPointerMove={tiltCard}
      onPointerLeave={resetCardTilt}
      onPointerCancel={resetCardTilt}
    >
      <article className={styles.card}>
        <div className={styles.photo}>
          {member.photo ? (
            <Image
              src={`/assets/team/portraits/${member.photo}`}
              alt={`Portrait of ${member.name}`}
              fill
              sizes={imageSizes}
              loading={eager ? "eager" : "lazy"}
            />
          ) : (
            <span aria-hidden="true">{member.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("")}</span>
          )}
        </div>
        <div className={styles.cardBody}>
          <div className={styles.memberInfo}>
            {showBatch && <p className={styles.memberBatch}>{batch.title}</p>}
            <h3>{member.name}</h3>
            <p className={styles.position}>{member.position}</p>
            {member.detail && <p className={styles.detail}>{member.detail}</p>}
          </div>
          {link ? (
            <a className={styles.profileLink} href={link} target="_blank" rel="noopener noreferrer"
              aria-label={member.linkedin ? `${member.name} on LinkedIn` : `${member.name}’s faculty profile`}>
              {member.linkedin && <span className={styles.linkedinMark} aria-hidden="true">in</span>}
              {linkLabel}
              <Icon name="external" />
            </a>
          ) : (
            <span className={styles.profileSpacer} aria-hidden="true" />
          )}
        </div>
      </article>
    </li>
  );
}

export default function TeamDirectory() {
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, teamBatches.findLastIndex((batch) => batch.members.length > 0)),
  );
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState("");
  const [layout, setLayout] = useState<Layout>("grid");
  const searchInput = useRef<HTMLInputElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);

  const activeBatch = teamBatches[activeIndex];
  const searchName = normalizeName(query);
  const searching = searchName.length > 0;
  const rosterPending = !searching && activeBatch.members.length === 0;
  const searchTerms = searchName.split(" ");
  const pool = searching ? entries : entries.filter(({ batch }) => batch.id === activeBatch.id);
  const positions = [...new Set(pool.map(({ member }) => member.position))].sort();
  const members = pool.filter(({ member, searchableName }) =>
    (!position || member.position === position) &&
    (!searching || searchTerms.every((term) => searchableName.includes(term))),
  );

  function selectBatch(index: number) {
    setActiveIndex(index);
    setQuery("");
    setPosition("");
  }

  function clearSearch() {
    setQuery("");
    setPosition("");
    searchInput.current?.focus();
  }

  return (
    <>
      <div className={styles.intro}>
        <h1 className={workshop.title}>Team</h1>
        <form className={styles.search} role="search" aria-label="Find a team member"
          onSubmit={(event) => {
            event.preventDefault();
            resultsHeading.current?.focus();
          }}>
          <label htmlFor="team-search">Search all batches</label>
          <div className={styles.searchField}>
            <Icon name="search" />
            <input ref={searchInput} id="team-search" type="search" value={query} placeholder="Search by name"
              autoComplete="off" onChange={(event) => {
                setQuery(event.target.value);
                setPosition("");
              }} />
            {query && (
              <button type="button" aria-label="Clear search" title="Clear search" onClick={clearSearch}>
                <Icon name="close" />
              </button>
            )}
          </div>
        </form>
      </div>

      <BatchTimeline activeIndex={activeIndex} onSelect={selectBatch} />

      <section className={styles.roster} aria-labelledby="roster-heading">
        <div className={styles.rosterBar}>
          <div>
            <h2 id="roster-heading" tabIndex={-1} ref={resultsHeading}>{searching ? "Search results" : activeBatch.title}</h2>
            <p className={styles.count} role="status">{members.length} {members.length === 1 ? "member" : "members"}</p>
          </div>
          <div className={styles.controls}>
            {positions.length > 1 && (
              <label className={styles.filter}>
                <span className="sr-only">Filter by position</span>
                <select value={position} onChange={(event) => setPosition(event.target.value)}>
                  <option value="">All positions</option>
                  {positions.map((label) => <option key={label} value={label}>{label}</option>)}
                </select>
              </label>
            )}
            {!rosterPending && (
              <div className={styles.layoutPicker} role="group" aria-label="Roster layout">
                <button type="button" aria-label="Card view" title="Card view" aria-pressed={layout === "grid"} onClick={() => setLayout("grid")}>
                  <Icon name="grid" />
                </button>
                <button type="button" aria-label="List view" title="List view" aria-pressed={layout === "list"} onClick={() => setLayout("list")}>
                  <Icon name="list" />
                </button>
              </div>
            )}
          </div>
        </div>

        {members.length ? (
          <ul className={styles.memberGrid} data-layout={layout} role="list">
            {members.map((entry, index) => (
              <MemberCard
                key={`${entry.batch.id}-${entry.member.name}`}
                entry={entry}
                layout={layout}
                showBatch={searching}
                eager={index < 4}
              />
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <p>{rosterPending ? "Roster pending." : "No team members match your search."}</p>
            {!rosterPending && <button type="button" onClick={clearSearch}>Clear filters</button>}
          </div>
        )}
      </section>
    </>
  );
}

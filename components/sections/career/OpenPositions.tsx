"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { RevealGroup, RevealBlock } from "@/components/motion/RevealBlock";
import {
  jobs,
  jobsOfTeam,
  offersFor,
  payLine,
  teams,
  type Job,
  type JobItem,
  type Team,
  type TeamId,
} from "@/lib/jobs";

/** Platz für die fixierte Kopfzeile beim Scrollen zu einer Stelle. */
const HEADER_OFFSET = 100;

/** Wählt die Rolle im Bewerbungsformular vor und scrollt dorthin. */
function applyFor(role: string) {
  const select = document.getElementById("rolle");
  if (select instanceof HTMLSelectElement) select.value = role;
  document.getElementById("bewerbung")?.scrollIntoView({ behavior: "smooth" });
}

export function OpenPositions() {
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  // Anzeigen können direkt auf eine Stelle verlinken, z. B. /karriere#closer.
  useEffect(() => {
    function openFromHash() {
      const slug = window.location.hash.slice(1);
      if (!jobs.some((job) => job.slug === slug)) return;
      setOpenSlug(slug);
      // Kurz warten, bis Seite und Aufklapp-Animation stehen, sonst landet der Scroll daneben.
      window.setTimeout(() => {
        const card = document.getElementById(slug);
        if (!card) return;
        const top = card.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
        window.scrollTo({ top, behavior: "smooth" });
      }, 450);
    }
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  return (
    <section id="stellen" className="scroll-mt-24 bg-white py-20 md:py-28">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow="Offene Stellen"
          title="Jobs für dich"
          subtitle="Bei uns arbeiten drei Teams Hand in Hand. Wähl ein Team und klick auf eine Stelle für alle Details."
        />

        <RevealGroup className="grid gap-4 md:grid-cols-3" stagger={0.1}>
          {teams.map((team) => (
            <RevealBlock key={team.id}>
              <TeamTile team={team} />
            </RevealBlock>
          ))}
        </RevealGroup>

        <div className="flex flex-col gap-16 md:gap-20">
          {teams.map((team) => (
            <TeamSection key={team.id} team={team}>
              {jobsOfTeam(team.id).map((job) => (
                <RevealBlock key={job.slug}>
                  <JobCard
                    job={job}
                    isOpen={openSlug === job.slug}
                    onToggle={() => setOpenSlug(openSlug === job.slug ? null : job.slug)}
                  />
                </RevealBlock>
              ))}
            </TeamSection>
          ))}
        </div>
      </Container>
    </section>
  );
}

function openPositionsLabel(count: number): string {
  if (count === 0) return "Initiativ bewerben";
  return count === 1 ? "1 offene Stelle" : `${count} offene Stellen`;
}

/** Kachel oben: springt zum Abschnitt des Teams. */
function TeamTile({ team }: { team: Team }) {
  const count = jobsOfTeam(team.id).length;
  return (
    <a
      href={`#team-${team.id}`}
      className="group flex h-full flex-col gap-4 rounded-2xl border border-tannengruen/10 bg-hintergrund p-6 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-akzent/50 hover:shadow-lg hover:shadow-tannengruen/5 md:p-7"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-tannengruen text-hintergrund">
        <TeamIcon id={team.id} />
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-xl font-bold text-tannengruen">{team.name}</span>
        <span className="text-[15px] leading-relaxed text-text/75">{team.tagline}</span>
      </span>
      <span className="mt-auto flex items-center gap-2 text-sm font-semibold text-tannengruen">
        <span className="rounded-full bg-akzent/15 px-3 py-1">{openPositionsLabel(count)}</span>
        <span
          aria-hidden
          className="transition-transform duration-300 ease-out group-hover:translate-y-0.5"
        >
          ↓
        </span>
      </span>
    </a>
  );
}

/** Abschnitt eines Teams mit Überschrift und seinen Stellen. */
function TeamSection({ team, children }: { team: Team; children: ReactNode }) {
  const hasJobs = jobsOfTeam(team.id).length > 0;
  return (
    <section id={`team-${team.id}`} className="flex scroll-mt-28 flex-col gap-6">
      <RevealBlock standalone className="flex items-start gap-4">
        <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tannengruen text-hintergrund">
          <TeamIcon id={team.id} />
        </span>
        <span className="flex flex-col gap-1">
          <h3 className="text-2xl font-extrabold tracking-tight text-tannengruen md:text-3xl">
            {team.name}
          </h3>
          <p className="max-w-2xl text-[15px] leading-relaxed text-text/75 md:text-base">
            {team.description}
          </p>
        </span>
      </RevealBlock>

      {hasJobs ? (
        <RevealGroup className="flex flex-col gap-4" stagger={0.08}>
          {children}
        </RevealGroup>
      ) : (
        <RevealBlock
          standalone
          className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-tannengruen/25 p-6 md:flex-row md:items-center md:justify-between md:p-7"
        >
          <p className="text-[15px] leading-relaxed text-text/80">
            Gerade ist hier keine Stelle ausgeschrieben. Du siehst dich trotzdem im Team {team.name}?
            Dann freuen wir uns auf deine Initiativbewerbung.
          </p>
          <Button variant="ghost" className="shrink-0 whitespace-nowrap" onClick={() => applyFor("")}>
            Initiativ bewerben
          </Button>
        </RevealBlock>
      )}
    </section>
  );
}

function TeamIcon({ id }: { id: TeamId }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (id === "vertrieb") {
    // Aufwärtstrend
    return (
      <svg {...common}>
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M15 7h6v6" />
      </svg>
    );
  }
  if (id === "kundenbetreuung") {
    // Headset
    return (
      <svg {...common}>
        <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
        <rect x="3" y="13" width="4" height="6" rx="1.5" />
        <rect x="17" y="13" width="4" height="6" rx="1.5" />
        <path d="M19 19c0 1.5-2 2.5-5 2.5" />
      </svg>
    );
  }
  // Klemmbrett
  return (
    <svg {...common}>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V3h6v1" />
      <path d="M9 10h6M9 14h6M9 18h3" />
    </svg>
  );
}

function JobCard({ job, isOpen, onToggle }: { job: Job; isOpen: boolean; onToggle: () => void }) {
  const panelId = `${job.slug}-details`;

  return (
    <article
      id={job.slug}
      className={`scroll-mt-28 rounded-2xl border bg-hintergrund transition-[border-color,box-shadow] duration-300 ease-out ${
        isOpen
          ? "border-akzent/50 shadow-lg shadow-tannengruen/5"
          : "border-tannengruen/10 hover:border-akzent/40"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="flex w-full items-start justify-between gap-6 p-6 text-left md:p-7"
      >
        <span className="flex flex-col gap-2">
          <span className="text-lg font-bold text-tannengruen md:text-xl">{job.title}</span>
          <span className="text-[15px] leading-relaxed text-text/80">{job.teaser}</span>
          <span className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted">
            {payLine(job)}
          </span>
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tannengruen/5 text-xl text-tannengruen"
          aria-hidden
        >
          +
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-10 border-t border-tannengruen/10 p-6 md:p-7">
              {job.intro ? <DetailedJob job={job} /> : <CompactJob job={job} />}
              {job.outro && (
                <div className="flex max-w-3xl flex-col gap-2">
                  <h4 className="text-lg font-bold text-tannengruen">{job.outro.headline}</h4>
                  <p className="text-[15px] leading-relaxed text-text/80">{job.outro.text}</p>
                </div>
              )}
              <div>
                <Button onClick={() => applyFor(job.role)}>Auf diese Stelle bewerben</Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

/** Kurze Stelle: drei Spalten nebeneinander. */
function CompactJob({ job }: { job: Job }) {
  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <JobList title="Deine Aufgaben" items={job.tasks} />
      <JobList title="Das bist du" items={job.profile} />
      <JobList title="Das bekommst du ab Tag 1" items={offersFor(job)} highlight />
    </div>
  );
}

/** Ausführliche Stelle: Einleitung, Aufgaben in voller Breite, danach Profil und Angebot. */
function DetailedJob({ job }: { job: Job }) {
  return (
    <>
      {job.intro && (
        <div className="flex max-w-3xl flex-col gap-4">
          <h4 className="text-xl font-bold leading-snug text-tannengruen md:text-2xl">
            {job.intro.headline}
          </h4>
          {job.intro.paragraphs.map((p) => (
            <p key={p} className="text-[15px] leading-relaxed text-text/80 md:text-base">
              {p}
            </p>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-4">
        <JobList title="Deine Aufgaben" items={job.tasks} columns />
        {job.tasksNote && <Note>{job.tasksNote}</Note>}
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <JobList title="Das bringst du mit" items={job.profile} />
          {job.profileNote && <Note>{job.profileNote}</Note>}
        </div>
        <JobList title="Was dich bei uns erwartet" items={offersFor(job)} highlight />
      </div>

      {job.impact && (
        <div className="flex flex-col gap-5 rounded-2xl bg-tannengruen p-6 text-hintergrund md:p-8">
          <h4 className="text-sm font-bold uppercase tracking-[0.12em] text-akzent">
            Was du mit deiner Arbeit bewirkst
          </h4>
          <div className="grid gap-6 md:grid-cols-3">
            {job.impact.items.map((item) => (
              <div key={item.title} className="flex flex-col gap-2">
                <p className="font-bold">{item.title}</p>
                <p className="text-[15px] leading-relaxed text-hintergrund/80">{item.text}</p>
              </div>
            ))}
          </div>
          {job.impact.note && (
            <p className="max-w-3xl text-[15px] leading-relaxed text-hintergrund/80">
              {job.impact.note}
            </p>
          )}
        </div>
      )}
    </>
  );
}

function Note({ children }: { children: string }) {
  return (
    <p className="max-w-3xl rounded-xl border-l-4 border-akzent bg-akzent/5 px-4 py-3 text-[15px] leading-relaxed text-text/80">
      {children}
    </p>
  );
}

function JobList({
  title,
  items,
  highlight = false,
  columns = false,
}: {
  title: string;
  items: JobItem[];
  highlight?: boolean;
  /** Lange Punkte in zwei Spalten statt untereinander. */
  columns?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4">
      <h4 className="text-sm font-bold uppercase tracking-[0.12em] text-akzent">{title}</h4>
      <ul className={columns ? "grid gap-x-10 gap-y-5 md:grid-cols-2" : "flex flex-col gap-3"}>
        {items.map((item) => {
          const key = typeof item === "string" ? item : item.title;
          return (
            <li key={key} className="flex gap-3 text-[15px] leading-relaxed text-text/85">
              <span
                className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${
                  highlight ? "bg-akzent" : "bg-tannengruen/40"
                }`}
                aria-hidden
              />
              {typeof item === "string" ? (
                <span>{item}</span>
              ) : (
                <span>
                  <strong className="font-semibold text-tannengruen">{item.title}</strong>{" "}
                  {item.text}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

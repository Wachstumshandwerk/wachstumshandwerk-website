"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { RevealGroup, RevealBlock } from "@/components/motion/RevealBlock";
import { jobs, offersFor, type Job, type JobItem } from "@/lib/jobs";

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
          subtitle="Klick auf eine Stelle für alle Details. Ist gerade nichts Passendes dabei? Wir freuen uns trotzdem über deine Initiativbewerbung."
        />

        <RevealGroup className="flex flex-col gap-4" stagger={0.08}>
          {jobs.map((job) => (
            <RevealBlock key={job.slug}>
              <JobCard
                job={job}
                isOpen={openSlug === job.slug}
                onToggle={() => setOpenSlug(openSlug === job.slug ? null : job.slug)}
              />
            </RevealBlock>
          ))}
        </RevealGroup>

        <RevealBlock standalone className="flex justify-center">
          <Button href="#bewerbung">Initiativ bewerben</Button>
        </RevealBlock>
      </Container>
    </section>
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
            Mainz · Vollzeit · 3.000 € brutto + ungedeckelte Provision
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

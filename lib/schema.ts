import { SITE_URL, SITE_NAME, company } from "@/lib/site";
import { faqs } from "@/lib/faqs";
import { jobs, offersFor, hasCommission, type Job, type JobItem } from "@/lib/jobs";

export const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

/** Tag, an dem die Stellen online gingen. Bei neuen Stellen aktualisieren. */
const DATE_POSTED = "2026-12-14";

/**
 * Setter, Telesales, Vertriebsinnendienst und Telefonverkäufer sind eine Stelle unter vier Titeln.
 * Google Jobs straft doppelt ausgezeichnete Stellen ab, deshalb geht sie nur einmal raus —
 * mit allen Titeln in der Beschreibung, damit sie unter jedem Begriff gefunden wird.
 */
const SCHEMA_JOBS: { slug: string; alsoKnownAs?: string[] }[] = [
  { slug: "setter", alsoKnownAs: ["Telesales Mitarbeiter", "Mitarbeiter im Vertriebsinnendienst", "Telefonverkäufer"] },
  { slug: "closer" },
  { slug: "kundenbetreuung" },
];

const itemText = (i: JobItem) => (typeof i === "string" ? i : `${i.title} ${i.text}`);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const list = (title: string, items: JobItem[]) =>
  `<p><strong>${esc(title)}</strong></p><ul>${items.map((i) => `<li>${esc(itemText(i))}</li>`).join("")}</ul>`;

function description(job: Job, alsoKnownAs?: string[]): string {
  return [
    `<p>${esc(job.teaser)}</p>`,
    alsoKnownAs ? `<p>Auch ausgeschrieben als: ${esc(alsoKnownAs.join(", "))} (m/w/d).</p>` : "",
    ...(job.intro?.paragraphs.map((p) => `<p>${esc(p)}</p>`) ?? []),
    list("Deine Aufgaben", job.tasks),
    list("Das bist du", job.profile),
    list("Das bekommst du", offersFor(job)),
  ].join("");
}

export const jobPostingSchemas = SCHEMA_JOBS.flatMap(({ slug, alsoKnownAs }) => {
  const job = jobs.find((j) => j.slug === slug);
  if (!job) return [];
  return [
    {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: job.title,
      description: description(job, alsoKnownAs),
      identifier: { "@type": "PropertyValue", name: SITE_NAME, value: job.slug },
      url: `${SITE_URL}/karriere#${job.slug}`,
      datePosted: DATE_POSTED,
      employmentType: "FULL_TIME",
      directApply: true,
      hiringOrganization: {
        "@type": "Organization",
        name: company.legalName,
        sameAs: SITE_URL,
        logo: `${SITE_URL}/brand/logo.png`,
      },
      jobLocation: {
        "@type": "Place",
        address: {
          "@type": "PostalAddress",
          streetAddress: company.street,
          postalCode: company.postalCode,
          addressLocality: company.city,
          addressRegion: company.region,
          addressCountry: company.country,
        },
      },
      baseSalary: {
        "@type": "MonetaryAmount",
        currency: "EUR",
        value: { "@type": "QuantitativeValue", minValue: 3000, unitText: "MONTH" },
      },
      ...(hasCommission(job) ? { incentiveCompensation: "Ungedeckelte Provision" } : {}),
    },
  ];
});

/** Listenpunkt: einfacher Satz oder Zwischenüberschrift mit Erläuterung. */
export type JobItem = string | { title: string; text: string };

export type TeamId = "vertrieb" | "kundenbetreuung" | "backoffice";

export type Team = {
  id: TeamId;
  name: string;
  /** Kurzzeile auf der Team-Kachel. */
  tagline: string;
  description: string;
};

/** Reihenfolge = Reihenfolge der Kacheln und Abschnitte auf /karriere. */
export const teams: Team[] = [
  {
    id: "vertrieb",
    name: "Vertrieb",
    tagline: "Gewinnt neue Kunden",
    description:
      "Wir bringen Handwerksbetriebe mit Wachstumshandwerk zusammen — vom ersten Anruf bis zur Zusage.",
  },
  {
    id: "kundenbetreuung",
    name: "Kundenbetreuung",
    tagline: "Betreut die Interessenten unserer Kunden",
    description:
      "Wir kümmern uns um die Anfragen und Angebote unserer Handwerksbetriebe — damit aus Interessenten Aufträge werden.",
  },
  {
    id: "backoffice",
    name: "Backoffice",
    tagline: "Hält die Abläufe am Laufen",
    description:
      "Organisation, Verwaltung und saubere Prozesse — damit Vertrieb und Kundenbetreuung sich voll auf ihre Gespräche konzentrieren können.",
  },
];

export type Job = {
  /** Anker auf /karriere, z. B. /karriere#closer — für Anzeigen-Links. */
  slug: string;
  team: TeamId;
  /** Wert, der im Bewerbungsformular als Rolle übermittelt wird. */
  role: string;
  title: string;
  teaser: string;
  /** Optionale Einleitung über den Aufgaben: Zwischenüberschrift und Absätze. */
  intro?: { headline: string; paragraphs: string[] };
  tasks: JobItem[];
  tasksNote?: string;
  profile: JobItem[];
  profileNote?: string;
  /** Rollenspezifische Punkte, die nach Gehalt und Vollzeit eingereiht werden. */
  extraOffers?: string[];
  /** Ersetzt die gemeinsamen Leistungen (Gehalt und Vollzeit bleiben immer vorn). */
  offers?: string[];
  /** Optionaler Abschnitt „Was du mit deiner Arbeit bewirkst“. */
  impact?: { items: { title: string; text: string }[]; note?: string };
  /** false = Festgehalt ohne Provision (Standard: mit ungedeckelter Provision). */
  commission?: boolean;
  /** Optionaler Schluss über dem Bewerben-Button. */
  outro?: { headline: string; text: string };
};

const NO_COLD_CALLS = "Keine Kaltakquise: Du sprichst mit Menschen, die selbst angefragt haben.";

export function hasCommission(job: Job): boolean {
  return job.commission !== false;
}

/** Kurzzeile unter dem Stellentitel. */
export function payLine(job: Job): string {
  return `Mainz · Vollzeit · Einstiegsgehalt 3.000 € brutto${
    hasCommission(job) ? " + ungedeckelte Provision" : ""
  }`;
}

/** Gehalt und Vollzeit stehen bei jeder Rolle ganz vorn. */
function baseOffers(job: Job): string[] {
  return [
    hasCommission(job)
      ? "3.000 € brutto Einstiegsgehalt im Monat — plus Provision ohne Obergrenze."
      : "3.000 € brutto Einstiegsgehalt im Monat.",
    "Eine feste Vollzeitstelle.",
  ];
}
const sharedOffers: string[] = [
  "Ein Gesprächsleitfaden, den Enver selbst entwickelt hat — und eine Einarbeitung, bis er sitzt.",
  "Ein fertig eingerichtetes CRM, in dem die Anfragen schon auf dich warten.",
  "Kostenlose Weiterbildung bei den renommiertesten Experten im DACH-Raum — zu Vertrieb, Führung und KI.",
  "Regelmäßige Gesprächsauswertungen, damit du jede Woche besser wirst.",
  "Ein moderner Arbeitsplatz in Mainz, alle Getränke inklusive.",
  "Ein Team, in dem jeder den anderen gewinnen sehen will.",
];

export function offersFor(job: Job): string[] {
  return [...baseOffers(job), ...(job.extraOffers ?? []), ...(job.offers ?? sharedOffers)];
}

/**
 * Setter, Telesales und Vertriebsinnendienst sind bei uns dieselbe Rolle.
 * Sie stehen unter drei Titeln, damit Bewerber sie unter jedem Begriff finden.
 */
const setterContent = {
  teaser:
    "Du öffnest die Türen: Du begeisterst Geschäftsführer von Handwerksbetrieben am Telefon und legst unserem Closer die Termine.",
  tasks: [
    "Du rufst kalte und warme Leads an — Geschäftsführer von Handwerksbetrieben, vor allem aus dem SHK-Bereich.",
    "Du begeisterst sie für Wachstumshandwerk und zeigst in wenigen Minuten, warum sich ein Gespräch lohnt.",
    "Du qualifizierst: Passt der Betrieb zu uns — Größe, Anfragevolumen, Bereitschaft, in Vertrieb zu investieren?",
    "Die passenden Geschäftsführer terminierst du direkt beim Closer, damit er den Abschluss machen kann.",
    "Du dokumentierst jeden Kontakt im CRM und kennst deine Zahlen: Anwahlen, Gespräche, Termine.",
  ],
  profile: [
    "Du hast nachweisbare Erfahrung als Setter, im Telesales oder im Vertriebsinnendienst — auch in der Kaltakquise.",
    "Du überzeugst in den ersten 30 Sekunden und kommst schnell auf den Punkt.",
    "Du sprichst Geschäftsführer selbstbewusst und auf Augenhöhe an.",
    "Ein Nein bringt dich nicht aus dem Takt — du wählst die nächste Nummer mit derselben Energie.",
    "Du willst, dass dein Einkommen mit deinen Terminen wächst.",
  ],
  extraOffers: [
    "Ein Closer an deiner Seite, der deine Termine zum Abschluss bringt — du konzentrierst dich auf das, was du am besten kannst.",
  ],
};

export const jobs: Job[] = [
  { slug: "setter", team: "vertrieb", role: "Setter", title: "Setter (m/w/d)", ...setterContent },
  {
    slug: "kundenbetreuung",
    team: "kundenbetreuung",
    role: "Mitarbeiter im Vertriebsinnendienst / Kundenbetreuung",
    title: "Mitarbeiter im Vertriebsinnendienst / Kundenbetreuung (m/w/d)",
    teaser: "Anfragen qualifizieren. Beratungstermine vorbereiten. Handwerksbetriebe entlasten.",
    commission: false,
    intro: {
      headline: "Deine Arbeit hält Handwerksbetrieben den Rücken frei.",
      paragraphs: [
        "Geschäftsführer, Außendienst und Monteure sind im Tagesgeschäft stark eingebunden. Für ausführliche Erstgespräche, sorgfältige Terminvorbereitung und regelmäßiges Nachfassen fehlt häufig die Zeit. Genau hier kommen wir ins Spiel.",
        "Bei Wachstumshandwerk übernehmen wir diese Aufgaben für Handwerksbetriebe. Wir betreuen ihre Interessenten, verstehen deren Bedarf und sorgen dafür, dass Beratungsgespräche gut vorbereitet stattfinden. Nach dem Angebot bleiben wir dran, klären offene Fragen und begleiten die Kunden bis zu ihrer Entscheidung.",
        "Dafür suchen wir jemanden, der gerne telefoniert, aufmerksam zuhört und sich zuverlässig kümmert.",
      ],
    },
    tasks: [
      {
        title: "Du qualifizierst eingehende Anfragen.",
        text: "Du sprichst mit Menschen, die sich beispielsweise für eine Wärmepumpe, Photovoltaik- oder Klimaanlage interessieren. Du klärst ihr Vorhaben, ihre Wünsche, die Voraussetzungen, den gewünschten Zeitpunkt und den finanziellen Rahmen. So findest du heraus, ob und wann ein Beratungstermin sinnvoll ist.",
      },
      {
        title: "Du bereitest Beratungstermine sorgfältig vor.",
        text: "Mithilfe unserer Checklisten erfasst du wichtige technische und persönliche Vorinformationen. Du unterstützt Interessenten dabei, Fotos und Unterlagen über unsere digitale Bestandsaufnahme bereitzustellen. Anschließend koordinierst du den Termin und stellst dem zuständigen Berater ein verständliches Briefing bereit.",
      },
      {
        title: "Du begleitest Interessenten nach dem Angebot.",
        text: "Du meldest dich regelmäßig und nach vereinbarten Rückrufzeitpunkten. Dabei erkundigst du dich nach dem Entscheidungsstand, verstehst offene Fragen und findest heraus, welche Unterstützung noch benötigt wird. Du bleibst freundlich und verbindlich dran.",
      },
      {
        title: "Du koordinierst Rückfragen und nächste Schritte.",
        text: "Technische Fragen stimmst du mit dem zuständigen Handwerksbetrieb ab und behältst ihre Klärung im Blick. Wenn weiterer Beratungsbedarf besteht, organisierst du einen Folgetermin.",
      },
      {
        title: "Du sorgst für klare Informationen und zuverlässige Übergaben.",
        text: "Du dokumentierst Gesprächsergebnisse, Vereinbarungen und nächste Schritte in unseren digitalen Systemen. So weiß das beteiligte Team, was besprochen wurde und was als Nächstes ansteht.",
      },
    ],
    tasksNote:
      "Dein Schwerpunkt ist die vertriebsunterstützende Kundenbetreuung. Die fachliche Beratung und der Verkaufsabschluss liegen beim jeweiligen Handwerksbetrieb.",
    profile: [
      {
        title: "Erfahrung im Kundenkontakt:",
        text: "Du hast bereits im Kundenservice oder in der Kundenbetreuung gearbeitet und weißt, wie man mit Kunden umgeht. Vertriebserfahrung ist kein Muss.",
      },
      {
        title: "Freude am telefonischen Kundenkontakt:",
        text: "Du gehst offen auf Menschen zu und kannst auch über längere Zeit konzentriert Gespräche führen.",
      },
      {
        title: "Serviceorientierung:",
        text: "Du möchtest verstehen, was dein Gegenüber braucht, und kümmerst dich darum, dass Anliegen geklärt werden.",
      },
      {
        title: "Kommunikative Stärke:",
        text: "Du stellst gezielte Fragen, erklärst verständlich und führst Gespräche freundlich zu einem konkreten nächsten Schritt.",
      },
      {
        title: "Sorgfalt und Organisation:",
        text: "Du bereitest Informationen verständlich auf und behältst mehrere Kunden und Vorgänge im Blick.",
      },
      {
        title: "Fleiß und Verbindlichkeit:",
        text: "Du hältst Zusagen ein, verfolgst offene Themen und erledigst auch wiederkehrende Aufgaben gewissenhaft.",
      },
      {
        title: "Geduld und Fingerspitzengefühl:",
        text: "Du bleibst bei Unsicherheit oder Rückfragen ruhig und begleitest Menschen respektvoll in ihrer Entscheidung.",
      },
      "Sicheres Deutsch in Wort und Schrift sowie einen routinierten Umgang mit digitalen Werkzeugen.",
    ],
    profileNote:
      "Technisches Vorwissen ist willkommen. Wichtig ist, dass du bereit bist, dich in die Leistungen unserer Handwerkskunden einzuarbeiten.",
    offers: [
      "Eine Aufgabe, mit der du Handwerksbetriebe im Alltag spürbar entlastest.",
      "Gespräche mit Interessenten, die bereits eine Anfrage gestellt oder ein Angebot erhalten haben.",
      "Digitale Werkzeuge, strukturierte Abläufe und klare Ansprechpartner.",
      "Weiterbildung in Gesprächsführung, Kundenbetreuung und digitalen Arbeitsweisen.",
      "Ein wachsendes Team, in dem du Verantwortung übernehmen und Verbesserungen einbringen kannst.",
    ],
    impact: {
      items: [
        {
          title: "Du schaffst Freiraum.",
          text: "Geschäftsführer und ihre Teams verbringen weniger Zeit mit Telefonaten, Rückfragen, Terminabstimmungen und der Nachverfolgung offener Angebote.",
        },
        {
          title: "Du erleichterst Beratung und Verkauf.",
          text: "Die Berater wissen vor dem Termin, was dem Interessenten wichtig ist, welche Voraussetzungen vorliegen und welche Fragen noch offen sind.",
        },
        {
          title: "Du stärkst die Kundenbetreuung.",
          text: "Interessenten fühlen sich gehört, erhalten Rückmeldungen und wissen, wie es weitergeht.",
        },
      ],
      note: "Damit können sich unsere Handwerkskunden stärker auf ihre wesentlichen Aufgaben konzentrieren: gute Beratung, sorgfältige Planung und die zuverlässige Umsetzung ihrer Projekte.",
    },
    outro: {
      headline: "Das passt zu dir?",
      text: "Bewirb dich über unser Bewerbungsformular und erzähl uns kurz, welche Erfahrung du im Kundenkontakt mitbringst und warum dir diese Aufgabe liegt. Wir freuen uns darauf, dich kennenzulernen.",
    },
  },
  {
    slug: "telesales",
    team: "vertrieb",
    role: "Telesales Mitarbeiter",
    title: "Telesales Mitarbeiter (m/w/d)",
    ...setterContent,
  },
  {
    slug: "vertriebsinnendienst",
    team: "vertrieb",
    role: "Mitarbeiter im Vertriebsinnendienst",
    title: "Mitarbeiter im Vertriebsinnendienst (m/w/d)",
    ...setterContent,
  },
  {
    slug: "telefonverkaeufer",
    team: "kundenbetreuung",
    role: "Telefonverkäufer",
    title: "Telefonverkäufer (m/w/d)",
    teaser: "Du fasst offene Angebote nach und machst aus Interessenten echte Aufträge.",
    tasks: [
      "Du rufst Kunden an, die von unseren Handwerksbetrieben ein Angebot bekommen haben, und fasst konsequent nach.",
      "Du klärst offene Fragen und Einwände — Preis, Zeitpunkt, Ausführung — und hilfst dem Kunden zu einer Entscheidung.",
      "Du bleibst dran, bis der Kunde beauftragt oder klar abgesagt hat.",
      "Du gibst den Betrieben Rückmeldung, woran es hakt, damit ihre Angebote besser werden.",
      "Du dokumentierst jeden Kontakt im CRM.",
    ],
    profile: [
      "Du hast nachweisbare Erfahrung als Telefonverkäufer und kannst deine Abschlüsse belegen.",
      "Du verkaufst gern — und bei „Ich überleg's mir noch“ hörst du erst richtig zu.",
      "Du bist hartnäckig, ohne aufdringlich zu sein.",
      "Ein Nein nimmst du professionell und rufst trotzdem gut gelaunt den nächsten Kunden an.",
      "Du willst, dass dein Einkommen mit deinem Erfolg wächst.",
    ],
    extraOffers: [NO_COLD_CALLS],
  },
  {
    slug: "closer",
    team: "vertrieb",
    role: "Closer",
    title: "Closer (m/w/d)",
    teaser:
      "Du übernimmst die Termine unserer Setter und gewinnst Geschäftsführer von Handwerksbetrieben als Kunden.",
    tasks: [
      "Du führst die Beratungsgespräche mit Geschäftsführern von Handwerksbetrieben, die dir unsere Setter vorqualifiziert terminiert haben.",
      "Du analysierst, wie der Betrieb heute mit Anfragen und Angeboten umgeht, und zeigst, wo Zeit und Aufträge verloren gehen.",
      "Du stellst unsere Lösung vor und holst die Zusage.",
      "Du übergibst neue Kunden sauber an unser Team für das Setup.",
      "Du pflegst deine Pipeline im CRM und kennst deine Zahlen.",
    ],
    profile: [
      "Du hast Erfahrung als Closer und nachweisbare Abschlusserfolge, idealerweise im B2B-Vertrieb.",
      "Du sprichst mit Geschäftsführern auf Augenhöhe.",
      "Du verstehst, wie ein Handwerksbetrieb tickt — oder willst es schnell lernen.",
      "Du bleibst ruhig, wenn dein Gegenüber kritisch wird.",
      "Du willst ungedeckelt verdienen und weißt: Es zählt das Ergebnis, nicht die Stunden.",
    ],
    extraOffers: [
      "Vorqualifizierte Termine von unseren Settern: Du konzentrierst dich voll aufs Closing.",
    ],
  },
];

export function jobsOfTeam(team: TeamId): Job[] {
  return jobs.filter((job) => job.team === team);
}

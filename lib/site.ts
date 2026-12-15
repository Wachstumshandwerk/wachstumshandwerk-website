import type { Metadata } from "next";

/** Kanonische Adresse: die Apex-Domain leitet per 308 auf www weiter. */
export const SITE_URL = "https://www.wachstumshandwerk.de";
export const SITE_NAME = "Wachstumshandwerk";

export const defaultTitle = "Vertrieb für Handwerksbetriebe: Anfragen qualifizieren & Angebote nachfassen";
export const defaultDescription =
  "Wir rufen jede Kundenanfrage deines Handwerksbetriebs innerhalb von 12 Stunden zurück, qualifizieren sie und fassen deine Angebote nach – bis der Kunde entscheidet.";

export const company = {
  legalName: "EH Wachstumshandwerk GmbH",
  email: "office@wachstumshandwerk.de",
  telephone: "+49 176 24365593",
  street: "Uferstraße 57",
  postalCode: "55116",
  city: "Mainz",
  region: "Rheinland-Pfalz",
  country: "DE",
  founder: "Enver Ilhan",
};

/** Gemeinsames Vorschaubild (app/opengraph-image.tsx); Unterseiten erben es sonst nicht. */
const ogImage = { url: "/opengraph-image", width: 1200, height: 630, alt: "Wachstumshandwerk – Vertriebspartner mit Handwerksverstand" };

/**
 * Metadaten einer Unterseite: Titel, Beschreibung, Canonical und Social-Vorschau
 * in einem Zug, damit og:title/og:url nicht von der Startseite geerbt werden.
 */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  /** true = Titel ohne „| Wachstumshandwerk“-Suffix (Startseite). */
  absoluteTitle?: boolean;
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "de_DE",
      siteName: SITE_NAME,
      url: path,
      title: fullTitle,
      description,
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [ogImage.url] },
  };
}

/** Rendert ein JSON-LD-Objekt; `<` wird escaped, damit kein </script> den Block beendet. */
export function jsonLd(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

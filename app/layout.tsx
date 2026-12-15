import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CookiebotScript } from "@/components/consent/CookiebotScript";
import { AnalyticsScripts } from "@/components/consent/AnalyticsScripts";
import { ProvenExpertSeal } from "@/components/ui/ProvenExpertSeal";
import { SITE_URL, SITE_NAME, company, jsonLd, defaultTitle, defaultDescription } from "@/lib/site";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: defaultTitle,
    template: "%s | Wachstumshandwerk",
  },
  description: defaultDescription,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    locale: "de_DE",
    siteName: SITE_NAME,
    title: defaultTitle,
    description: defaultDescription,
  },
  twitter: { card: "summary_large_image", title: defaultTitle, description: defaultDescription },
};

/** Firmenangaben für Google (Knowledge Panel, lokale Suche). Muss zu Impressum und Business Profile passen. */
const organizationSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      legalName: company.legalName,
      url: SITE_URL,
      logo: `${SITE_URL}/brand/logo.png`,
      image: `${SITE_URL}/opengraph-image`,
      description: defaultDescription,
      email: company.email,
      telephone: company.telephone,
      address: {
        "@type": "PostalAddress",
        streetAddress: company.street,
        postalCode: company.postalCode,
        addressLocality: company.city,
        addressRegion: company.region,
        addressCountry: company.country,
      },
      areaServed: { "@type": "Country", name: "Deutschland" },
      founder: { "@type": "Person", name: company.founder },
      knowsAbout: [
        "Anfragenqualifizierung",
        "Nachfassen von Angeboten",
        "Vertrieb im Handwerk",
        "SHK-Betriebe",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: "de-DE",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={`${manrope.variable} h-full antialiased`}>
      <head>
        <CookiebotScript />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(organizationSchema)} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <AnalyticsScripts />
        <ProvenExpertSeal />
      </body>
    </html>
  );
}

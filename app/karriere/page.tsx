import type { Metadata } from "next";
import { pageMetadata, jsonLd } from "@/lib/site";
import { jobPostingSchemas } from "@/lib/schema";
import { CareerHero } from "@/components/sections/career/CareerHero";
import { WhyUs } from "@/components/sections/career/WhyUs";
import { OpenPositions } from "@/components/sections/career/OpenPositions";
import { ApplicationSection } from "@/components/sections/career/ApplicationSection";

export const metadata: Metadata = pageMetadata({
  title: "Jobs im Vertrieb in Mainz – Setter, Closer, Kundenbetreuung",
  description:
    "Offene Stellen bei Wachstumshandwerk in Mainz: Setter, Telesales, Telefonverkäufer, Closer und Kundenbetreuung (m/w/d). Vollzeit, 3.000 € brutto Einstiegsgehalt plus Provision.",
  path: "/karriere",
});

export default function KarrierePage() {
  return (
    <>
      <CareerHero />
      <WhyUs />
      <OpenPositions />
      <ApplicationSection />
      {jobPostingSchemas.map((schema) => (
        <script
          key={schema.identifier.value}
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd(schema)}
        />
      ))}
    </>
  );
}

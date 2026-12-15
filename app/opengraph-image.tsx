import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Wachstumshandwerk – Vertriebspartner mit Handwerksverstand";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Vorschaubild für LinkedIn, WhatsApp, Google & Co.: echtes Logo, Markenfarben. */
export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/brand/logo.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F8F6F1",
          padding: "64px 80px 0",
          fontFamily: "sans-serif",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori rendert nur <img> */}
        <img src={logoSrc} width={576} height={120} alt="" />
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 80, color: "#1B4332", lineHeight: 1.05, letterSpacing: -1 }}>
            Wir erobern deine Zeit zurück.
          </div>
          <div style={{ fontSize: 32, color: "#232323", opacity: 0.8, lineHeight: 1.35 }}>
            Anfragen qualifizieren und Angebote nachfassen – für Handwerksbetriebe.
          </div>
        </div>
        <div style={{ display: "flex", height: 24, background: "#1B4332", margin: "0 -80px" }}>
          <div style={{ display: "flex", width: 240, background: "#52B788" }} />
        </div>
      </div>
    ),
    size,
  );
}

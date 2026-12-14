import { NextRequest, NextResponse } from "next/server";
import { applicationSchema, MAX_CV_SIZE_BYTES, MAX_CV_SIZE_LABEL } from "@/lib/validation";
import { postSlack, postFormData } from "@/lib/notify";
import { sendMail, APPLICATION_MAIL_FALLBACK } from "@/lib/mail";

export async function POST(req: NextRequest) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 400 });
  }

  const raw = Object.fromEntries(formData.entries());
  const parsed = applicationSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Bitte prüfe deine Angaben." },
      { status: 400 }
    );
  }
  const { name, email, telefon, rolle, nachricht } = parsed.data;
  const rolleText = rolle || "Initiativbewerbung";

  const cvEntry = formData.get("lebenslauf");
  const cv = cvEntry instanceof File && cvEntry.size > 0 ? cvEntry : null;
  if (cv) {
    if (cv.type !== "application/pdf") {
      return NextResponse.json({ error: "Der Lebenslauf muss eine PDF-Datei sein." }, { status: 400 });
    }
    if (cv.size > MAX_CV_SIZE_BYTES) {
      return NextResponse.json({ error: `Die Datei ist zu groß (max. ${MAX_CV_SIZE_LABEL}).` }, { status: 400 });
    }
  }

  const mailTo = process.env.APPLICATION_MAIL_TO || APPLICATION_MAIL_FALLBACK;
  const mailText = [
    "Neue Bewerbung über wachstumshandwerk.de/karriere",
    "",
    `Name: ${name}`,
    `E-Mail: ${email}`,
    `Telefon: ${telefon}`,
    `Rolle: ${rolleText}`,
    "",
    "Nachricht:",
    nachricht || "(keine)",
    "",
    cv ? `Lebenslauf: ${cv.name} (im Anhang)` : "Lebenslauf: keiner beigefügt",
    "",
    "Antworten auf diese Mail gehen direkt an die bewerbende Person.",
  ].join("\n");

  const slackText = [
    ":briefcase: *Neue Bewerbung*",
    `*Name:* ${name}`,
    `*E-Mail:* ${email}`,
    `*Telefon:* ${telefon}`,
    `*Rolle:* ${rolleText}`,
    nachricht ? `*Nachricht:* ${nachricht}` : null,
    cv ? `*Lebenslauf:* ${cv.name} (per Mail an ${mailTo})` : "*Lebenslauf:* keiner beigefügt",
  ]
    .filter(Boolean)
    .join("\n");

  const zapierForm = new FormData();
  zapierForm.set("name", name);
  zapierForm.set("email", email);
  zapierForm.set("telefon", telefon);
  zapierForm.set("rolle", rolleText);
  zapierForm.set("nachricht", nachricht || "");
  zapierForm.set("quelle", "wachstumshandwerk.de – Karriereseite");
  if (cv) zapierForm.set("lebenslauf", cv, cv.name);

  const attachments = cv
    ? [{ filename: cv.name, content: Buffer.from(await cv.arrayBuffer()), contentType: "application/pdf" }]
    : [];

  const channels = ["mail", "slack", "zapier"] as const;
  const results = await Promise.allSettled([
    sendMail({
      to: mailTo,
      replyTo: email,
      subject: `Bewerbung: ${rolleText} – ${name}`,
      text: mailText,
      attachments,
    }),
    postSlack(process.env.SLACK_WEBHOOK_URL, slackText),
    postFormData(process.env.APPLICATION_ZAPIER_WEBHOOK_URL, zapierForm),
  ]);

  results.forEach((r, i) => {
    if (r.status === "rejected") {
      console.error(`[apply] ${channels[i]} fehlgeschlagen:`, r.reason instanceof Error ? r.reason.message : r.reason);
    } else if (!r.value.ok && !("skipped" in r.value && r.value.skipped)) {
      console.error(`[apply] ${channels[i]} fehlgeschlagen: HTTP ${"status" in r.value ? r.value.status : "?"}`);
    }
  });

  // Nur bestätigen, wenn die Bewerbung wirklich irgendwo angekommen ist.
  const anyDelivered = results.some((r) => r.status === "fulfilled" && r.value.ok);
  if (!anyDelivered) {
    if (results.every((r) => r.status === "fulfilled" && "skipped" in r.value && r.value.skipped)) {
      console.error("[apply] Kein Zustellweg konfiguriert (SMTP_*, SLACK_WEBHOOK_URL, APPLICATION_ZAPIER_WEBHOOK_URL).");
    }
    return NextResponse.json(
      {
        error: `Deine Bewerbung konnte gerade nicht zugestellt werden. Bitte schick sie uns direkt an ${APPLICATION_MAIL_FALLBACK}.`,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}

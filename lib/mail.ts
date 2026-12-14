/**
 * Mailversand über Microsoft 365 (Microsoft Graph, App-Registrierung mit Mail.Send).
 * Benötigt MS_TENANT_ID, MS_CLIENT_ID, MS_CLIENT_SECRET. Ohne diese wird der Versand übersprungen.
 * Gesendet wird im Namen von MAIL_SENDER (Standard: bewerbung@wachstumshandwerk.de).
 */

export const APPLICATION_MAIL_FALLBACK = "bewerbung@wachstumshandwerk.de";

type Attachment = { filename: string; content: Buffer; contentType: string };

type MailInput = {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
  attachments?: Attachment[];
};

type SendResult = { ok: true } | { ok: false; skipped: true };

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(tenantId: string, clientId: string, clientSecret: string) {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;

  const res = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
      scope: "https://graph.microsoft.com/.default",
    }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
    error?: string;
  };
  if (!res.ok || !data.access_token) {
    throw new Error(`Microsoft-Anmeldung fehlgeschlagen (HTTP ${res.status}${data.error ? `, ${data.error}` : ""})`);
  }
  cachedToken = { value: data.access_token, expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000 };
  return cachedToken.value;
}

export async function sendMail({ to, subject, text, replyTo, attachments = [] }: MailInput): Promise<SendResult> {
  const tenantId = process.env.MS_TENANT_ID;
  const clientId = process.env.MS_CLIENT_ID;
  const clientSecret = process.env.MS_CLIENT_SECRET;
  if (!tenantId || !clientId || !clientSecret) return { ok: false, skipped: true };

  const sender = process.env.MAIL_SENDER || APPLICATION_MAIL_FALLBACK;
  const token = await getAccessToken(tenantId, clientId, clientSecret);

  const message = {
    subject,
    body: { contentType: "Text", content: text },
    toRecipients: [{ emailAddress: { address: to } }],
    ...(replyTo ? { replyTo: [{ emailAddress: { address: replyTo } }] } : {}),
    attachments: attachments.map((a) => ({
      "@odata.type": "#microsoft.graph.fileAttachment",
      name: a.filename,
      contentType: a.contentType,
      contentBytes: a.content.toString("base64"),
    })),
  };

  const res = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(sender)}/sendMail`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ message, saveToSentItems: false }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: { code?: string } };
    throw new Error(`Microsoft Graph sendMail fehlgeschlagen (HTTP ${res.status}${err.error?.code ? `, ${err.error.code}` : ""})`);
  }
  return { ok: true };
}

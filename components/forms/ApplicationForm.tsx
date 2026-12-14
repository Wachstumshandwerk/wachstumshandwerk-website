"use client";

import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { MAX_CV_SIZE_BYTES, MAX_CV_SIZE_LABEL } from "@/lib/limits";
import { jobsOfTeam, teams } from "@/lib/jobs";

type Status = "idle" | "loading" | "success" | "error";


export function ApplicationForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const file = formData.get("lebenslauf");
    if (file instanceof File && file.size > 0) {
      if (file.type !== "application/pdf") {
        setStatus("error");
        setErrorMessage("Der Lebenslauf muss eine PDF-Datei sein.");
        return;
      }
      if (file.size > MAX_CV_SIZE_BYTES) {
        setStatus("error");
        setErrorMessage(`Die Datei darf maximal ${MAX_CV_SIZE_LABEL} groß sein.`);
        return;
      }
    }

    setStatus("loading");

    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Etwas ist schiefgelaufen. Bitte versuch es erneut.");
      }

      setStatus("success");
      form.reset();
      setFileName("");
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Unbekannter Fehler.");
    }
  }

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-akzent/30 bg-akzent/10 p-8 text-center"
      >
        <p className="text-lg font-semibold text-tannengruen">
          Danke für deine Bewerbung!
        </p>
        <p className="mt-2 text-[15px] text-text/70">
          Wir melden uns so schnell wie möglich bei dir zurück.
        </p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" encType="multipart/form-data">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" name="name" required autoComplete="name" />
        <Field label="E-Mail" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Telefon" name="telefon" type="tel" required autoComplete="tel" />
        <div className="flex flex-col gap-2">
          <label htmlFor="rolle" className="text-sm font-semibold text-tannengruen">
            Gewünschte Rolle (optional)
          </label>
          <select
            id="rolle"
            name="rolle"
            className="rounded-xl border border-tannengruen/20 bg-white px-4 py-3 text-[15px] text-text outline-none transition-colors duration-200 focus:border-akzent"
          >
            <option value="">Initiativbewerbung</option>
            {teams
              .filter((team) => jobsOfTeam(team.id).length > 0)
              .map((team) => (
                <optgroup key={team.id} label={team.name}>
                  {jobsOfTeam(team.id).map((job) => (
                    <option key={job.slug} value={job.role}>
                      {job.role}
                    </option>
                  ))}
                </optgroup>
              ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="nachricht" className="text-sm font-semibold text-tannengruen">
          Nachricht (optional)
        </label>
        <textarea
          id="nachricht"
          name="nachricht"
          rows={4}
          className="rounded-xl border border-tannengruen/20 bg-white px-4 py-3 text-[15px] text-text outline-none transition-colors duration-200 focus:border-akzent"
          placeholder="Erzähl uns kurz von dir."
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="lebenslauf" className="text-sm font-semibold text-tannengruen">
          Lebenslauf (PDF, optional, max. {MAX_CV_SIZE_LABEL})
        </label>
        <label
          htmlFor="lebenslauf"
          className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-tannengruen/30 bg-white px-4 py-3 text-[15px] text-text/70 transition-colors duration-200 hover:border-akzent"
        >
          <span>{fileName || "PDF auswählen …"}</span>
          <span className="text-xs font-semibold uppercase tracking-wide text-akzent">
            Durchsuchen
          </span>
        </label>
        <input
          id="lebenslauf"
          name="lebenslauf"
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
        />
      </div>

      {status === "error" && (
        <p className="text-sm font-medium text-red-600">{errorMessage}</p>
      )}

      <motion.button
        type="submit"
        disabled={status === "loading"}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2 }}
        className="inline-flex items-center justify-center rounded-full bg-akzent px-6 py-3.5 text-[15px] font-semibold text-tannengruen-dark transition-colors hover:brightness-95 disabled:opacity-60"
      >
        {status === "loading" ? "Wird gesendet …" : "Bewerbung absenden"}
      </motion.button>

      <p className="text-xs leading-relaxed text-muted">
        Mit dem Absenden stimmst du der Verarbeitung deiner Daten gemäß unserer{" "}
        <a href="/datenschutz" className="underline">
          Datenschutzerklärung
        </a>{" "}
        zu.
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-sm font-semibold text-tannengruen">
        {label}
        {required && <span className="text-akzent"> *</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        className="rounded-xl border border-tannengruen/20 bg-white px-4 py-3 text-[15px] text-text outline-none transition-colors duration-200 focus:border-akzent"
      />
    </div>
  );
}

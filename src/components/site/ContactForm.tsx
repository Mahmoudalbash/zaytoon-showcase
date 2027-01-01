"use client";

import { useId, useState } from "react";
import { useSite } from "@/hooks/useSite";
import { buttonClass } from "./ButtonLink";

const FIELD =
  "mt-1.5 w-full rounded-lg border border-[#8c8c8c] bg-white px-4 py-3 text-base text-text-dark placeholder:text-[#6b6b6b]";

type Status = "idle" | "sending" | "sent" | "failed";

export function ContactForm() {
  const { t, copy } = useSite();
  const form = t.contact.form;
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = event.currentTarget;
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(target))),
      });
      if (!response.ok) throw new Error(`Contact form: ${response.status}`);
      setStatus("sent");
    } catch (error) {
      console.error(error);
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-xl bg-white p-8 text-text-dark">
        <h3 className="text-2xl font-semibold">{form.successTitle}</h3>
        <p className="mt-3 text-text-mid">{form.successDesc}</p>
        <button type="button" onClick={() => setStatus("idle")} className={`mt-6 ${buttonClass()}`}>
          {form.sendAnother}
        </button>
      </div>
    );
  }

  const input = (name: "name" | "email" | "phone" | "company", type: string, autoComplete: string, required = false) => (
    <div>
      <label htmlFor={`${id}-${name}`} className="font-semibold">
        {form[name]}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        id={`${id}-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        maxLength={name === "email" ? 200 : name === "phone" ? 40 : 120}
        placeholder={form.placeholders[name]}
        className={FIELD}
      />
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 rounded-xl bg-white p-6 text-text-dark sm:grid-cols-2 sm:p-8">
      {input("name", "text", "name", true)}
      {input("email", "email", "email", true)}
      {input("phone", "tel", "tel")}
      {input("company", "text", "organization")}

      <div className="sm:col-span-2">
        <label htmlFor={`${id}-service`} className="font-semibold">{form.service}</label>
        <select id={`${id}-service`} name="service" defaultValue="Web" className={FIELD}>
          <option value="Web">{form.options.web}</option>
          <option value="Strategy">{form.options.strategy}</option>
          <option value="Ads">{form.options.ads}</option>
          <option value="Social">{form.options.social}</option>
          <option value="Other">{form.options.other}</option>
        </select>
      </div>

      <div className="sm:col-span-2">
        <label htmlFor={`${id}-message`} className="font-semibold">
          {form.message}
          <span aria-hidden="true"> *</span>
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          required
          rows={5}
          maxLength={5000}
          placeholder={form.placeholders.message}
          className={FIELD}
        />
      </div>

      <div className="sm:col-span-2">
        {status === "failed" && (
          <p role="alert" className="mb-4 font-semibold text-[#a33527]">{copy.contact.error}</p>
        )}
        <button type="submit" disabled={status === "sending"} className={`w-full sm:w-auto disabled:opacity-60 ${buttonClass()}`}>
          {status === "sending" ? form.sending : form.send}
        </button>
      </div>
    </form>
  );
}

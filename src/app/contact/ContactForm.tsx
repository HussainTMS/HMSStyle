"use client";

import { useState } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    const body = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong. Please try again.");
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return <div className="notice ok">Thank you! Your message has been sent. You&apos;ll hear back by email soon.</div>;
  }

  return (
    <form className="panel" onSubmit={onSubmit}>
      {status === "error" && <div className="notice err">{error}</div>}
      <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" required maxLength={120} autoComplete="name" /></div>
      <div className="row">
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required maxLength={200} autoComplete="email" /></div>
        <div className="field"><label htmlFor="phone">Phone</label><input id="phone" name="phone" type="tel" maxLength={40} autoComplete="tel" /></div>
      </div>
      <div className="field"><label htmlFor="message">Message</label><textarea id="message" name="message" required maxLength={3000} /></div>
      <div className="hp" aria-hidden="true"><label htmlFor="website">Website</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <button className="btn" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"}</button>
    </form>
  );
}

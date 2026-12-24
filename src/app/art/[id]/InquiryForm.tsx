"use client";

import { useState } from "react";

type Props = { artworkId: string; artworkTitle: string; sold: boolean };

export default function InquiryForm({ artworkId, artworkTitle, sold }: Props) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    const form = new FormData(e.currentTarget);
    const body = Object.fromEntries(form.entries());
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, artworkId }),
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
    return (
      <div className="notice ok">
        Thank you! Your request for <strong>{artworkTitle}</strong> has been sent. You&apos;ll hear back by email soon.
      </div>
    );
  }

  return (
    <form className="panel" onSubmit={onSubmit}>
      <h2>{sold ? "Ask about this piece" : "Request to buy"}</h2>
      <p className="hint">
        {sold
          ? "This piece has been sold, but you can ask about similar work or a commission."
          : "Leave your details and you'll be contacted personally. No payment is taken online."}
      </p>
      {status === "error" && <div className="notice err">{error}</div>}
      <div className="field">
        <label htmlFor="name">Name</label>
        <input id="name" name="name" required maxLength={120} autoComplete="name" />
      </div>
      <div className="row">
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="phone">Phone</label>
          <input id="phone" name="phone" type="tel" maxLength={40} autoComplete="tel" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" maxLength={3000} placeholder="Anything you'd like to ask or add…" />
      </div>
      {/* Spam trap: real visitors never see or fill this. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="btn" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send request"}
      </button>
    </form>
  );
}

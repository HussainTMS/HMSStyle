import { Resend } from "resend";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function clean(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL ?? "https://hmsstyle.com";

/** Sends an email to the artist. Returns an error message for the visitor, or null on success. */
export async function emailArtist(opts: { subject: string; html: string; text: string; replyTo: string }): Promise<string | null> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_TO_EMAIL;
  if (!apiKey || !to) {
    console.warn("Email not configured; message not sent:", opts.subject);
    return "Messages can't be sent right now. Please try again later.";
  }
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.INQUIRY_FROM_EMAIL ?? "HMSstyle <onboarding@resend.dev>",
      to,
      ...opts,
    });
    if (error) throw new Error(error.message);
    return null;
  } catch (err) {
    console.error("Email failed", err);
    return "Your message couldn't be sent. Please try again in a moment.";
  }
}

import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getArtwork } from "@/lib/artworks";
import { publicClient } from "@/lib/supabase";
import { formatPrice } from "@/lib/format";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Spam trap filled in: pretend success, send nothing.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const phone = clean(body.phone, 40);
  const message = clean(body.message, 3000);
  const artworkId = clean(body.artworkId, 64);

  if (!name) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });

  const art = await getArtwork(artworkId);
  if (!art) return NextResponse.json({ error: "This artwork could not be found." }, { status: 404 });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hmsstyle.com";
  const artUrl = `${siteUrl}/art/${art.id}`;

  // Keep a backup copy in the database (if connected).
  const db = publicClient();
  if (db) {
    const { error } = await db.from("inquiries").insert({
      artwork_id: art.id.startsWith("sample-") ? null : art.id,
      artwork_title: art.title,
      name, email, phone: phone || null, message: message || null,
    });
    if (error) console.error("Could not save inquiry", error);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_TO_EMAIL;
  if (!apiKey || !to) {
    console.warn("Email not configured; inquiry not emailed:", { name, email, art: art.title });
    return NextResponse.json({ error: "Requests can't be sent right now. Please try again later." }, { status: 503 });
  }

  const rows: [string, string][] = [
    ["Artwork", art.title],
    ["Price", art.sold ? "Sold" : formatPrice(art.price)],
    ["Name", name],
    ["Email", email],
    ["Phone", phone || "—"],
  ];

  const html = `
  <div style="font-family:Georgia,serif;max-width:560px;color:#1d1b18">
    <h2 style="font-weight:500">New request to buy: ${esc(art.title)}</h2>
    <img src="${esc(art.image_url)}" alt="" style="max-width:240px;margin:8px 0 16px"/>
    <table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:15px">
      ${rows.map(([k, v]) => `<tr><td style="padding:6px 16px 6px 0;color:#6f675d">${k}</td><td style="padding:6px 0">${esc(v)}</td></tr>`).join("")}
    </table>
    ${message ? `<p style="font-family:Arial,sans-serif;font-size:15px;white-space:pre-line;border-left:3px solid #8a5a3b;padding-left:12px;margin-top:16px">${esc(message)}</p>` : ""}
    <p style="font-family:Arial,sans-serif;font-size:14px;margin-top:24px"><a href="${esc(artUrl)}">View the artwork</a> · Just press Reply to answer ${esc(name)}.</p>
  </div>`;

  const text = [
    `New request to buy: ${art.title}`,
    ...rows.map(([k, v]) => `${k}: ${v}`),
    message ? `\nMessage:\n${message}` : "",
    `\n${artUrl}`,
  ].join("\n");

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.INQUIRY_FROM_EMAIL ?? "HMSstyle <onboarding@resend.dev>",
      to,
      replyTo: email,
      subject: `Request to buy: ${art.title} — from ${name}`,
      html,
      text,
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error("Email failed", err);
    return NextResponse.json({ error: "Your request couldn't be sent. Please try again in a moment." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}

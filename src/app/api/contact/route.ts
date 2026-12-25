import { NextResponse } from "next/server";
import { publicClient } from "@/lib/supabase";
import { EMAIL_RE, clean, esc, emailArtist } from "@/lib/email";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (clean(body.website, 200)) return NextResponse.json({ ok: true }); // spam trap

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const phone = clean(body.phone, 40);
  const message = clean(body.message, 3000);

  if (!name) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (!message) return NextResponse.json({ error: "Please write a message." }, { status: 400 });

  const db = publicClient();
  if (db) {
    const { error } = await db.from("inquiries").insert({
      artwork_id: null, artwork_title: "(Contact page)", name, email, phone: phone || null, message,
    });
    if (error) console.error("Could not save message", error);
  }

  const rows: [string, string][] = [["Name", name], ["Email", email], ["Phone", phone || "—"]];
  const html = `
  <div style="font-family:Georgia,serif;max-width:560px;color:#2a251f">
    <h2 style="font-weight:500">New message from your website</h2>
    <table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:15px">
      ${rows.map(([k, v]) => `<tr><td style="padding:6px 16px 6px 0;color:#7a6f60">${k}</td><td style="padding:6px 0">${esc(v)}</td></tr>`).join("")}
    </table>
    <p style="font-family:Arial,sans-serif;font-size:15px;white-space:pre-line;border-left:3px solid #b08d57;padding-left:12px;margin-top:16px">${esc(message)}</p>
    <p style="font-family:Arial,sans-serif;font-size:14px;margin-top:24px">Just press Reply to answer ${esc(name)}.</p>
  </div>`;
  const text = [`New message from your website`, ...rows.map(([k, v]) => `${k}: ${v}`), `\n${message}`].join("\n");

  const failure = await emailArtist({ subject: `Website message from ${name}`, replyTo: email, html, text });
  if (failure) return NextResponse.json({ error: failure }, { status: 502 });
  return NextResponse.json({ ok: true });
}

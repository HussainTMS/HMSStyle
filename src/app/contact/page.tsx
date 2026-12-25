import type { Metadata } from "next";
import { contact } from "@/content/site";
import ContactForm from "./ContactForm";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <section className="page-head">
        <p className="eyebrow">Get in touch</p>
        <h1>{contact.title}</h1>
        <hr className="rule" />
        <p style={{ color: "var(--muted-ink)", maxWidth: 520, margin: "0 auto" }}>{contact.intro}</p>
      </section>
      <div className="contact-wrap"><ContactForm /></div>
    </>
  );
}

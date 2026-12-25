import type { Metadata } from "next";
import { contact } from "@/content/site";
import ContactForm from "./ContactForm";

export const metadata: Metadata = { title: "Contact" };

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export default function ContactPage() {
  return (
    <>
      <section className="page-head">
        <p className="eyebrow">Get in touch</p>
        <h1>{contact.title}</h1>
        <hr className="rule" />
        <p style={{ color: "var(--muted-ink)", maxWidth: 520, margin: "0 auto" }}>{contact.intro}</p>
      </section>
      <div className="contact-grid">
        <div className="contact-details">
          <a href={contact.phoneLink}>
            <Icon d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
            <span><small>Phone</small>{contact.phone}</span>
          </a>
          <a href={`mailto:${contact.email}`}>
            <Icon d="M3 6h18v12H3z M3 7l9 6 9-6" />
            <span><small>Email</small>{contact.email}</span>
          </a>
          <a href={contact.instagramLink} target="_blank" rel="noopener noreferrer">
            <Icon d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z M17.5 6.5h.01" />
            <span><small>Instagram</small>@{contact.instagram}</span>
          </a>
        </div>
        <ContactForm />
      </div>
    </>
  );
}

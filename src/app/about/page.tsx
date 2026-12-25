import type { Metadata } from "next";
import Link from "next/link";
import { getArtworks } from "@/lib/artworks";
import { about } from "@/content/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const [featured] = await getArtworks();
  return (
    <>
      <section className="page-head">
        <p className="eyebrow">About HMS Style</p>
        <h1>{about.title}</h1>
        <hr className="rule" />
      </section>
      <div className={featured ? "about-grid" : undefined}>
        {featured && (
          <div className="frame"><img src={featured.image_url} alt={featured.title} /></div>
        )}
        <div className="prose">
          {about.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          <p className="closing">{about.closing}</p>
          <p style={{ marginTop: 32 }}>
            <Link href="/" className="btn">View the gallery</Link>
          </p>
        </div>
      </div>
    </>
  );
}

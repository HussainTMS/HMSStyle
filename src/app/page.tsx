import Link from "next/link";
import { getArtworks } from "@/lib/artworks";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const artworks = await getArtworks();
  return (
    <>
      <section className="hero">
        <p className="eyebrow">The HMS Style Collection</p>
        <h1>Art Gallery</h1>
        <hr className="rule" />
        <p>Each piece is one of a kind. Click any artwork to see the details and send a request to buy.</p>
      </section>
      {artworks.length === 0 ? (
        <p className="empty">New work is coming soon.</p>
      ) : (
        <div className="grid">
          {artworks.map((a) => (
            <Link key={a.id} href={`/art/${a.id}`} className="card">
              <div className="frame">
                <img src={a.image_url} alt={a.title} loading="lazy" />
                {a.sold && <span className="badge-sold">Sold</span>}
              </div>
              <h3>{a.title}</h3>
              <div className="meta">
                <span>{[a.medium, a.dimensions].filter(Boolean).join(" · ")}</span>
                <span>{a.sold ? "Sold" : formatPrice(a.price)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

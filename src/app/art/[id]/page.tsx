import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArtwork } from "@/lib/artworks";
import { formatPrice } from "@/lib/format";
import InquiryForm from "./InquiryForm";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const art = await getArtwork((await params).id);
  if (!art) return { title: "Not found" };
  return {
    title: art.title,
    description: art.description ?? undefined,
    openGraph: { images: [art.image_url] },
  };
}

export default async function ArtworkPage({ params }: Props) {
  const art = await getArtwork((await params).id);
  if (!art) notFound();

  const facts: [string, string | number | null][] = [
    ["Medium", art.medium],
    ["Size", art.dimensions],
    ["Year", art.year],
  ];

  return (
    <>
      <Link href="/" className="back">← Back to gallery</Link>
      <div className="detail">
        <div className="frame">
          <img src={art.image_url} alt={art.title} />
        </div>
        <div>
          <h1>{art.title}</h1>
          <p className={`price${art.sold ? " sold" : ""}`}>{art.sold ? "Sold" : formatPrice(art.price)}</p>
          <dl className="facts">
            {facts.filter(([, v]) => v).map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          {art.description && <p className="description">{art.description}</p>}
          <InquiryForm artworkId={art.id} artworkTitle={art.title} sold={art.sold} />
        </div>
      </div>
    </>
  );
}

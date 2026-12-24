"use client";

import { use, useEffect, useState } from "react";
import AdminGate from "../../AdminGate";
import ArtworkForm from "../../ArtworkForm";
import { browserClient } from "@/lib/supabase";
import type { Artwork } from "@/lib/types";

function Loader({ id }: { id: string }) {
  const [art, setArt] = useState<Artwork | null | undefined>(undefined);
  useEffect(() => {
    browserClient().from("artworks").select("*").eq("id", id).maybeSingle()
      .then(({ data }) => setArt((data as Artwork) ?? null));
  }, [id]);
  if (art === undefined) return <p className="empty">Loading…</p>;
  if (art === null) return <p className="empty">Artwork not found.</p>;
  return <ArtworkForm artwork={art} />;
}

export default function EditArtworkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <AdminGate>{() => <Loader id={id} />}</AdminGate>;
}

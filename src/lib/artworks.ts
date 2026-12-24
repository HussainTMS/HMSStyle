import { publicClient } from "./supabase";
import { sampleArtworks } from "./sample";
import type { Artwork } from "./types";

export async function getArtworks(): Promise<Artwork[]> {
  const db = publicClient();
  if (!db) return sampleArtworks;
  const { data, error } = await db
    .from("artworks")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Could not load artworks", error);
    return [];
  }
  return data as Artwork[];
}

export async function getArtwork(id: string): Promise<Artwork | null> {
  const db = publicClient();
  if (!db) return sampleArtworks.find((a) => a.id === id) ?? null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db
    .from("artworks")
    .select("*")
    .eq("id", id)
    .eq("published", true)
    .maybeSingle();
  return (data as Artwork) ?? null;
}

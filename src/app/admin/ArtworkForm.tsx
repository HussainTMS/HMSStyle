"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { browserClient } from "@/lib/supabase";
import type { Artwork } from "@/lib/types";

/** Shrinks big phone/camera photos so pages load fast (max 2000px, JPEG). */
async function prepareImage(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file);
  const max = 2000;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.88));
}

/** Database and storage errors aren't always Error objects; pull out their message. */
function errorMessage(err: unknown): string {
  if (err && typeof err === "object") {
    const e = err as { message?: unknown; details?: unknown; hint?: unknown; code?: unknown };
    const parts = [e.message, e.details, e.hint].filter((x) => typeof x === "string" && x);
    if (parts.length) return parts.join(" ") + (e.code ? ` (code ${e.code})` : "");
  }
  return typeof err === "string" && err ? err : "unknown error. Please try again.";
}

export default function ArtworkForm({ artwork }: { artwork?: Artwork }) {
  const router = useRouter();
  const [preview, setPreview] = useState<string | null>(artwork?.image_url ?? null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError("");
    const f = new FormData(e.currentTarget);
    const db = browserClient();
    let uploadedPath: string | null = null;
    try {
      let image_url = artwork?.image_url;
      let image_path = artwork?.image_path ?? null;
      if (file) {
        const blob = await prepareImage(file);
        const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
        const up = await db.storage.from("artworks").upload(path, blob, { contentType: blob.type || "image/jpeg" });
        if (up.error) throw up.error;
        uploadedPath = path;
        image_url = db.storage.from("artworks").getPublicUrl(path).data.publicUrl;
        image_path = path;
      }
      if (!image_url) throw new Error("Please choose a photo of the artwork.");

      const num = (k: string) => { const v = String(f.get(k) ?? "").replace(/[^0-9.]/g, ""); return v ? Number(v) : null; };
      const txt = (k: string) => String(f.get(k) ?? "").trim() || null;
      const record = {
        title: String(f.get("title")).trim(),
        description: txt("description"),
        medium: txt("medium"),
        dimensions: txt("dimensions"),
        year: num("year"),
        price: num("price"),
        sold: f.get("sold") === "on",
        published: f.get("published") === "on",
        image_url,
        image_path,
      };
      const res = artwork
        ? await db.from("artworks").update(record).eq("id", artwork.id)
        : await db.from("artworks").insert(record);
      if (res.error) throw res.error;

      // Saved. Now it's safe to remove the old photo that was replaced.
      if (uploadedPath && artwork?.image_path) {
        await db.storage.from("artworks").remove([artwork.image_path]);
      }
      router.push("/admin");
    } catch (err) {
      // Don't leave an orphaned photo behind if the save failed.
      if (uploadedPath) await db.storage.from("artworks").remove([uploadedPath]).catch(() => {});
      console.error("Save failed", err);
      setError(`Could not save: ${errorMessage(err)}`);
      setBusy(false);
    }
  }

  return (
    <div className="narrow">
      <div className="admin-head"><h1>{artwork ? "Edit artwork" : "Add artwork"}</h1></div>
      <form className="panel" onSubmit={onSubmit}>
        {error && <div className="notice err">{error}</div>}
        <div className="field">
          <label>Photo</label>
          <label className="upload-box" htmlFor="image">
            {preview ? "Tap to change photo" : "Tap to take a photo or choose one"}
            <small>From your camera, photo library or computer</small>
            <input id="image" type="file" accept="image/*"
              onChange={(e) => { const x = e.target.files?.[0] ?? null; setFile(x); if (x) setPreview(URL.createObjectURL(x)); }} />
          </label>
          {preview && <img src={preview} alt="" className="preview" />}
        </div>
        <div className="field"><label htmlFor="title">Title</label><input id="title" name="title" required defaultValue={artwork?.title} /></div>
        <div className="row">
          <div className="field"><label htmlFor="medium">Medium</label><input id="medium" name="medium" placeholder="Oil on canvas" defaultValue={artwork?.medium ?? ""} /></div>
          <div className="field"><label htmlFor="dimensions">Size</label><input id="dimensions" name="dimensions" placeholder="60 × 90 cm" defaultValue={artwork?.dimensions ?? ""} /></div>
        </div>
        <div className="row">
          <div className="field"><label htmlFor="price">Price (CA$)</label><input id="price" name="price" inputMode="decimal" placeholder="Empty = price on request" defaultValue={artwork?.price ?? ""} /></div>
          <div className="field"><label htmlFor="year">Year</label><input id="year" name="year" inputMode="numeric" placeholder="2026" defaultValue={artwork?.year ?? ""} /></div>
        </div>
        <div className="field"><label htmlFor="description">Description</label><textarea id="description" name="description" defaultValue={artwork?.description ?? ""} /></div>
        <div className="field"><label className="check"><input type="checkbox" name="published" defaultChecked={artwork?.published ?? true} /> Show on the website</label></div>
        <div className="field"><label className="check"><input type="checkbox" name="sold" defaultChecked={artwork?.sold ?? false} /> Sold</label></div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
          <Link href="/admin" className="btn secondary">Cancel</Link>
        </div>
      </form>
    </div>
  );
}

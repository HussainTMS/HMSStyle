"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AdminGate from "./AdminGate";
import { browserClient } from "@/lib/supabase";
import { formatPrice } from "@/lib/format";
import type { Artwork } from "@/lib/types";

function Dashboard() {
  const [items, setItems] = useState<Artwork[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await browserClient()
      .from("artworks").select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) setError(error.message); else setItems(data as Artwork[]);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function update(a: Artwork, patch: Partial<Artwork>) {
    const { error } = await browserClient().from("artworks").update(patch).eq("id", a.id);
    if (error) setError(error.message); else load();
  }

  async function remove(a: Artwork) {
    if (!window.confirm(`Delete "${a.title}"? This can't be undone.`)) return;
    const db = browserClient();
    const { error } = await db.from("artworks").delete().eq("id", a.id);
    if (error) { setError(error.message); return; }
    if (a.image_path) await db.storage.from("artworks").remove([a.image_path]);
    load();
  }

  return (
    <>
      <div className="admin-head">
        <h1>My artworks</h1>
        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/admin/new" className="btn">+ Add artwork</Link>
          <button className="btn secondary" onClick={() => browserClient().auth.signOut()}>Sign out</button>
        </div>
      </div>
      {error && <div className="notice err">{error}</div>}
      {items === null ? <p className="empty">Loading…</p> : items.length === 0 ? (
        <p className="empty">No artworks yet. Click “Add artwork” to upload your first piece.</p>
      ) : (
        <div className="admin-list">
          {items.map((a) => (
            <div key={a.id} className="admin-item">
              <img src={a.image_url} alt="" />
              <div>
                <div className="t">{a.title}</div>
                <div className="s">
                  {a.sold ? "Sold" : formatPrice(a.price)}
                  {!a.published && " · Hidden"}
                </div>
              </div>
              <div className="actions">
                <Link className="btn small secondary" href={`/admin/edit/${a.id}`}>Edit</Link>
                <button className="btn small secondary" onClick={() => update(a, { sold: !a.sold })}>{a.sold ? "Mark available" : "Mark sold"}</button>
                <button className="btn small secondary" onClick={() => update(a, { published: !a.published })}>{a.published ? "Hide" : "Show"}</button>
                <button className="btn small danger" onClick={() => remove(a)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default function AdminPage() {
  return <AdminGate>{() => <Dashboard />}</AdminGate>;
}

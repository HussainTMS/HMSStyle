"use client";

import AdminGate from "../AdminGate";
import ArtworkForm from "../ArtworkForm";

export default function NewArtworkPage() {
  return <AdminGate>{() => <ArtworkForm />}</AdminGate>;
}

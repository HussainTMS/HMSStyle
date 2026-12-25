import type { Artwork } from "./types";

// Shown only when the database isn't connected yet (local preview).
function swatch(a: string, b: string, c: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1000' viewBox='0 0 800 1000'>
<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs>
<rect width='800' height='1000' fill='url(#g)'/><circle cx='520' cy='380' r='210' fill='${c}' opacity='.55'/>
<rect x='120' y='620' width='420' height='160' fill='${c}' opacity='.35'/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const base = { image_path: null, published: true, sort_order: 0, created_at: "2026-01-01" };

export const sampleArtworks: Artwork[] = [
  { ...base, id: "sample-1", title: "Desert Light", medium: "Acrylic on canvas", dimensions: "60 × 75 cm", year: 2025, price: 850, sold: false, description: "Warm layers of ochre and rose, painted in the late afternoon.", image_url: swatch("#f3ead8", "#d9c39a", "#b08d57") },
  { ...base, id: "sample-2", title: "Quiet Harbour", medium: "Oil on canvas", dimensions: "50 × 50 cm", year: 2024, price: 1200, sold: true, description: "Calm blues and a single warm horizon line.", image_url: swatch("#e9e2d4", "#a89a82", "#f7f1e6") },
  { ...base, id: "sample-3", title: "Garden Study No. 4", medium: "Mixed media on paper", dimensions: "30 × 40 cm", year: 2026, price: null, sold: false, description: "Part of an ongoing series of small garden studies.", image_url: swatch("#d8cbb3", "#8c6d3f", "#f3ead8") },
  { ...base, id: "sample-4", title: "Night Market", medium: "Acrylic on wood panel", dimensions: "90 × 120 cm", year: 2026, price: 2400, sold: false, description: "Colour and movement from an evening market.", image_url: swatch("#3b342b", "#1f1a15", "#c9a76b") },
];

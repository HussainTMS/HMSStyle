export type Artwork = {
  id: string;
  title: string;
  description: string | null;
  medium: string | null;
  dimensions: string | null;
  year: number | null;
  price: number | null;
  image_url: string;
  image_path: string | null;
  sold: boolean;
  published: boolean;
  sort_order: number;
  created_at: string;
};

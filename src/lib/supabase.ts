import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createBrowserClient } from "@supabase/ssr";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

/** Read-only client for server components (public data only). */
export function publicClient(): SupabaseClient | null {
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, { auth: { persistSession: false } });
}

let browser: SupabaseClient | null = null;
/** Client for the admin area in the browser (keeps the owner logged in). */
export function browserClient(): SupabaseClient {
  if (!url || !anonKey) {
    throw new Error("Supabase is not configured. Add the keys to .env.local.");
  }
  browser ??= createBrowserClient(url, anonKey);
  return browser;
}

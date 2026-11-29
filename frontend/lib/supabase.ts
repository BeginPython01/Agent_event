// Supabase client for Google login.
//
// null when the two env values are missing: then the app falls back to the
// test-account login (handy before Supabase is set up, and for screenshots).
// The publishable key is safe in the browser: it only lets people *start* a login;
// what a user can see is decided by our backend after it checks their token.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

/** The current login token, or null if not signed in. Supabase refreshes it for us. */
export async function accessToken(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

import { createClient } from "@supabase/supabase-js";

/** Client anonyme sans cookies : lecture publique, compatible avec le cache ISR. */
export const publicClient = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
  });

import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { getSupabaseEnv, getSupabaseServiceRoleKey } from "./env";

/**
 * Creates a privileged Supabase client using the service role key.
 * ONLY use on the server (Route Handlers, Server Actions, cron jobs) — never expose to the browser.
 */
export function createAdminClient() {
  const { url } = getSupabaseEnv();
  const serviceRoleKey = getSupabaseServiceRoleKey();

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

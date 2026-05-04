/**
 * Supabase クライアント（サーバー用）
 * Server Components / Route Handlers / Server Actions から使用する。
 */
import { createServerClient as createSupabaseServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/supabase";

export async function createServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("xxxx")) {
    throw new Error("Supabase credentials not configured");
  }

  const cookieStore = await cookies();

  return createSupabaseServerClient<Database>(
    url,
    key,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Components から呼ばれた場合は set 不可のため無視
          }
        },
      },
    }
  );
}

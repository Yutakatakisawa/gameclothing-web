/**
 * Supabase 管理者クライアント（Service Role Key 使用）
 * Webhook ハンドラ・シードスクリプト等のサーバーサイド処理専用。
 * クライアントサイドから絶対に使用しないこと。
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

export function createAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}

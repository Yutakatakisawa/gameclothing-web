/**
 * Supabase Database 型定義（自動生成の代わりに手動定義）
 * supabase gen types typescript コマンドでも生成可能。
 */

export type Database = {
  public: {
    Tables: {
      products: {
        Row: {
          id: string;
          slug: string;
          name: string;
          series: string;
          category: string;
          description: string | null;
          price_jpy: number;
          rakuten_id: string | null;
          rakuten_url: string | null;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["products"]["Row"], "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["products"]["Insert"]>;
        Relationships: [];
      };
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          color: string;
          size: string | null;
          sku: string;
          stock: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["product_variants"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["product_variants"]["Insert"]>;
        Relationships: [];
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          variant_id: string | null;
          url: string;
          alt: string | null;
          display_order: number;
          is_primary: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["product_images"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["product_images"]["Insert"]>;
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          stripe_payment_intent_id: string | null;
          status: string;
          customer_email: string;
          customer_name: string;
          customer_phone: string | null;
          shipping_postal_code: string;
          shipping_prefecture: string;
          shipping_city: string;
          shipping_address: string;
          shipping_building: string | null;
          subtotal_jpy: number;
          shipping_fee_jpy: number;
          total_jpy: number;
          notes: string | null;
          paid_at: string | null;
          shipped_at: string | null;
          tracking_number: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["orders"]["Row"], "id" | "created_at" | "updated_at" | "notes" | "shipped_at" | "tracking_number" | "paid_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
          notes?: string | null;
          shipped_at?: string | null;
          tracking_number?: string | null;
          paid_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["orders"]["Insert"]>;
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          variant_id: string;
          product_name: string;
          variant_label: string;
          unit_price_jpy: number;
          quantity: number;
          subtotal_jpy: number;
        };
        Insert: Omit<Database["public"]["Tables"]["order_items"]["Row"], "id"> & {
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["order_items"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      decrement_stock: {
        Args: { p_variant_id: string; p_quantity: number };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

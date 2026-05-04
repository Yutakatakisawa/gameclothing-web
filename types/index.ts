/**
 * アプリ全体で使用する型定義
 */

export type ProductSeries =
  | "GAMESON"
  | "MR_G"
  | "TRACK_CLUB"
  | "HEJIRUMAJIRU"
  | "M_PATCH"
  | "ANNIVERSARY_18"
  | "ANNIVERSARY_19"
  | "ANNIVERSARY_20"
  | "OTHER";

export type ProductCategory =
  | "tee"
  | "long_tee"
  | "sweat"
  | "hoodie"
  | "jacket"
  | "vest"
  | "pants"
  | "cap"
  | "accessory";

export type OrderStatus =
  | "pending"
  | "paid"
  | "shipped"
  | "cancelled"
  | "refunded";

export interface Product {
  id: string;
  slug: string;
  name: string;
  series: ProductSeries;
  category: ProductCategory;
  description: string | null;
  price_jpy: number;
  rakuten_id: string | null;
  rakuten_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  variants?: ProductVariant[];
  images?: ProductImage[];
}

export interface ProductVariant {
  id: string;
  product_id: string;
  color: string;
  size: string | null;
  sku: string;
  stock: number;
  is_active: boolean;
  created_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  variant_id: string | null;
  url: string;
  alt: string | null;
  display_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  stripe_payment_intent_id: string | null;
  status: OrderStatus;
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
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  variant_id: string;
  product_name: string;
  variant_label: string;
  unit_price_jpy: number;
  quantity: number;
  subtotal_jpy: number;
}

export const SERIES_LABELS: Record<ProductSeries, string> = {
  GAMESON: "GAMESON",
  MR_G: "Mr.G",
  TRACK_CLUB: "TRACK CLUB",
  HEJIRUMAJIRU: "HEJIRUMAJIRU",
  M_PATCH: '"M" PATCH',
  ANNIVERSARY_18: "18TH ANNIVERSARY",
  ANNIVERSARY_19: "19TH ANNIVERSARY",
  ANNIVERSARY_20: "20TH ANNIVERSARY",
  OTHER: "OTHER",
};

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  tee: "TEES",
  long_tee: "LONG SLEEVE",
  sweat: "SWEATS",
  hoodie: "HOODIES",
  jacket: "OUTERWEAR",
  vest: "VESTS",
  pants: "PANTS",
  cap: "CAPS",
  accessory: "ACCESSORIES",
};

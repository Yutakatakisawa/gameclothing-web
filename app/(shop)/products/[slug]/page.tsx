import { notFound } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import type { Product } from "@/types";
import ProductDetailClient from "./ProductDetailClient";

export const revalidate = 3600;

async function getProduct(slug: string): Promise<Product | null> {
  try {
    const supabase = await createServerClient();
    const { data } = await supabase
      .from("products")
      .select(`
        *,
        images:product_images(*),
        variants:product_variants(*)
      `)
      .eq("slug", slug)
      .eq("is_published", true)
      .single();
    return data as unknown as Product | null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "NOT FOUND" };
  return {
    title: product.name,
    description: product.description ?? `${product.name} - game clothing ORIGINAL`,
    openGraph: {
      images: product.images?.[0]?.url ? [product.images[0].url] : [],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  return <ProductDetailClient product={product} />;
}

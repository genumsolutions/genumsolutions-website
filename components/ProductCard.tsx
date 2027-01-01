"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, Eye } from "lucide-react";
import type { Product } from "../lib/catalog";
import { galleryImages } from "../lib/catalog";
import { getProductMedia } from "../lib/product-media";
import { useCollection } from "./collection-provider";

// U-47 (2026-09-27) owner redesign: the whole card IS the link — bare
// minimum (square photo, name, price), tight spacing, no badge/chips/CTA.
// Details live on the product page. Grid parents control columns: 2 per
// row on phones (owner: "just like the mobile app") up to 5 at xl.
// The heart toggles the user collection (stopPropagation keeps the tap
// from also navigating).
function printMeta(product: Product): string {
  if (!product.material && !product.weightGrams) return "";
  return [product.material, product.weightGrams ? `${product.weightGrams} g` : ""]
    .filter(Boolean)
    .join(" · ");
}

export default function ProductCard({ product }: { product: Product }) {
  const fallbackMedia = getProductMedia(product.category);
  const media = galleryImages(product)[0] ?? fallbackMedia.src;
  const { has, toggle } = useCollection();
  const saved = has(product.id);
  const stock = typeof product.stock === "number" ? product.stock : 0;
  const outOfStock = stock <= 0;
  const lowStock = stock > 0 && stock <= 3;
  // Project packages get their own detail page (materials, build steps, ...).
  const detailHref =
    product.productType === "Project package"
      ? `/projects/${product.id}`
      : `/products/${product.id}`;

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:shadow-md ${
        outOfStock ? "opacity-90" : ""
      }`}
    >
      <Link
        href={detailHref}
        aria-label={`Open ${product.name}`}
        className="relative block aspect-square w-full overflow-hidden bg-mist"
      >
        <Image
          src={media}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className={`object-contain transition duration-500 group-hover:scale-105 ${
            outOfStock ? "grayscale-[30%]" : ""
          }`}
        />
        {outOfStock && (
          <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-white">
            Out of stock
          </span>
        )}
        {lowStock && (
          <span className="absolute left-2 top-2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-white">
            Only {stock} left
          </span>
        )}
      </Link>
      <Link
        href={detailHref}
        aria-label={`Open ${product.name}`}
        className="block px-3 pb-3 pt-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
      >
        {/* 2026-11-13: print rows carry their material/weight here so the 3D
            catalogue answers "what is this and how big is it" without a click.
            Other catalogs never set these fields, so they render unchanged. */}
        {product.featuredPrint && (
          <span className="mb-1 block text-[10px] font-black uppercase tracking-[0.18em] text-gold-dark">
            Featured
          </span>
        )}
        {/* 2026-11-12 card standard: two lines of wrap instead of one truncated
            line, so a long product name stays readable and every card in the
            grid keeps the same text block height. */}
        <span className="line-clamp-2 min-h-[2.4em] break-words text-[13px] font-bold leading-tight text-ink [overflow-wrap:anywhere]">
          {product.name}
        </span>
        {printMeta(product) && (
          <span className="mt-0.5 block truncate text-[11px] font-medium text-muted">
            {printMeta(product)}
          </span>
        )}
        <span className="mt-0.5 flex items-center justify-between gap-2 text-xs font-black text-navy">
          <span>{product.priceLabel}</span>
          {outOfStock ? (
            <span className="font-bold text-muted">Unavailable</span>
          ) : lowStock ? (
            <span className="font-bold text-amber-700">Low stock</span>
          ) : (
            <span className="font-bold text-emerald-700">In stock</span>
          )}
        </span>
      </Link>{" "}
      <button
        type="button"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void toggle(product.id);
        }}
        aria-pressed={saved}
        aria-label={
          saved ? `Remove ${product.name} from collection` : `Save ${product.name} to collection`
        }
        className={`absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm transition hover:scale-110 ${
          saved ? "text-red-500" : "text-slate-400 hover:text-navy"
        }`}
      >
        <Heart size={16} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => window.open(`/products/${product.id}`, "_blank")}
        aria-label={saved ? `View ${product.name} details` : `View ${product.name} details`}
        className="absolute left-2 top-2 rounded-lg border border-line bg-white/90 p-2 shadow-sm transition hover:bg-white"
      >
        <Eye className="h-5 w-5 text-navy" />
      </button>
    </div>
  );
}

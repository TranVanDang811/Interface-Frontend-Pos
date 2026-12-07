import React from "react";
import { PlusIcon } from "@heroicons/react/24/solid";

export default function ProductCard({ product, onAdd }) {
  const isPrepared = product.productType === "PREPARED";
  const effectiveStock =
    isPrepared && product.availableServings != null
      ? product.availableServings
      : product.stock;
  const isOutOfStock = (effectiveStock ?? 0) <= 0 || product.status === "OUT_OF_STOCK";

  const handleKeyDown = (e) => {
    if (isOutOfStock) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onAdd(product);
    }
  };

  return (
    <div
      role="button"
      tabIndex={isOutOfStock ? -1 : 0}
      aria-disabled={isOutOfStock}
      aria-label={`${product.name}, giá ${(product.price || 0).toLocaleString()} đồng${isOutOfStock ? ", hết hàng" : ""}`}
      onClick={() => {
        if (!isOutOfStock) onAdd(product);
      }}
      onKeyDown={handleKeyDown}
      className={`group relative bg-surface rounded-2xl shadow-pos-card hover:shadow-pos-dropdown transition-all duration-200 p-3.5 flex flex-col justify-between border select-none focus:outline-none focus:ring-2 focus:ring-brand-500 ${
        isOutOfStock
          ? "opacity-60 bg-canvas-subtle border-dashed border-border cursor-not-allowed"
          : "border-border cursor-pointer hover:border-brand-500/60 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]"
      }`}
    >
      {/* Product Code Badge */}
      {product.productCode && (
        <span className="absolute top-2.5 left-2.5 bg-canvas-subtle text-content-secondary text-[11px] font-mono font-bold px-2 py-0.5 rounded-md border border-border z-10">
          {product.productCode}
        </span>
      )}

      {/* Stock badge */}
      {isOutOfStock ? (
        <span className="absolute top-2.5 right-2.5 bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 text-[11px] font-bold px-2 py-0.5 rounded-md border border-red-200 dark:border-red-800/60 z-10">
          {isPrepared ? "Hết NL" : "Hết hàng"}
        </span>
      ) : effectiveStock <= 5 ? (
        <span className="absolute top-2.5 right-2.5 bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 text-[11px] font-bold px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800/60 z-10">
          {isPrepared ? `Còn ~${effectiveStock} ${product.unit || "ly"}` : `Còn ${effectiveStock}`}
        </span>
      ) : (
        <span className="absolute top-2.5 right-2.5 text-content-muted text-[11px] font-medium z-10">
          {isPrepared ? `Pha được: ~${effectiveStock}` : `Kho: ${effectiveStock}`}
        </span>
      )}

      {/* Product Image */}
      <div className="h-28 w-full flex items-center justify-center my-2 relative overflow-hidden rounded-xl bg-canvas-subtle/50">
        <img
          src={
            product.imageUrl ||
            "https://images.unsplash.com/photo-1544816155-12df9643f363?w=140"
          }
          alt={product.name}
          className="h-24 max-w-full object-contain transition-transform duration-300 group-hover:scale-110"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src =
              "https://images.unsplash.com/photo-1544816155-12df9643f363?w=140";
          }}
        />

        {/* Hover Quick Add Indicator */}
        {!isOutOfStock && (
          <div className="absolute inset-0 bg-brand-600/10 dark:bg-brand-500/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
            <span className="bg-brand-600 text-white p-2 rounded-full shadow-md transform translate-y-2 group-hover:translate-y-0 transition-transform">
              <PlusIcon className="h-4 w-4" />
            </span>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="mt-1.5">
        <div
          className="font-bold text-sm sm:text-base text-content-primary line-clamp-2 min-h-[42px] leading-snug group-hover:text-brand-600 dark:group-hover:text-accent-400 transition-colors"
          title={product.name}
        >
          {product.name}
        </div>

        <div className="flex items-center justify-between gap-2 mt-2.5 pt-2.5 border-t border-border">
          <div>
            <span className="text-brand-600 dark:text-accent-400 font-black text-base sm:text-lg tracking-tight">
              {(product.price || 0).toLocaleString()} đ
            </span>
            <span className="text-xs font-medium text-content-muted ml-1">
              /{product.unit || "món"}
            </span>
          </div>

          {!isOutOfStock && (
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-600 group-hover:bg-emerald-500 text-white shadow-xs transition shrink-0">
              <PlusIcon className="h-5 w-5" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

import React from "react";

export default function CategoryPills({
  categories = [],
  selectedCategory,
  onSelectCategory,
  totalProductsCount = 0,
  loading = false,
}) {
  return (
    <div className="flex items-center gap-2 mb-3.5 overflow-x-auto pb-1 scrollbar-none select-none">
      <button
        onClick={() => onSelectCategory(null)}
        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all focus:outline-none focus:ring-2 focus:ring-brand-500 flex-shrink-0 ${
          selectedCategory === null
            ? "bg-brand-600 text-white shadow-sm ring-2 ring-brand-500/20"
            : "bg-surface text-content-secondary hover:text-content-primary hover:bg-canvas-subtle border border-border"
        }`}
      >
        Tất cả món ({totalProductsCount})
      </button>

      {loading ? (
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-9 w-24 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse flex-shrink-0"
            />
          ))}
        </div>
      ) : (
        categories
          ?.filter((cat) => cat.name !== "INGREDIENT")
          ?.map((cat) => {
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                key={cat.id || cat.name}
                onClick={() => onSelectCategory(cat.name)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all focus:outline-none focus:ring-2 focus:ring-brand-500 flex-shrink-0 ${
                  isSelected
                    ? "bg-brand-600 text-white shadow-sm ring-2 ring-brand-500/20"
                    : "bg-surface text-content-secondary hover:text-content-primary hover:bg-canvas-subtle border border-border"
                }`}
              >
                {cat.name}
              </button>
            );
          })
      )}
    </div>
  );
}

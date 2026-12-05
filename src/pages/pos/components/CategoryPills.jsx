import React from "react";

export default function CategoryPills({
  categories = [],
  selectedCategory,
  onSelectCategory,
  totalProductsCount = 0,
  loading = false,
}) {
  return (
    <div className="flex items-center gap-2.5 mb-4 overflow-x-auto pb-1.5 scrollbar-none select-none">
      <button
        onClick={() => onSelectCategory(null)}
        className={`min-h-[44px] px-5 py-2.5 rounded-2xl text-sm sm:text-base font-extrabold whitespace-nowrap transition-all focus:outline-none focus:ring-2 focus:ring-brand-500 flex-shrink-0 border-2 cursor-pointer active:scale-95 ${
          selectedCategory === null
            ? "bg-brand-600 text-white border-brand-400 shadow-md ring-2 ring-brand-500/25"
            : "bg-surface dark:bg-[#382D25] text-content-primary hover:bg-canvas-subtle dark:hover:bg-[#46382E] border-border-strong"
        }`}
      >
        Tất cả món ({totalProductsCount})
      </button>

      {loading ? (
        <div className="flex gap-2.5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-11 w-28 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse flex-shrink-0"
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
                className={`min-h-[44px] px-5 py-2.5 rounded-2xl text-sm sm:text-base font-extrabold whitespace-nowrap transition-all focus:outline-none focus:ring-2 focus:ring-brand-500 flex-shrink-0 border-2 cursor-pointer active:scale-95 ${
                  isSelected
                    ? "bg-brand-600 text-white border-brand-400 shadow-md ring-2 ring-brand-500/25"
                    : "bg-surface dark:bg-[#382D25] text-content-primary hover:bg-canvas-subtle dark:hover:bg-[#46382E] border-border-strong"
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

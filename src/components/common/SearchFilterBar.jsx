import React from "react";
import { MagnifyingGlassIcon, XMarkIcon, FunnelIcon } from "@heroicons/react/24/solid";
import { Button } from "@material-tailwind/react";

export default function SearchFilterBar({
  keyword = "",
  onKeywordChange,
  placeholder = "Tìm kiếm...",
  children,
  onReset,
  onSubmit,
  isSearching = false,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface p-4 rounded-2xl shadow-pos-card border border-border flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between transition-colors"
    >
      <div className="flex-1 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        {/* Search input with icon */}
        <div className="relative flex-1 min-w-[200px]">
          <MagnifyingGlassIcon className="w-4 h-4 text-content-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => onKeywordChange?.(e.target.value)}
            placeholder={placeholder}
            className="w-full pl-9.5 pr-8 py-2 text-xs sm:text-sm bg-surface text-content-primary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-all font-medium placeholder:text-content-muted"
          />
          {keyword && (
            <button
              type="button"
              onClick={() => onKeywordChange?.("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-content-muted hover:text-content-primary p-0.5 transition-colors"
            >
              <XMarkIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Custom filter dropdowns / pills */}
        {children && (
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {children}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 justify-end pt-1 md:pt-0">
        {onReset && (
          <Button
            type="button"
            size="sm"
            variant="text"
            onClick={onReset}
            className="normal-case text-xs font-semibold px-3 text-content-secondary hover:text-content-primary rounded-xl"
          >
            Đặt lại
          </Button>
        )}
        <Button
          type="submit"
          size="sm"
          disabled={isSearching}
          className="flex items-center gap-1.5 normal-case text-xs font-bold bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white shadow-xs px-4 py-2 rounded-xl transition"
        >
          <FunnelIcon className="w-3.5 h-3.5" />
          Lọc dữ liệu
        </Button>
      </div>
    </form>
  );
}

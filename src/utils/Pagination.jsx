import React from "react";
import { Button } from "@material-tailwind/react";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";

export default function Pagination({
  page = 0,
  totalPages = 1,
  onPageChange,
}) {
  if (!totalPages || totalPages <= 1) return null;

  // page is 0-indexed internally from parent props
  const currentPage = page + 1;

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages = [];
    if (currentPage <= 4) {
      for (let i = 1; i <= 5; i++) {
        pages.push(i);
      }
      pages.push("...");
      pages.push(totalPages);
    } else if (currentPage >= totalPages - 3) {
      pages.push(1);
      pages.push("...");
      for (let i = totalPages - 4; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      pages.push("...");
      pages.push(currentPage - 1);
      pages.push(currentPage);
      pages.push(currentPage + 1);
      pages.push("...");
      pages.push(totalPages);
    }

    return pages;
  };

  const pages = getPageNumbers();

  return (
    <nav
      role="navigation"
      aria-label="Điều hướng phân trang"
      className="flex flex-wrap items-center justify-between sm:justify-end gap-2 mt-4 px-4 py-3 select-none border-t border-border"
    >
      <div className="hidden sm:block text-xs text-content-secondary font-medium sm:mr-3">
        Trang <span className="font-bold text-content-primary">{currentPage}</span> /{" "}
        <span className="font-bold text-content-primary">{totalPages}</span>
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          size="sm"
          variant="outlined"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold normal-case border-border text-content-primary hover:bg-brand-50/50 dark:hover:bg-surface-elevated rounded-xl disabled:opacity-40"
          aria-label="Trang trước"
        >
          <ChevronLeftIcon className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Trước</span>
        </Button>

        <div className="hidden sm:flex items-center gap-1">
          {pages.map((p, idx) => {
            if (p === "...") {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-2 py-1 text-xs text-content-muted font-bold"
                  aria-hidden="true"
                >
                  …
                </span>
              );
            }

            const isCurrent = p === currentPage;
            return (
              <Button
                key={p}
                size="sm"
                variant={isCurrent ? "filled" : "text"}
                onClick={() => onPageChange(p)}
                className={`min-w-[32px] h-8 px-2 py-1 text-xs font-bold rounded-xl transition-all ${
                  isCurrent
                    ? "bg-brand-600 text-white shadow-xs shadow-brand-600/20"
                    : "text-content-secondary hover:text-content-primary hover:bg-brand-50/50 dark:hover:bg-surface-elevated"
                }`}
                aria-current={isCurrent ? "page" : undefined}
                aria-label={`Trang ${p}`}
              >
                {p}
              </Button>
            );
          })}
        </div>

        {/* Mobile compact page indicator */}
        <span className="sm:hidden text-xs font-bold px-2.5 py-1 bg-surface-elevated text-content-primary rounded-xl border border-border">
          {currentPage} / {totalPages}
        </span>

        <Button
          size="sm"
          variant="outlined"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold normal-case border-border text-content-primary hover:bg-brand-50/50 dark:hover:bg-surface-elevated rounded-xl disabled:opacity-40"
          aria-label="Trang sau"
        >
          <span className="hidden sm:inline">Sau</span>
          <ChevronRightIcon className="h-3.5 w-3.5" />
        </Button>
      </div>
    </nav>
  );
}

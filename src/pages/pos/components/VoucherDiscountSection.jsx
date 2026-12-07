import React, { useMemo, useRef, useEffect, useLayoutEffect, useState } from "react";
import PropTypes from "prop-types";
import { XMarkIcon, ChevronDownIcon, TicketIcon, CheckCircleIcon } from "@heroicons/react/24/solid";

function formatExpiry(dateValue) {
  if (!dateValue) return "";
  try {
    return new Date(dateValue).toLocaleDateString("vi-VN");
  } catch {
    return "";
  }
}

export default function VoucherDiscountSection({
  voucherCode,
  appliedDiscount,
  voucherAmount,
  activeDiscounts = [],
  activeLoading = false,
  showDiscountList,
  onVoucherCodeChange,
  onApplyCode,
  onSelectDiscount,
  onRemoveDiscount,
  onToggleList,
  onOpenList,
  onCloseList,
}) {
  const containerRef = useRef(null);
  const [openUpward, setOpenUpward] = useState(true);

  // Determine whether floating popover fits better above (avoiding bottom overflow) or below
  const updatePopoverDirection = () => {
    if (!containerRef.current || typeof window === "undefined") return;
    const rect = containerRef.current.getBoundingClientRect();
    const headerOffset = 68;
    const estimatedPopoverHeight = 250;
    const spaceAbove = rect.top - headerOffset;
    const spaceBelow = window.innerHeight - rect.bottom;
    setOpenUpward(spaceAbove >= estimatedPopoverHeight || spaceAbove >= spaceBelow);
  };

  useLayoutEffect(() => {
    if (!showDiscountList) return undefined;
    updatePopoverDirection();
    window.addEventListener("resize", updatePopoverDirection);
    return () => window.removeEventListener("resize", updatePopoverDirection);
  }, [showDiscountList]);

  // Close popover when clicking outside the voucher card
  useEffect(() => {
    if (!showDiscountList || !onCloseList) return undefined;
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        onCloseList();
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [showDiscountList, onCloseList]);

  // Filter active vouchers when cashier types a query, unless it matches the currently applied voucher
  const visibleDiscounts = useMemo(() => {
    const query = (voucherCode || "").trim().toLowerCase();
    const appliedCode = (appliedDiscount?.code || "").trim().toLowerCase();
    if (!query || (appliedCode && query === appliedCode)) {
      return activeDiscounts;
    }
    return activeDiscounts.filter((d) => {
      const code = (d.code || "").toLowerCase();
      const name = (d.name || d.description || "").toLowerCase();
      return code.includes(query) || name.includes(query);
    });
  }, [activeDiscounts, voucherCode, appliedDiscount]);

  const handleOpenPicker = () => {
    if (showDiscountList) return;
    if (onOpenList) {
      onOpenList();
    } else {
      onToggleList();
    }
  };

  const isFiltered =
    visibleDiscounts.length !== activeDiscounts.length && activeDiscounts.length > 0;

  return (
    <section ref={containerRef} className="relative p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-sm font-extrabold text-content-primary uppercase tracking-wide">
          Mã giảm giá / Voucher
        </h2>

        <button
          type="button"
          onClick={onToggleList}
          className="h-9 px-3 rounded-lg bg-canvas-subtle dark:bg-[#2F2620] border border-border-strong text-xs font-bold text-brand-600 dark:text-accent-300 hover:border-brand-500 flex items-center gap-1.5 flex-shrink-0 transition cursor-pointer active:scale-95"
        >
          <TicketIcon className="w-3.5 h-3.5" />
          <span>
            {activeDiscounts.length > 0
              ? `${activeDiscounts.length} voucher khả dụng`
              : "Chọn voucher"}
          </span>
          <ChevronDownIcon
            className={`w-3.5 h-3.5 transition-transform ${showDiscountList ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {/* Input code (click or focus opens compact floating voucher popover) */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <input
            type="text"
            placeholder="Bấm để chọn hoặc nhập mã voucher..."
            value={voucherCode}
            onFocus={handleOpenPicker}
            onClick={handleOpenPicker}
            onChange={(e) => {
              onVoucherCodeChange(e);
              if (!showDiscountList && onOpenList) {
                onOpenList();
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onApplyCode();
              }
            }}
            className="w-full h-11 px-3.5 pr-10 border border-border-strong rounded-xl text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas-subtle/60 dark:bg-[#191411] text-content-primary placeholder:text-content-muted cursor-pointer"
          />
          {voucherCode && (
            <button
              type="button"
              onClick={onRemoveDiscount}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-content-muted hover:text-red-500 transition cursor-pointer"
              title="Xóa mã"
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onApplyCode}
          className="h-11 px-5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-extrabold transition shadow-xs whitespace-nowrap cursor-pointer active:scale-95"
        >
          Áp dụng
        </button>
      </div>

      {/* Compact applied voucher indicator */}
      {appliedDiscount && (
        <div className="mt-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 rounded-xl px-3 py-1.5 flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono font-bold text-emerald-800 dark:text-emerald-200 uppercase bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded shrink-0">
              {appliedDiscount.code}
            </span>
            <span className="text-emerald-700 dark:text-emerald-300 font-bold truncate">
              Giảm -{voucherAmount.toLocaleString()} đ
            </span>
          </div>
          <button
            type="button"
            onClick={onRemoveDiscount}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-emerald-700 dark:text-emerald-300 hover:text-red-500 transition cursor-pointer shrink-0"
            title="Bỏ áp dụng mã"
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Compact floating popover so opening 10+ vouchers never stretches the card or page */}
      {showDiscountList && (
        <div
          className={`absolute left-0 right-0 z-30 rounded-2xl border border-border-strong bg-surface shadow-2xl overflow-hidden ${
            openUpward ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          <div className="px-3 py-2 bg-canvas-subtle dark:bg-[#241C17] border-b border-border flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <TicketIcon className="w-3.5 h-3.5 text-brand-600 dark:text-accent-300 shrink-0" />
              <span className="text-[11px] font-extrabold uppercase tracking-wide text-content-secondary truncate">
                {isFiltered
                  ? `Tìm thấy ${visibleDiscounts.length}/${activeDiscounts.length} voucher`
                  : `Voucher hoạt động (${activeDiscounts.length})`}
              </span>
              {activeLoading && (
                <span className="text-[11px] text-brand-500 font-medium shrink-0">
                  đang tải...
                </span>
              )}
            </div>

            {onCloseList && (
              <button
                type="button"
                onClick={onCloseList}
                className="w-6 h-6 flex items-center justify-center rounded-md text-content-muted hover:text-content-primary hover:bg-surface transition cursor-pointer shrink-0"
                title="Đóng danh sách"
                aria-label="Đóng danh sách voucher"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
            )}
          </div>

          {visibleDiscounts.length > 0 ? (
            <>
              <div className="max-h-48 overflow-y-auto overscroll-contain p-1.5 space-y-1">
                {visibleDiscounts.map((d) => {
                  const isSelected =
                    appliedDiscount &&
                    (appliedDiscount.id === d.id ||
                      appliedDiscount.code?.toUpperCase() === d.code?.toUpperCase());
                  const remainingUses =
                    d.usageLimit > 0 ? Math.max(0, d.usageLimit - (d.usedCount || 0)) : null;
                  const expiryStr = formatExpiry(d.endDate);

                  return (
                    <button
                      key={d.id || d.code}
                      type="button"
                      onClick={() => (isSelected ? onRemoveDiscount() : onSelectDiscount(d))}
                      className={`w-full min-h-[44px] px-2.5 py-1.5 text-left rounded-xl border transition flex items-center justify-between gap-2 group cursor-pointer active:scale-[0.99] ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30"
                          : "border-border bg-canvas-subtle/40 dark:bg-[#2A221C] hover:border-brand-500 hover:bg-canvas-subtle dark:hover:bg-[#332922]"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-mono font-extrabold text-[11px] px-1.5 py-0.5 rounded bg-brand-50 dark:bg-[#3A2F28] text-brand-700 dark:text-accent-300 shrink-0 group-hover:underline">
                            {d.code}
                          </span>
                          {isSelected && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-600 text-white shrink-0">
                              <CheckCircleIcon className="w-3 h-3" />
                              Đang dùng
                            </span>
                          )}
                          <span className="text-xs font-semibold text-content-primary truncate">
                            {d.name || d.description || `Giảm ${(Number(d.value) || 0).toLocaleString()}đ`}
                          </span>
                        </div>
                        {(expiryStr || remainingUses !== null) && (
                          <div className="text-[11px] text-content-secondary mt-0.5 flex items-center gap-2 leading-tight">
                            {expiryStr && <span>HSD {expiryStr}</span>}
                            {remainingUses !== null && <span>• Còn {remainingUses} lượt</span>}
                          </div>
                        )}
                      </div>

                      <span className="text-xs sm:text-sm font-mono font-black text-emerald-600 dark:text-emerald-400 shrink-0">
                        -{(Number(d.value) || 0).toLocaleString()} đ
                      </span>
                    </button>
                  );
                })}
              </div>

              {visibleDiscounts.length > 4 && (
                <div className="px-3 py-1 bg-canvas-subtle/70 dark:bg-[#241C17] border-t border-border text-[10px] font-medium text-content-muted text-center">
                  Cuộn để xem thêm ({visibleDiscounts.length} mã)
                </div>
              )}
            </>
          ) : (
            <div className="p-3.5 text-center text-xs text-content-secondary">
              {activeLoading ? (
                <span>Đang kiểm tra các voucher đang hoạt động...</span>
              ) : activeDiscounts.length === 0 ? (
                <span>Hiện chưa có voucher nào đang hoạt động.</span>
              ) : (
                <span>Không tìm thấy voucher khớp &ldquo;{voucherCode}&rdquo;.</span>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

VoucherDiscountSection.propTypes = {
  voucherCode: PropTypes.string,
  appliedDiscount: PropTypes.object,
  voucherAmount: PropTypes.number,
  activeDiscounts: PropTypes.array,
  activeLoading: PropTypes.bool,
  showDiscountList: PropTypes.bool,
  onVoucherCodeChange: PropTypes.func.isRequired,
  onApplyCode: PropTypes.func.isRequired,
  onSelectDiscount: PropTypes.func.isRequired,
  onRemoveDiscount: PropTypes.func.isRequired,
  onToggleList: PropTypes.func.isRequired,
  onOpenList: PropTypes.func,
  onCloseList: PropTypes.func,
};

import React from "react";
import PropTypes from "prop-types";
import { XMarkIcon, ChevronDownIcon } from "@heroicons/react/24/solid";

export default function VoucherDiscountSection({
  voucherCode,
  appliedDiscount,
  voucherAmount,
  activeDiscounts = [],
  showDiscountList,
  onVoucherCodeChange,
  onApplyCode,
  onSelectDiscount,
  onRemoveDiscount,
  onToggleList,
}) {
  return (
    <section className="p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-sm font-extrabold text-content-primary uppercase tracking-wide">
          Mã giảm giá / Voucher
        </h2>

        {activeDiscounts.length > 0 && (
          <button
            type="button"
            onClick={onToggleList}
            className="h-9 px-3 rounded-lg bg-canvas-subtle dark:bg-[#2F2620] border border-border-strong text-xs font-bold text-brand-600 dark:text-accent-300 hover:border-brand-500 flex items-center gap-1 flex-shrink-0 transition cursor-pointer"
          >
            <span>{activeDiscounts.length} mã khả dụng</span>
            <ChevronDownIcon className={`w-3.5 h-3.5 transition-transform ${showDiscountList ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>

      {/* Input code */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <input
            type="text"
            placeholder="Nhập mã (VD: COFFEE10)..."
            value={voucherCode}
            onChange={onVoucherCodeChange}
            className="w-full h-11 px-3.5 pr-10 border border-border-strong rounded-xl text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas-subtle/60 dark:bg-[#191411] text-content-primary placeholder:text-content-muted"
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

      {/* Applied voucher card */}
      {appliedDiscount && (
        <div className="mt-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 rounded-xl p-2.5 flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-emerald-800 dark:text-emerald-200 uppercase bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded">
              {appliedDiscount.code}
            </span>
            <span className="text-emerald-700 dark:text-emerald-300 font-bold">
              Giảm -{voucherAmount.toLocaleString()} đ
            </span>
          </div>
          <button
            type="button"
            onClick={onRemoveDiscount}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-emerald-700 dark:text-emerald-300 hover:text-red-500 transition cursor-pointer"
            title="Bỏ áp dụng mã"
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Quick discount chips */}
      {showDiscountList && activeDiscounts.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-2">
          {activeDiscounts.map((d) => (
            <button
              key={d.id || d.code}
              type="button"
              onClick={() => onSelectDiscount(d)}
              className="p-3 text-left rounded-xl border border-border-strong bg-canvas-subtle/60 dark:bg-[#2F2620] hover:border-brand-500 transition flex items-center justify-between group cursor-pointer"
            >
              <div className="min-w-0 pr-2">
                <div className="font-mono font-bold text-xs sm:text-sm text-brand-600 dark:text-accent-300 group-hover:underline truncate">
                  {d.code}
                </div>
                <div className="text-[11px] text-content-secondary line-clamp-1">
                  {d.description || `Giảm ${(d.value || 0).toLocaleString()}đ`}
                </div>
              </div>
              <span className="text-xs sm:text-sm font-extrabold text-emerald-600 dark:text-emerald-400 shrink-0">
                -{(Number(d.value) || 0).toLocaleString()}đ
              </span>
            </button>
          ))}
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
  showDiscountList: PropTypes.bool,
  onVoucherCodeChange: PropTypes.func.isRequired,
  onApplyCode: PropTypes.func.isRequired,
  onSelectDiscount: PropTypes.func.isRequired,
  onRemoveDiscount: PropTypes.func.isRequired,
  onToggleList: PropTypes.func.isRequired,
};

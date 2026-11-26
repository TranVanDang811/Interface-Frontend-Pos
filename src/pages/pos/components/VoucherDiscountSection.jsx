import React from "react";
import PropTypes from "prop-types";
import { TicketIcon, XMarkIcon, ChevronDownIcon } from "@heroicons/react/24/solid";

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
    <div className="bg-canvas-subtle/80 rounded-2xl p-4 sm:p-5 border border-border mb-4 shadow-2xs">
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <TicketIcon className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-content-primary uppercase tracking-wide">
              Mã Giảm Giá / Voucher
            </h2>
            <p className="text-[11px] text-content-muted">Áp dụng phiếu giảm giá đơn hàng</p>
          </div>
        </div>

        {activeDiscounts.length > 0 && (
          <button
            type="button"
            onClick={onToggleList}
            className="text-xs font-bold text-brand-600 dark:text-accent-400 hover:underline flex items-center gap-1"
          >
            <span>{activeDiscounts.length} mã khả dụng</span>
            <ChevronDownIcon className={`w-3.5 h-3.5 transition-transform ${showDiscountList ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>

      {/* Input code */}
      <div className="flex items-center gap-2 mb-2">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Nhập mã voucher (VD: COFFEE10)..."
            value={voucherCode}
            onChange={onVoucherCodeChange}
            className="w-full h-10 px-3 border border-border rounded-xl text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
          />
          {voucherCode && (
            <button
              type="button"
              onClick={onRemoveDiscount}
              className="absolute right-2.5 top-2.5 text-content-muted hover:text-content-primary"
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onApplyCode}
          className="h-10 px-4 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition shadow-xs whitespace-nowrap"
        >
          Áp dụng
        </button>
      </div>

      {/* Applied voucher card */}
      {appliedDiscount && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-2.5 flex items-center justify-between mt-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-emerald-800 dark:text-emerald-200 uppercase bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded">
              {appliedDiscount.code}
            </span>
            <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
              Giảm -{voucherAmount.toLocaleString()} đ
            </span>
          </div>
          <button
            type="button"
            onClick={onRemoveDiscount}
            className="text-emerald-700 dark:text-emerald-300 hover:text-red-500 font-bold p-1"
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
              className="p-2.5 text-left rounded-xl border border-border bg-surface hover:border-brand-500/60 hover:bg-canvas-subtle transition flex items-center justify-between group"
            >
              <div>
                <div className="font-mono font-bold text-xs text-brand-600 dark:text-accent-400 group-hover:underline">
                  {d.code}
                </div>
                <div className="text-[11px] text-content-muted line-clamp-1">
                  {d.description || `Giảm ${(d.value || 0).toLocaleString()}đ`}
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                -{(Number(d.value) || 0).toLocaleString()}đ
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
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

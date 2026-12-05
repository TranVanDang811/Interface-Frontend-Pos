import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { XMarkIcon } from "@heroicons/react/24/solid";

const QUICK_DENOMINATIONS = [
  { label: "+10k", value: 10000 },
  { label: "+20k", value: 20000 },
  { label: "+50k", value: 50000 },
  { label: "+100k", value: 100000 },
  { label: "+200k", value: 200000 },
  { label: "+500k", value: 500000 },
];

export default function QuickCashCalculator({
  totalAmount,
  customerMoney,
  onCustomerMoneyChange,
  onQuickAdd,
  onSetExact,
  onClear,
}) {
  const safeCustomerMoney = Number(customerMoney) || 0;
  const change = Math.max(0, safeCustomerMoney - totalAmount);
  const isShort = safeCustomerMoney > 0 && safeCustomerMoney < totalAmount;
  const shortage = Math.max(0, totalAmount - safeCustomerMoney);

  // Smart suggestions strictly greater than order total (avoid duplicating "Đúng số tiền")
  const smartSuggestions = useMemo(() => {
    if (totalAmount <= 0) return [];
    const suggestions = new Set();

    const round50k = Math.ceil(totalAmount / 50000) * 50000;
    if (round50k > totalAmount) suggestions.add(round50k);

    const round100k = Math.ceil(totalAmount / 100000) * 100000;
    if (round100k > totalAmount) suggestions.add(round100k);

    if (totalAmount < 200000) suggestions.add(200000);
    if (totalAmount < 500000) suggestions.add(500000);

    return Array.from(suggestions)
      .sort((a, b) => a - b)
      .slice(0, 4);
  }, [totalAmount]);

  return (
    <div className="pt-5 border-t border-border space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-extrabold text-content-primary uppercase tracking-wide">
          Tiền khách đưa
        </h2>

        <button
          type="button"
          onClick={onSetExact}
          className="h-11 px-4 text-sm font-extrabold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-xs transition active:scale-95 flex-shrink-0 cursor-pointer"
        >
          ✓ Đúng số tiền ({totalAmount.toLocaleString()} đ)
        </button>
      </div>

      {/* Input box */}
      <div className="relative">
        <input
          type="number"
          min="0"
          value={customerMoney === 0 ? "" : customerMoney}
          onChange={(e) => onCustomerMoneyChange(Math.max(0, parseInt(e.target.value, 10) || 0))}
          placeholder="Nhập số tiền khách đưa..."
          className="w-full h-14 px-4 pr-14 border-2 border-border-strong rounded-xl text-2xl font-mono font-black focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-canvas-subtle/60 dark:bg-[#191411] text-content-primary placeholder:text-content-muted"
        />
        {customerMoney > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-canvas-subtle dark:bg-[#2F2620] hover:bg-red-50 dark:hover:bg-red-950/40 text-content-secondary hover:text-red-500 rounded-xl border border-border-strong transition cursor-pointer"
            title="Xóa số tiền về 0"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Smart Round Suggestions */}
      {smartSuggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-content-secondary font-semibold mr-1">Gợi ý chẵn:</span>
          {smartSuggestions.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => onCustomerMoneyChange(amt)}
              className={`h-11 px-4 text-sm font-mono font-extrabold rounded-xl border transition cursor-pointer active:scale-95 ${
                safeCustomerMoney === amt
                  ? "bg-brand-600 text-white border-brand-500 shadow-xs"
                  : "bg-canvas-subtle/80 dark:bg-[#2F2620] border-border-strong text-content-primary hover:border-brand-500"
              }`}
            >
              {amt.toLocaleString()} đ
            </button>
          ))}
        </div>
      )}

      {/* Quick Denominations */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {QUICK_DENOMINATIONS.map((denom) => (
          <button
            key={denom.value}
            type="button"
            onClick={() => onQuickAdd(denom.value)}
            className="h-12 px-2 bg-canvas-subtle/80 dark:bg-[#2F2620] hover:bg-brand-50 dark:hover:bg-[#3A2F28] border border-border-strong hover:border-brand-500 rounded-xl text-sm sm:text-base font-mono font-extrabold text-content-primary transition active:scale-95 cursor-pointer"
          >
            {denom.label}
          </button>
        ))}
      </div>

      {/* Change / Shortage Banner */}
      <div
        className={`rounded-xl px-4 py-3.5 border flex items-center justify-between gap-2 ${
          isShort
            ? "bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-700 dark:text-red-300"
            : safeCustomerMoney >= totalAmount
            ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
            : "bg-canvas-subtle/70 border-border text-content-primary"
        }`}
      >
        <span className="text-xs sm:text-sm font-bold uppercase tracking-wide">
          {isShort ? "Khách còn thiếu" : "Tiền thối lại cho khách"}
        </span>

        <span
          className={`text-2xl font-mono font-black ${
            isShort
              ? "text-red-600 dark:text-red-400"
              : "text-emerald-600 dark:text-emerald-400"
          }`}
        >
          {isShort
            ? `-${shortage.toLocaleString()} đ`
            : `${change.toLocaleString()} đ`}
        </span>
      </div>
    </div>
  );
}

QuickCashCalculator.propTypes = {
  totalAmount: PropTypes.number.isRequired,
  customerMoney: PropTypes.number.isRequired,
  onCustomerMoneyChange: PropTypes.func.isRequired,
  onQuickAdd: PropTypes.func.isRequired,
  onSetExact: PropTypes.func.isRequired,
  onClear: PropTypes.func.isRequired,
};

import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { BanknotesIcon, CalculatorIcon, XMarkIcon } from "@heroicons/react/24/solid";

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

  // Smart suggestions based on order total
  const smartSuggestions = useMemo(() => {
    if (totalAmount <= 0) return [];
    const suggestions = new Set();
    suggestions.add(totalAmount);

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
    <div className="bg-canvas-subtle/80 rounded-2xl p-4 sm:p-5 border border-border mb-4 shadow-2xs">
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CalculatorIcon className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-content-primary uppercase tracking-wide">
              Tiền Khách Đưa & Tiền Thừa
            </h2>
            <p className="text-[11px] text-content-muted">Nhập số tiền hoặc bấm mệnh giá nhanh</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSetExact}
          className="px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-lg transition"
        >
          Đúng số tiền
        </button>
      </div>

      {/* Input box */}
      <div className="relative mb-3">
        <input
          type="number"
          min="0"
          value={customerMoney === 0 ? "" : customerMoney}
          onChange={(e) => onCustomerMoneyChange(Math.max(0, parseInt(e.target.value, 10) || 0))}
          placeholder="Nhập số tiền khách đưa (VND)..."
          className="w-full h-12 px-4 pr-12 border border-border rounded-xl text-lg font-mono font-extrabold focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
        />
        {customerMoney > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-3 top-3 text-content-muted hover:text-content-primary p-1 rounded-md"
            title="Xóa tiền"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Smart Round Suggestions */}
      {smartSuggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
          <span className="text-[11px] text-content-muted font-medium mr-1">Gợi ý chẵn:</span>
          {smartSuggestions.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => onCustomerMoneyChange(amt)}
              className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border transition ${
                safeCustomerMoney === amt
                  ? "bg-brand-600 text-white border-brand-600 shadow-xs"
                  : "bg-surface border-border text-content-secondary hover:border-brand-500/50 hover:bg-canvas"
              }`}
            >
              {amt.toLocaleString()} đ
            </button>
          ))}
        </div>
      )}

      {/* Quick Denominations */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 mb-3.5">
        {QUICK_DENOMINATIONS.map((denom) => (
          <button
            key={denom.value}
            type="button"
            onClick={() => onQuickAdd(denom.value)}
            className="py-1.5 px-2 bg-surface hover:bg-canvas border border-border hover:border-brand-500/40 rounded-lg text-xs font-mono font-bold text-content-primary transition shadow-2xs active:scale-95"
          >
            {denom.label}
          </button>
        ))}
      </div>

      {/* Change / Shortage Banner */}
      <div
        className={`rounded-xl p-3 border flex items-center justify-between ${
          isShort
            ? "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300"
            : safeCustomerMoney >= totalAmount
            ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200"
            : "bg-surface border-border text-content-primary"
        }`}
      >
        <span className="text-xs font-bold uppercase tracking-wide">
          {isShort ? "Khách còn thiếu" : "Tiền thối lại cho khách"}
        </span>

        <span
          className={`text-lg font-mono font-black ${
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

import React from "react";
import PropTypes from "prop-types";
import { SparklesIcon, TicketIcon, CheckCircleIcon } from "@heroicons/react/24/solid";

const METHOD_LABELS = {
  CASH: "Tiền mặt",
  BANK_TRANSFER: "Chuyển khoản QR",
  MOMO: "Ví MoMo",
  CREDIT_CARD: "Thẻ / Quẹt POS",
};

export default function OrderSummaryColumn({
  order = [],
  subtotal = 0,
  voucherAmount = 0,
  appliedVoucherCode = "",
  pointDiscount = 0,
  totalAfterDiscount = 0,
  paymentMethod = "CASH",
  customerMoney = 0,
  customerName = "",
  isSubmitting = false,
  onConfirmPayment,
}) {
  const totalItems = order.reduce((s, i) => s + (Number(i.quantity) || 0), 0);
  const safeCustomerMoney = Number(customerMoney) || 0;
  const isCash = paymentMethod === "CASH";
  const isShort = isCash && safeCustomerMoney < totalAfterDiscount;
  const shortage = Math.max(0, totalAfterDiscount - safeCustomerMoney);
  const change = Math.max(0, safeCustomerMoney - totalAfterDiscount);

  return (
    <div className="bg-surface rounded-2xl p-5 sm:p-6 border-2 border-border-strong shadow-sm flex flex-col justify-between gap-5 select-none">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
        <span className="text-sm font-extrabold text-content-primary uppercase tracking-wide">
          Tổng kết thanh toán
        </span>
        <span className="text-xs font-mono font-bold bg-canvas-subtle px-2.5 py-1 rounded-full border border-border text-content-secondary">
          {totalItems} món
        </span>
      </div>

      {/* Hero Total Box */}
      <div className="rounded-2xl bg-canvas-subtle/80 dark:bg-[#191411] border border-border p-5 text-center space-y-1.5">
        <div className="text-xs font-bold uppercase tracking-widest text-content-secondary">
          Tổng tiền cần thu
        </div>
        <div className="text-4xl sm:text-5xl font-mono font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
          {totalAfterDiscount.toLocaleString()} đ
        </div>
      </div>

      {/* Compact Breakdown */}
      <div className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between text-content-secondary">
          <span>Tiền hàng ({totalItems} món)</span>
          <span className="font-mono font-bold text-content-primary">
            {subtotal.toLocaleString()} đ
          </span>
        </div>

        <div className="flex items-center justify-between text-content-secondary">
          <span>Phương thức</span>
          <span className="font-bold text-content-primary">
            {METHOD_LABELS[paymentMethod] || paymentMethod}
          </span>
        </div>

        <div className="flex items-center justify-between text-content-secondary">
          <span>Khách hàng</span>
          <span className="font-semibold text-content-primary truncate max-w-[180px]">
            {customerName?.trim() || "Khách vãng lai"}
          </span>
        </div>

        {voucherAmount > 0 && (
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
            <span className="flex items-center gap-1.5">
              <TicketIcon className="w-4 h-4" />
              <span>Voucher {appliedVoucherCode ? `(${appliedVoucherCode})` : ""}</span>
            </span>
            <span className="font-mono font-bold">-{voucherAmount.toLocaleString()} đ</span>
          </div>
        )}

        {pointDiscount > 0 && (
          <div className="flex items-center justify-between text-amber-600 dark:text-amber-400">
            <span className="flex items-center gap-1.5">
              <SparklesIcon className="w-4 h-4" />
              <span>Điểm tích lũy</span>
            </span>
            <span className="font-mono font-bold">-{pointDiscount.toLocaleString()} đ</span>
          </div>
        )}
      </div>

      {/* Cash Reconciliation Banner */}
      {isCash && (
        <div className="pt-3 border-t border-border space-y-2.5">
          <div className="flex items-center justify-between text-sm text-content-secondary">
            <span>Tiền khách đưa</span>
            <span className="font-mono font-extrabold text-content-primary text-base">
              {safeCustomerMoney.toLocaleString()} đ
            </span>
          </div>

          <div
            className={`rounded-xl px-4 py-3.5 border flex items-center justify-between gap-2 ${
              isShort
                ? "bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-700 dark:text-red-300"
                : "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
            }`}
          >
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wide">
              {isShort ? "Khách còn thiếu" : "Tiền thối lại"}
            </span>
            <span
              className={`text-2xl font-mono font-black ${
                isShort
                  ? "text-red-600 dark:text-red-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {isShort ? `-${shortage.toLocaleString()} đ` : `${change.toLocaleString()} đ`}
            </span>
          </div>
        </div>
      )}

      {/* Primary Action CTA */}
      {onConfirmPayment && (
        <button
          type="button"
          onClick={onConfirmPayment}
          disabled={isSubmitting || order.length === 0 || isShort}
          className="w-full h-16 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-200 dark:disabled:bg-[#2F2620] disabled:text-slate-500 dark:disabled:text-content-muted disabled:border disabled:border-border disabled:pointer-events-none text-white rounded-xl font-black text-base sm:text-lg transition shadow-md shadow-emerald-700/20 active:scale-[0.99] flex items-center justify-center gap-2.5 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Đang xử lý thanh toán...</span>
            </>
          ) : isShort ? (
            <span>Thiếu {shortage.toLocaleString()} đ</span>
          ) : (
            <>
              <CheckCircleIcon className="w-6 h-6" />
              <span>Xác nhận thanh toán (F4)</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}

OrderSummaryColumn.propTypes = {
  order: PropTypes.array,
  subtotal: PropTypes.number,
  voucherAmount: PropTypes.number,
  appliedVoucherCode: PropTypes.string,
  pointDiscount: PropTypes.number,
  totalAfterDiscount: PropTypes.number,
  paymentMethod: PropTypes.string,
  customerMoney: PropTypes.number,
  customerName: PropTypes.string,
  isSubmitting: PropTypes.bool,
  onConfirmPayment: PropTypes.func,
};

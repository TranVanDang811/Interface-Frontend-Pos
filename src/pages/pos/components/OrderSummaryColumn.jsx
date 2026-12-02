import React from "react";
import PropTypes from "prop-types";
import { ShoppingBagIcon, CheckCircleIcon, SparklesIcon, TicketIcon } from "@heroicons/react/24/solid";

export default function OrderSummaryColumn({
  order = [],
  subtotal = 0,
  voucherAmount = 0,
  pointDiscount = 0,
  totalAfterDiscount = 0,
  paymentMethod = "CASH",
  customerMoney = 0,
  isSubmitting = false,
  onConfirmPayment,
}) {
  const safeCustomerMoney = Number(customerMoney) || 0;
  const isCashInsufficient = paymentMethod === "CASH" && safeCustomerMoney < totalAfterDiscount;

  return (
    <div className="w-full lg:w-[380px] xl:w-[420px] bg-canvas flex flex-col h-full border-t lg:border-t-0 lg:border-l border-border select-none">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-border bg-surface flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingBagIcon className="w-5 h-5 text-brand-600 dark:text-accent-400" />
          <h2 className="text-base font-bold text-content-primary">
            Chi Tiết Đơn Hàng
          </h2>
        </div>
        <span className="text-xs font-mono font-bold bg-canvas-subtle px-2.5 py-1 rounded-full border border-border text-content-secondary">
          {order.reduce((s, i) => s + (Number(i.quantity) || 0), 0)} món
        </span>
      </div>

      {/* Item list */}
      <div className="flex-1 max-h-[320px] lg:max-h-none overflow-y-auto p-4 space-y-2.5">
        {order.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-content-muted text-xs">
            Giỏ hàng trống
          </div>
        ) : (
          order.map((item) => (
            <div
              key={item.id}
              className="bg-surface rounded-xl p-3 border border-border flex items-start justify-between gap-2 shadow-2xs"
            >
              <div className="min-w-0 flex-1">
                <div className="font-bold text-xs text-content-primary truncate">
                  {item.name}
                </div>
                {item.productCode && (
                  <div className="text-[10px] font-mono text-content-muted">
                    {item.productCode}
                  </div>
                )}
                {item.note && (
                  <div className="text-[10px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded inline-block mt-1">
                    📝 {item.note}
                  </div>
                )}
                <div className="text-[11px] text-content-muted mt-0.5">
                  {(Number(item.price) || 0).toLocaleString()} đ × {item.quantity}
                </div>
              </div>

              <div className="font-mono font-extrabold text-xs text-content-primary whitespace-nowrap">
                {((Number(item.price) || 0) * (Number(item.quantity) || 1)).toLocaleString()} đ
              </div>
            </div>
          ))
        )}
      </div>

      {/* Payment breakdown & CTA */}
      <div className="p-4 sm:p-5 border-t border-border bg-surface space-y-2.5">
        <div className="flex justify-between text-xs text-content-secondary">
          <span>Tiền hàng</span>
          <span className="font-mono font-bold">{subtotal.toLocaleString()} đ</span>
        </div>

        {voucherAmount > 0 && (
          <div className="flex justify-between text-xs text-emerald-600 dark:text-emerald-400">
            <span className="flex items-center gap-1">
              <TicketIcon className="w-3.5 h-3.5" /> Giảm giá voucher
            </span>
            <span className="font-mono font-bold">-{voucherAmount.toLocaleString()} đ</span>
          </div>
        )}

        {pointDiscount > 0 && (
          <div className="flex justify-between text-xs text-amber-600 dark:text-amber-400">
            <span className="flex items-center gap-1">
              <SparklesIcon className="w-3.5 h-3.5" /> Điểm tích lũy
            </span>
            <span className="font-mono font-bold">-{pointDiscount.toLocaleString()} đ</span>
          </div>
        )}

        <div className="pt-2.5 border-t border-border flex justify-between items-baseline">
          <span className="text-sm font-bold text-content-primary uppercase">
            Tổng thanh toán
          </span>
          <span className="text-xl sm:text-2xl font-mono font-black text-brand-600 dark:text-accent-400 tracking-tight">
            {totalAfterDiscount.toLocaleString()} đ
          </span>
        </div>

        {/* CTA Button */}
        <button
          type="button"
          onClick={onConfirmPayment}
          disabled={isSubmitting || order.length === 0 || isCashInsufficient}
          className="w-full h-12 mt-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:pointer-events-none text-white rounded-xl font-bold text-sm transition shadow-pos-card active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Đang xử lý thanh toán...</span>
            </>
          ) : (
            <>
              <CheckCircleIcon className="w-5 h-5" />
              <span>Xác nhận thanh toán (F4)</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

OrderSummaryColumn.propTypes = {
  order: PropTypes.array,
  subtotal: PropTypes.number,
  voucherAmount: PropTypes.number,
  pointDiscount: PropTypes.number,
  totalAfterDiscount: PropTypes.number,
  paymentMethod: PropTypes.string,
  customerMoney: PropTypes.number,
  isSubmitting: PropTypes.bool,
  onConfirmPayment: PropTypes.func.isRequired,
};

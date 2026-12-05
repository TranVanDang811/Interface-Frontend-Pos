import React from "react";
import PropTypes from "prop-types";
import { SparklesIcon, TicketIcon } from "@heroicons/react/24/solid";

export default function OrderSummaryColumn({
  order = [],
  subtotal = 0,
  voucherAmount = 0,
  pointDiscount = 0,
  totalAfterDiscount = 0,
}) {
  const totalItems = order.reduce((s, i) => s + (Number(i.quantity) || 0), 0);

  return (
    <div className="bg-surface rounded-2xl p-5 border border-border shadow-2xs space-y-3 select-none">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs sm:text-sm font-bold text-content-secondary uppercase tracking-wide">
          Tổng tiền thanh toán
        </span>
        <span className="text-xs font-mono font-bold bg-canvas-subtle px-2.5 py-1 rounded-full border border-border text-content-secondary">
          {totalItems} món
        </span>
      </div>

      <div className="text-3xl sm:text-4xl font-mono font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
        {totalAfterDiscount.toLocaleString()} đ
      </div>

      {(voucherAmount > 0 || pointDiscount > 0) ? (
        <div className="pt-3 border-t border-border space-y-1.5 text-xs sm:text-sm">
          <div className="flex justify-between text-content-secondary">
            <span>Tiền hàng</span>
            <span className="font-mono font-semibold text-content-primary">
              {subtotal.toLocaleString()} đ
            </span>
          </div>

          {voucherAmount > 0 && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
              <span className="flex items-center gap-1.5">
                <TicketIcon className="w-4 h-4" /> Voucher
              </span>
              <span className="font-mono font-bold">-{voucherAmount.toLocaleString()} đ</span>
            </div>
          )}

          {pointDiscount > 0 && (
            <div className="flex justify-between text-amber-600 dark:text-amber-400">
              <span className="flex items-center gap-1.5">
                <SparklesIcon className="w-4 h-4" /> Điểm tích lũy
              </span>
              <span className="font-mono font-bold">-{pointDiscount.toLocaleString()} đ</span>
            </div>
          )}
        </div>
      ) : (
        <div className="pt-2 border-t border-border flex justify-between text-xs sm:text-sm text-content-secondary">
          <span>Tiền hàng tạm tính</span>
          <span className="font-mono font-semibold text-content-primary">
            {subtotal.toLocaleString()} đ
          </span>
        </div>
      )}
    </div>
  );
}

OrderSummaryColumn.propTypes = {
  order: PropTypes.array,
  subtotal: PropTypes.number,
  voucherAmount: PropTypes.number,
  pointDiscount: PropTypes.number,
  totalAfterDiscount: PropTypes.number,
};

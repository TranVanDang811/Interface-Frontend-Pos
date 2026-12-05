import React from "react";
import { Button } from "@material-tailwind/react";
import {
  XMarkIcon,
  PrinterIcon,
  ArrowTopRightOnSquareIcon,
  ReceiptRefundIcon,
  UserIcon,
  ClockIcon,
} from "@heroicons/react/24/solid";
import { formatDateTime } from "@/utils/dateFormat";
import PosTerminalBadge from "@/components/pos/PosTerminalBadge";

export default function PaymentDetailModal({
  detailModal,
  onClose,
  onNavigateOrder,
  onPrint,
  formatMoney,
  renderMethodBadge,
  renderStatusBadge,
}) {
  if (!detailModal.open || !detailModal.payment) return null;

  const payment = detailModal.payment;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-border rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-pos-modal overflow-hidden animate-fadeIn select-none"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-canvas-subtle/80">
          <div>
            <div className="font-bold text-content-primary text-base">
              Chi Tiết Giao Dịch Thanh Toán
            </div>
            <div className="text-xs font-mono font-medium text-content-secondary mt-0.5">
              Mã giao dịch: #{payment.id}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-content-muted hover:text-content-primary p-1.5 rounded-lg hover:bg-canvas-subtle transition"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex flex-col gap-5">
          {/* Box 1: Tổng quan trạng thái & đơn hàng */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 bg-brand-50/40 dark:bg-brand-950/20 rounded-xl border border-brand-200/60 dark:border-brand-900/40">
            <div>
              <div className="text-[11px] font-bold text-content-secondary uppercase tracking-wider">
                Mã đơn hàng
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateOrder(payment.orderId);
                }}
                className="font-mono text-sm font-bold text-brand-600 dark:text-accent-400 hover:underline inline-flex items-center gap-1 mt-1"
              >
                <span>{payment.orderId}</span>
                <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            <div>
              <div className="text-[11px] font-bold text-content-secondary uppercase tracking-wider">
                Thời gian giao dịch
              </div>
              <div className="text-xs font-semibold text-content-primary mt-1 flex items-center gap-1">
                <ClockIcon className="w-3.5 h-3.5 text-content-muted" />
                <span>{formatDateTime(payment.paymentDate)}</span>
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold text-content-secondary uppercase tracking-wider">
                Phương thức
              </div>
              <div className="mt-1">
                {renderMethodBadge(payment.method)}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold text-content-secondary uppercase tracking-wider">
                Trạng thái & Quầy POS
              </div>
              <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                {renderStatusBadge(payment.status)}
                <PosTerminalBadge terminalId={payment.terminalId} />
              </div>
            </div>
          </div>

          {/* Box 2: Thông tin khách hàng */}
          <div className="p-4 rounded-xl border border-border bg-surface-elevated/70">
            <div className="text-[11px] font-bold text-content-secondary uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <UserIcon className="w-3.5 h-3.5 text-content-muted" />
              <span>Thông tin khách hàng</span>
            </div>
            {payment.fullName || payment.userPhone ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-content-secondary font-medium">Họ và tên:</span>{" "}
                  <strong className="text-content-primary font-bold">
                    {payment.fullName || "Chưa cập nhật"}
                  </strong>
                </div>
                <div>
                  <span className="text-content-secondary font-medium">Số điện thoại:</span>{" "}
                  <strong className="font-mono text-content-primary font-bold">
                    {payment.userPhone || "—"}
                  </strong>
                </div>
              </div>
            ) : (
              <span className="text-xs text-content-muted italic">Khách hàng vãng lai</span>
            )}
          </div>

          {/* Box 3: Chi tiết số tiền & Điểm thưởng */}
          <div className="p-4 rounded-xl border border-border space-y-2 bg-surface">
            <div className="flex justify-between text-xs text-content-secondary">
              <span>Số tiền đơn hàng:</span>
              <span className="font-bold text-content-primary">
                {formatMoney(payment.amount + (payment.pointDiscount || 0))}
              </span>
            </div>

            {payment.pointDiscount > 0 && (
              <div className="flex justify-between text-xs text-amber-700 dark:text-amber-400 font-semibold">
                <span>Giảm trừ từ điểm thưởng:</span>
                <span className="font-bold">
                  -{formatMoney(payment.pointDiscount)}
                </span>
              </div>
            )}

            <div className="flex justify-between items-center pt-2 border-t border-dashed border-border">
              <span className="font-bold text-sm text-content-primary">
                Số tiền thực thu:
              </span>
              <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                {formatMoney(payment.amount)}
              </span>
            </div>
          </div>

          {/* Box 4: Lịch sử hoàn tiền (nếu có) */}
          {(payment.status === "REFUNDED" || payment.status === "PARTIALLY_REFUNDED") && (
            <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20">
              <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <ReceiptRefundIcon className="w-4 h-4 text-amber-600" />
                <span>Lịch sử hoàn tiền</span>
              </div>
              {detailModal.loading ? (
                <div className="text-xs text-content-secondary py-2">Đang tải lịch sử hoàn tiền...</div>
              ) : detailModal.refundHistory?.length > 0 ? (
                <div className="space-y-2">
                  {detailModal.refundHistory.map((ref, idx) => (
                    <div key={idx} className="flex justify-between text-xs border-b border-amber-200/50 pb-1">
                      <div>
                        <span className="font-bold text-content-primary">
                          {formatMoney(ref.amount)}
                        </span>{" "}
                        - <span className="text-content-secondary">{ref.reason || "Hoàn tiền"}</span>
                      </div>
                      <div className="text-content-muted text-[11px]">
                        {formatDateTime(ref.createdAt)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-slate-500 italic">
                  Tổng tiền đã hoàn: <strong>{formatMoney(payment.totalRefunded || payment.amount)}</strong>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between">
          <Button
            size="sm"
            color="emerald"
            className="flex items-center gap-1.5 font-bold rounded-xl shadow-sm normal-case text-xs"
            onClick={() => {
              onClose();
              onPrint(payment.id);
            }}
          >
            <PrinterIcon className="w-4 h-4" />
            <span>In lại hóa đơn</span>
          </Button>

          <Button
            size="sm"
            variant="outlined"
            color="blue-gray"
            className="font-semibold rounded-xl normal-case text-xs border-slate-300 dark:border-slate-700 dark:text-slate-300"
            onClick={onClose}
          >
            Đóng
          </Button>
        </div>
      </div>
    </div>
  );
}

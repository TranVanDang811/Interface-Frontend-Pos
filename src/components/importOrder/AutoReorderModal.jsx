import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Button } from "@material-tailwind/react";
import {
  XMarkIcon,
  ArrowPathRoundedSquareIcon,
  SparklesIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/solid";

export default function AutoReorderModal({
  open,
  loading,
  running,
  suggestions = [],
  onClose,
  onRunAutoReorder,
  onGoToProducts,
}) {
  const totalEstimated = useMemo(
    () =>
      suggestions.reduce(
        (sum, item) => sum + (Number(item.estimatedTotalCost) || 0),
        0
      ),
    [suggestions]
  );

  const totalUnits = useMemo(
    () =>
      suggestions.reduce(
        (sum, item) => sum + (Number(item.suggestedQuantity) || 0),
        0
      ),
    [suggestions]
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4">
      <div className="bg-surface rounded-2xl shadow-pos-modal max-w-4xl w-full max-h-[88vh] flex flex-col border border-border overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-border bg-canvas-subtle/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800 flex items-center justify-center shrink-0">
              <SparklesIcon className="w-5 h-5 text-brand-600 dark:text-accent-400" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-black text-content-primary truncate">
                Đề Xuất Tự Động Nhập Hàng Về Bán
              </h3>
              <p className="text-xs text-content-secondary">
                Danh sách sản phẩm có (Tồn hiện tại + Đang chờ nhập) &le; Ngưỡng đặt lại, tự động gom theo từng nhà cung cấp.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={running}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-content-muted hover:text-content-primary hover:bg-surface transition cursor-pointer shrink-0"
            aria-label="Đóng"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs font-bold text-content-secondary">
              <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
              <span>Đang kiểm tra tồn kho và các phiếu chờ nhập...</span>
            </div>
          ) : suggestions.length === 0 ? (
            <div className="py-10 px-4 text-center rounded-2xl border border-dashed border-border-strong bg-canvas-subtle/40 space-y-2.5">
              <CheckCircleIcon className="w-10 h-10 text-emerald-500 mx-auto" />
              <div className="text-sm font-extrabold text-content-primary">
                Hiện không có mặt hàng nào cần tạo đơn nhập tự động
              </div>
              <p className="text-xs text-content-secondary max-w-md mx-auto">
                Tất cả sản phẩm đã bật tự động nhập hàng đều còn đủ tồn kho (hoặc đã nằm trong phiếu nháp / đang nhận hàng). Bạn có thể cấu hình ngưỡng Min/Target trong trang Sản phẩm.
              </p>
              {onGoToProducts && (
                <button
                  type="button"
                  onClick={onGoToProducts}
                  className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-surface border border-border-strong text-brand-600 dark:text-accent-300 hover:border-brand-500 transition cursor-pointer"
                >
                  Cấu hình ngưỡng nhập ở Sản phẩm &rarr;
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead className="bg-canvas-subtle border-b border-border text-xs text-content-secondary font-semibold">
                  <tr>
                    <th className="py-2.5 px-3.5">Sản phẩm / NCC</th>
                    <th className="py-2.5 px-3 text-right">Tồn kho</th>
                    <th className="py-2.5 px-3 text-right">Đang về</th>
                    <th className="py-2.5 px-3 text-right">Min / Mục tiêu</th>
                    <th className="py-2.5 px-3 text-right">Đề xuất nhập</th>
                    <th className="py-2.5 px-3.5 text-right">Tạm tính</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {suggestions.map((item) => (
                    <tr key={item.productId} className="hover:bg-canvas-subtle/50">
                      <td className="py-2.5 px-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-semibold text-xs px-1.5 py-0.5 rounded bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-accent-300">
                            {item.productCode}
                          </span>
                          <span className="font-semibold text-content-primary">
                            {item.productName}
                          </span>
                        </div>
                        <div className="text-xs text-content-secondary mt-0.5">
                          NCC: <strong className="text-content-primary">{item.supplierName}</strong>
                          {item.supplierEmail ? ` (${item.supplierEmail})` : " (chưa có email)"}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-600 dark:text-rose-400">
                        {item.currentStock} {item.unit || ""}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-content-secondary">
                        +{item.pendingIncomingStock}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-content-secondary">
                        {item.minStock} / {item.targetStock}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <span className="font-mono font-black text-brand-700 dark:text-accent-300">
                          {item.suggestedQuantity} {item.unit || ""}
                        </span>
                        {item.packSize > 1 && (
                          <div className="text-xs text-content-muted">
                            (bội số {item.packSize})
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {Number(item.estimatedTotalCost || 0).toLocaleString()} đ
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-border bg-canvas-subtle/60 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-content-secondary flex items-center gap-3 flex-wrap">
            <span>
              Mặt hàng thiếu: <strong className="text-content-primary">{suggestions.length}</strong>
            </span>
            <span>&bull;</span>
            <span>
              Tổng SL đặt: <strong className="text-content-primary">{totalUnits.toLocaleString()}</strong>
            </span>
            <span>&bull;</span>
            <span>
              Ước tính:{" "}
              <strong className="text-emerald-600 dark:text-emerald-400 font-mono">
                {totalEstimated.toLocaleString()} đ
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outlined"
              color="blue-gray"
              onClick={onClose}
              disabled={running}
              className="rounded-xl border-border text-xs normal-case font-semibold"
            >
              Đóng
            </Button>

            {suggestions.length > 0 && (
              <Button
                size="sm"
                onClick={onRunAutoReorder}
                disabled={running}
                className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs normal-case font-bold shadow-sm"
              >
                <ArrowPathRoundedSquareIcon className="w-4 h-4" />
                <span>{running ? "Đang tạo phiếu..." : "Tạo phiếu nháp tự động"}</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

AutoReorderModal.propTypes = {
  open: PropTypes.bool.isRequired,
  loading: PropTypes.bool,
  running: PropTypes.bool,
  suggestions: PropTypes.array,
  onClose: PropTypes.func.isRequired,
  onRunAutoReorder: PropTypes.func.isRequired,
  onGoToProducts: PropTypes.func,
};

import React from "react";
import PropTypes from "prop-types";
import { ArrowPathRoundedSquareIcon } from "@heroicons/react/24/solid";

/**
 * Shared auto-reorder configuration fields used in AddProduct and Product edit modal.
 */
export default function AutoReorderFields({
  autoReorderEnabled = false,
  minStock = "",
  targetStock = "",
  packSize = "1",
  onChange,
  compact = false,
}) {
  const inputCls = compact
    ? "w-full h-9 px-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary text-xs font-mono font-bold"
    : "w-full border border-border rounded-xl px-3.5 py-2 text-xs font-mono font-bold bg-surface text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500";

  return (
    <div className="col-span-1 md:col-span-2 rounded-xl border border-border bg-canvas-subtle/60 dark:bg-surface-elevated/50 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <ArrowPathRoundedSquareIcon className="w-4 h-4 text-brand-600 dark:text-accent-400 shrink-0" />
          <div>
            <div className="text-xs font-semibold text-content-primary">
              Tự động đặt hàng hằng ngày khi ít hàng
            </div>
            <p className="text-xs text-content-secondary">
              Mặc định hệ thống tự kiểm tra mỗi ngày; nếu (Tồn kho + Đang chờ về) &le; Min sẽ tạo phiếu nháp để quản lý kiểm tra lại SL trước khi đặt.
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            name="autoReorderEnabled"
            checked={Boolean(autoReorderEnabled)}
            onChange={onChange}
            className="w-4 h-4 rounded border-border-strong text-brand-600 focus:ring-brand-500 accent-brand-600 cursor-pointer"
          />
          <span className="text-xs font-bold text-content-primary">
            {autoReorderEnabled ? "Đang bật" : "Tắt"}
          </span>
        </label>
      </div>

      {autoReorderEnabled && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-border/70">
          <div>
            <label className="block text-xs font-semibold text-content-secondary mb-1">
              Ngưỡng đặt lại (Min) *
            </label>
            <input
              type="number"
              min="0"
              name="minStock"
              placeholder="VD: 10"
              value={minStock}
              onChange={onChange}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-content-secondary mb-1">
              Mức tồn mục tiêu (Target) *
            </label>
            <input
              type="number"
              min="0"
              name="targetStock"
              placeholder="VD: 50"
              value={targetStock}
              onChange={onChange}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-content-secondary mb-1">
              Quy cách thùng / lốc
            </label>
            <input
              type="number"
              min="1"
              name="packSize"
              placeholder="1"
              value={packSize}
              onChange={onChange}
              className={inputCls}
            />
          </div>
        </div>
      )}
    </div>
  );
}

AutoReorderFields.propTypes = {
  autoReorderEnabled: PropTypes.bool,
  minStock: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  targetStock: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  packSize: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func.isRequired,
  compact: PropTypes.bool,
};

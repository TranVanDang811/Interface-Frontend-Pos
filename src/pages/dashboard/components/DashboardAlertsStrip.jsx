import React from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  ExclamationTriangleIcon,
  InboxArrowDownIcon,
  ChevronRightIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/solid";

export default function DashboardAlertsStrip({ dashboard }) {
  const navigate = useNavigate();

  const outOfStock = Number(dashboard?.outOfStockCount || 0);
  const lowStock = Number(dashboard?.lowStockCount || 0);
  const pendingImports = Number(dashboard?.pendingImportCount || 0);
  const overdueImports = Number(dashboard?.overdueImportCount || 0);

  const stockHasCritical = outOfStock > 0;
  const stockHasWarning = lowStock > 0;

  return (
    <section
      className="grid grid-cols-1 md:grid-cols-2 gap-4"
      aria-label="Cảnh báo vận hành kho & hàng hóa"
    >
      {/* 1. Cảnh Báo Tồn Kho */}
      <button
        type="button"
        onClick={() => navigate("/dashboard/products")}
        className={`group text-left bg-surface border rounded-xl p-4 sm:p-5 hover:border-border-strong transition-colors flex items-center justify-between gap-4 ${
          stockHasCritical
            ? "border-rose-200 dark:border-rose-800/50"
            : stockHasWarning
            ? "border-amber-200 dark:border-amber-800/50"
            : "border-border"
        }`}
      >
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center border flex-shrink-0 ${
              stockHasCritical
                ? "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-800/40"
                : stockHasWarning
                ? "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800/40"
                : "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800/40"
            }`}
          >
            {stockHasCritical || stockHasWarning ? (
              <ExclamationTriangleIcon className="w-5 h-5" />
            ) : (
              <CheckCircleIcon className="w-5 h-5" />
            )}
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-content-heading">
                Cảnh Báo Tồn Kho
              </span>
              {stockHasCritical ? (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800/40">
                  Cần nhập gấp
                </span>
              ) : stockHasWarning ? (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800/40">
                  Sắp hết hàng
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/40">
                  Ổn định
                </span>
              )}
            </div>

            <div className="text-xs text-content-secondary flex items-center gap-2 flex-wrap tabular-nums">
              <span>
                <strong className="text-rose-600 dark:text-rose-400 font-semibold">
                  {outOfStock}
                </strong>{" "}
                hết hàng
              </span>
              <span className="opacity-40">&bull;</span>
              <span>
                <strong className="text-amber-600 dark:text-amber-300 font-semibold">
                  {lowStock}
                </strong>{" "}
                tồn thấp (&le; 5)
              </span>
            </div>
          </div>
        </div>

        <ChevronRightIcon className="w-4 h-4 text-content-muted group-hover:text-brand-600 dark:group-hover:text-accent-400 transition-colors flex-shrink-0" />
      </button>

      {/* 2. Phiếu Nhập Hàng */}
      <button
        type="button"
        onClick={() => navigate("/dashboard/import-orders")}
        className={`group text-left bg-surface border rounded-xl p-4 sm:p-5 hover:border-border-strong transition-colors flex items-center justify-between gap-4 ${
          overdueImports > 0
            ? "border-rose-200 dark:border-rose-800/50"
            : pendingImports > 0
            ? "border-amber-200 dark:border-amber-800/50"
            : "border-border"
        }`}
      >
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center border flex-shrink-0 ${
              overdueImports > 0
                ? "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-800/40"
                : pendingImports > 0
                ? "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800/40"
                : "bg-canvas-subtle text-brand-700 border-border dark:text-accent-300"
            }`}
          >
            <InboxArrowDownIcon className="w-5 h-5" />
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-content-heading">
                Phiếu Nhập Hàng
              </span>
              {overdueImports > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800/40">
                  {overdueImports} quá hạn
                </span>
              ) : pendingImports > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800/40">
                  Đang xử lý
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/40">
                  Hoàn tất
                </span>
              )}
            </div>

            <div className="text-xs text-content-secondary flex items-center gap-2 flex-wrap tabular-nums">
              <span>
                <strong className="text-content-heading font-semibold">
                  {pendingImports}
                </strong>{" "}
                chờ nhập kho
              </span>
              <span className="opacity-40">&bull;</span>
              <span>
                <strong
                  className={
                    overdueImports > 0
                      ? "text-rose-600 dark:text-rose-400 font-semibold"
                      : "text-content-heading font-semibold"
                  }
                >
                  {overdueImports}
                </strong>{" "}
                trễ &gt; 3 ngày
              </span>
            </div>
          </div>
        </div>

        <ChevronRightIcon className="w-4 h-4 text-content-muted group-hover:text-brand-600 dark:group-hover:text-accent-400 transition-colors flex-shrink-0" />
      </button>
    </section>
  );
}

DashboardAlertsStrip.propTypes = {
  dashboard: PropTypes.object.isRequired,
};

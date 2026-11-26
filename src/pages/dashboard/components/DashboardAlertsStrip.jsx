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
        className={`group text-left bg-surface border rounded-2xl p-4 sm:p-5 shadow-pos-card hover:shadow-md transition-all flex items-center justify-between gap-4 ${
          stockHasCritical
            ? "border-rose-300/80 dark:border-rose-500/40"
            : stockHasWarning
            ? "border-amber-300/80 dark:border-amber-500/40"
            : "border-border/90 hover:border-border-strong"
        }`}
      >
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center border flex-shrink-0 transition-transform group-hover:scale-105 ${
              stockHasCritical
                ? "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30"
                : stockHasWarning
                ? "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30"
                : "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30"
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
              <span className="text-sm font-bold text-content-heading">
                Cảnh Báo Tồn Kho
              </span>
              {stockHasCritical ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30">
                  Cần nhập gấp
                </span>
              ) : stockHasWarning ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30">
                  Sắp hết hàng
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
                  Ổn định
                </span>
              )}
            </div>

            <div className="text-xs text-content-secondary flex items-center gap-2 flex-wrap tabular-nums">
              <span>
                <strong className="text-rose-600 dark:text-rose-400 font-bold">
                  {outOfStock}
                </strong>{" "}
                hết hàng
              </span>
              <span className="opacity-40">&bull;</span>
              <span>
                <strong className="text-amber-600 dark:text-amber-300 font-bold">
                  {lowStock}
                </strong>{" "}
                tồn thấp (&le; 5)
              </span>
            </div>
          </div>
        </div>

        <ChevronRightIcon className="w-4 h-4 text-content-muted group-hover:text-brand-600 dark:group-hover:text-accent-400 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
      </button>

      {/* 2. Phiếu Nhập Hàng */}
      <button
        type="button"
        onClick={() => navigate("/dashboard/import-orders")}
        className={`group text-left bg-surface border rounded-2xl p-4 sm:p-5 shadow-pos-card hover:shadow-md transition-all flex items-center justify-between gap-4 ${
          overdueImports > 0
            ? "border-rose-300/80 dark:border-rose-500/40"
            : pendingImports > 0
            ? "border-amber-300/80 dark:border-amber-500/40"
            : "border-border/90 hover:border-border-strong"
        }`}
      >
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center border flex-shrink-0 transition-transform group-hover:scale-105 ${
              overdueImports > 0
                ? "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30"
                : pendingImports > 0
                ? "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30"
                : "bg-brand-50 text-brand-700 border-brand-200 dark:bg-accent-500/15 dark:text-accent-300 dark:border-accent-500/30"
            }`}
          >
            <InboxArrowDownIcon className="w-5 h-5" />
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold text-content-heading">
                Phiếu Nhập Hàng
              </span>
              {overdueImports > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30">
                  {overdueImports} quá hạn
                </span>
              ) : pendingImports > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30">
                  Đang xử lý
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
                  Hoàn tất
                </span>
              )}
            </div>

            <div className="text-xs text-content-secondary flex items-center gap-2 flex-wrap tabular-nums">
              <span>
                <strong className="text-content-heading font-bold">
                  {pendingImports}
                </strong>{" "}
                chờ nhập kho
              </span>
              <span className="opacity-40">&bull;</span>
              <span>
                <strong
                  className={
                    overdueImports > 0
                      ? "text-rose-600 dark:text-rose-400 font-bold"
                      : "text-content-heading font-bold"
                  }
                >
                  {overdueImports}
                </strong>{" "}
                trễ &gt; 3 ngày
              </span>
            </div>
          </div>
        </div>

        <ChevronRightIcon className="w-4 h-4 text-content-muted group-hover:text-brand-600 dark:group-hover:text-accent-400 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
      </button>
    </section>
  );
}

DashboardAlertsStrip.propTypes = {
  dashboard: PropTypes.object.isRequired,
};

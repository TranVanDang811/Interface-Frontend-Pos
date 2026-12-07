import React from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  ArrowPathIcon,
  PlusIcon,
  ShoppingBagIcon,
  ClockIcon,
  ChartBarIcon,
  CheckBadgeIcon,
  ExclamationCircleIcon,
  SparklesIcon,
} from "@heroicons/react/24/solid";
import { formatMoney } from "@/utils/format";
import { formatTerminalLabel, setPosTerminalId } from "@/utils/posTerminal";

function getVietnameseGreeting(date) {
  const hour = date.getHours();
  if (hour < 12) return "Chào buổi sáng";
  if (hour < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

function formatVietnameseDate(date) {
  return date.toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatTimestamp(isoOrNull) {
  const d = isoOrNull ? new Date(isoOrNull) : new Date();
  if (Number.isNaN(d.getTime())) return "--:--:--";
  return d.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function DashboardHeroBanner({
  user,
  currentShift,
  terminalStatuses = [],
  lastUpdated,
  autoRefresh,
  onToggleAutoRefresh,
  isRefreshing,
  onRefresh,
}) {
  const navigate = useNavigate();
  const now = new Date();
  const displayName = user?.fullName || user?.username || "Quản trị viên";
  const openTerminalShifts = Array.isArray(terminalStatuses)
    ? terminalStatuses.filter((t) => t?.hasOpenShift && t?.openShiftCode)
    : [];
  const hasOpenShift = openTerminalShifts.length > 0 || Boolean(currentShift && currentShift.shiftCode);

  return (
    <section className="rounded-xl border border-border bg-surface px-5 py-4 sm:px-6 sm:py-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-6">
        {/* Left: Greeting + Date + Live Shift Status */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {openTerminalShifts.length > 0 ? (
              openTerminalShifts.map((term) => (
                <button
                  key={term.terminalId}
                  type="button"
                  onClick={() => {
                    setPosTerminalId(term.terminalId);
                    navigate("/pos");
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 text-xs font-medium text-emerald-700 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/40 dark:border-emerald-800/50 dark:text-emerald-300 transition-colors text-left max-w-full"
                  title="Ca làm việc đang hoạt động — bấm để vào quầy POS"
                >
                  <CheckBadgeIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                  <span className="break-words">
                    {formatTerminalLabel(term.terminalId) || term.terminalId}: {term.openShiftCode}
                    {term.occupiedByFullName || term.occupiedByUsername
                      ? ` • Trực: ${term.occupiedByFullName || term.occupiedByUsername}`
                      : term.shiftOpenedByFullName || term.shiftOpenedByUsername
                        ? ` • Mở ca: ${term.shiftOpenedByFullName || term.shiftOpenedByUsername} (Chờ nhận quầy)`
                        : ""}
                  </span>
                </button>
              ))
            ) : hasOpenShift ? (
              <button
                type="button"
                onClick={() => navigate("/pos")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 text-xs font-medium text-emerald-700 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/40 dark:border-emerald-800/50 dark:text-emerald-300 transition-colors text-left max-w-full"
                title="Ca làm việc đang hoạt động — bấm để vào quầy POS"
              >
                <CheckBadgeIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                <span className="break-words">
                  {currentShift.terminalId ? `${formatTerminalLabel(currentShift.terminalId)}: ` : "Ca "}
                  {currentShift.shiftCode}
                  {currentShift.openedByName
                    ? ` • ${currentShift.openedByName}`
                    : ""}
                  {currentShift.openingCash != null
                    ? ` • Đầu ca ${formatMoney(currentShift.openingCash)}`
                    : ""}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate("/pos")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-xs font-medium text-amber-700 dark:bg-amber-950/30 dark:hover:bg-amber-900/40 dark:border-amber-800/50 dark:text-amber-300 transition-colors text-left max-w-full"
                title="Chưa có ca mở — bấm để mở quầy POS"
              >
                <ExclamationCircleIcon className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                <span>Chưa mở ca bán hàng</span>
              </button>
            )}
          </div>

          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-content-heading leading-snug">
              {getVietnameseGreeting(now)},{" "}
              <span className="text-brand-600 dark:text-accent-400">{displayName}</span>
            </h1>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-content-muted mt-1">
              <span className="capitalize">
                {formatVietnameseDate(now)}
              </span>
              <span className="opacity-40">&bull;</span>
              <span className="inline-flex items-center gap-1">
                <ClockIcon className="w-3.5 h-3.5" />
                Đồng bộ lúc {formatTimestamp(lastUpdated)}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Clear Action Hierarchy */}
        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <button
            type="button"
            onClick={() => navigate("/pos")}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs sm:text-sm transition-colors"
          >
            <ShoppingBagIcon className="w-4 h-4" />
            <span>Mở quầy POS</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/dashboard/ai-assistant")}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-canvas-subtle hover:bg-surface-elevated text-content-primary font-medium text-xs sm:text-sm border border-border transition-colors"
            title="Trợ lý Trí tuệ Nhân tạo phân tích dữ liệu kinh doanh"
          >
            <SparklesIcon className="w-4 h-4 text-brand-600 dark:text-accent-400" />
            <span>Trợ lý AI</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/dashboard/import-orders/create")}
            className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-xl bg-surface hover:bg-canvas-subtle text-content-primary font-medium text-xs border border-border transition-colors"
          >
            <PlusIcon className="w-4 h-4 text-content-secondary" />
            <span>Phiếu nhập</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/dashboard/products/add")}
            className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-xl bg-surface hover:bg-canvas-subtle text-content-primary font-medium text-xs border border-border transition-colors"
          >
            <PlusIcon className="w-4 h-4 text-content-secondary" />
            <span>Thêm món</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/dashboard/products-history")}
            className="hidden md:inline-flex items-center gap-1.5 h-10 px-3 rounded-xl bg-surface hover:bg-canvas-subtle text-content-primary font-medium text-xs border border-border transition-colors"
            title="Xem báo cáo chi tiết doanh số sản phẩm"
          >
            <ChartBarIcon className="w-4 h-4 text-content-secondary" />
            <span>Báo cáo</span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoRefresh}
            className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-xl text-xs font-medium border transition-colors ${
              autoRefresh
                ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-800/50 dark:text-emerald-300"
                : "bg-surface hover:bg-canvas-subtle border-border text-content-muted"
            }`}
            title={
              autoRefresh
                ? "Đang tự động cập nhật mỗi 30 giây (bấm để tắt)"
                : "Bật tự động cập nhật mỗi 30 giây"
            }
          >
            <span
              className={`w-2 h-2 rounded-full ${
                autoRefresh ? "bg-emerald-500" : "bg-content-muted/40"
              }`}
            />
            <span className="hidden sm:inline">Live 30s</span>
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Làm mới toàn bộ số liệu Dashboard"
            aria-label="Làm mới số liệu"
            className="w-10 h-10 rounded-xl bg-surface hover:bg-canvas-subtle text-content-secondary hover:text-content-primary border border-border flex items-center justify-center transition-colors disabled:opacity-60"
          >
            <ArrowPathIcon
              className={`w-4 h-4 ${isRefreshing ? "animate-spin text-brand-600 dark:text-accent-400" : ""}`}
            />
          </button>
        </div>
      </div>
    </section>
  );
}

DashboardHeroBanner.propTypes = {
  user: PropTypes.object,
  currentShift: PropTypes.object,
  terminalStatuses: PropTypes.arrayOf(PropTypes.object),
  lastUpdated: PropTypes.string,
  autoRefresh: PropTypes.bool,
  onToggleAutoRefresh: PropTypes.func.isRequired,
  isRefreshing: PropTypes.bool,
  onRefresh: PropTypes.func.isRequired,
};

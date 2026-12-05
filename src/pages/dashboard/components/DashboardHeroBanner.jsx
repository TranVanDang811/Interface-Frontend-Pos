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
    <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-brand-800/30 dark:border-border bg-gradient-to-br from-[#261B15] via-[#3A281E] to-[#563A2B] px-4 py-5 sm:px-7 sm:py-6 text-white shadow-pos-modal">
      {/* Decorative Subtle Artisan Radial Highlights */}
      <div
        className="pointer-events-none absolute -top-16 -right-12 w-72 h-72 rounded-full bg-accent-500/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-20 left-1/3 w-64 h-64 rounded-full bg-brand-400/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left: Greeting + Date + Live Shift Badge */}
        <div className="space-y-3 min-w-0">
          {/* Status Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold tracking-wide text-accent-200 backdrop-blur-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
              ĐẲNG CẤP COFFEE POS
            </span>

            {openTerminalShifts.length > 0 ? (
              openTerminalShifts.map((term) => (
                <button
                  key={term.terminalId}
                  type="button"
                  onClick={() => {
                    setPosTerminalId(term.terminalId);
                    navigate("/pos");
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-[11px] font-semibold text-emerald-200 transition-colors text-left max-w-full"
                  title="Ca làm việc đang hoạt động — bấm để vào quầy POS"
                >
                  <CheckBadgeIcon className="w-3.5 h-3.5 text-emerald-300 flex-shrink-0" />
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
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-[11px] font-semibold text-emerald-200 transition-colors text-left max-w-full"
                title="Ca làm việc đang hoạt động — bấm để vào quầy POS"
              >
                <CheckBadgeIcon className="w-3.5 h-3.5 text-emerald-300 flex-shrink-0" />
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
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-[11px] font-semibold text-amber-200 transition-colors text-left max-w-full"
                title="Chưa có ca mở — bấm để mở quầy POS"
              >
                <ExclamationCircleIcon className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
                <span>Chưa mở ca bán hàng</span>
              </button>
            )}
          </div>

          {/* Main Headline */}
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-white leading-snug">
              {getVietnameseGreeting(now)},{" "}
              <span className="text-accent-300">{displayName}</span>
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-[13px] text-[#E6D5C3] mt-1">
              <span className="capitalize font-medium">
                {formatVietnameseDate(now)}
              </span>
              <span className="opacity-40">&bull;</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#D8C2AC]">
                <ClockIcon className="w-3.5 h-3.5 text-accent-300" />
                Đồng bộ lúc {formatTimestamp(lastUpdated)}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Quick Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 lg:justify-end">
          {/* Primary POS Register CTA */}
          <button
            type="button"
            onClick={() => navigate("/pos")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white font-bold text-xs sm:text-[13px] shadow-md shadow-emerald-950/30 transition-all"
          >
            <ShoppingBagIcon className="w-4 h-4" />
            <span>Mở Quầy POS</span>
          </button>

          {/* AI Assistant Quick Access */}
          <button
            type="button"
            onClick={() => navigate("/dashboard/ai-assistant")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/30 to-amber-600/30 hover:from-amber-500/40 hover:to-amber-600/40 active:scale-[0.98] text-amber-200 font-bold text-xs border border-amber-400/40 transition-all shadow-xs"
            title="Trợ lý Trí tuệ Nhân tạo phân tích dữ liệu kinh doanh"
          >
            <SparklesIcon className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>Trợ Lý AI</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/dashboard/import-orders/create")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 active:scale-[0.98] text-white font-semibold text-xs border border-white/15 transition-all"
          >
            <PlusIcon className="w-4 h-4 text-accent-300" />
            <span>Phiếu Nhập</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/dashboard/products/add")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 active:scale-[0.98] text-white font-semibold text-xs border border-white/15 transition-all"
          >
            <PlusIcon className="w-4 h-4 text-accent-300" />
            <span>Thêm Món</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/dashboard/products-history")}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 active:scale-[0.98] text-white font-semibold text-xs border border-white/15 transition-all"
            title="Xem báo cáo chi tiết doanh số sản phẩm"
          >
            <ChartBarIcon className="w-4 h-4 text-accent-300" />
            <span>Báo Cáo</span>
          </button>

          {/* Auto Refresh Toggle */}
          <button
            type="button"
            onClick={onToggleAutoRefresh}
            className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
              autoRefresh
                ? "bg-accent-500/25 border-accent-400/50 text-accent-200"
                : "bg-white/5 hover:bg-white/10 border-white/15 text-[#E6D5C3]"
            }`}
            title={
              autoRefresh
                ? "Đang tự động cập nhật mỗi 30 giây (bấm để tắt)"
                : "Bật tự động cập nhật mỗi 30 giây"
            }
          >
            <span
              className={`w-2 h-2 rounded-full ${
                autoRefresh ? "bg-emerald-400 animate-pulse" : "bg-white/40"
              }`}
            />
            <span className="hidden sm:inline">Live 30s</span>
          </button>

          {/* Manual Refresh Button */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Làm mới toàn bộ số liệu Dashboard"
            aria-label="Làm mới số liệu"
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 flex items-center justify-center transition-all disabled:opacity-60"
          >
            <ArrowPathIcon
              className={`w-4 h-4 ${isRefreshing ? "animate-spin text-accent-300" : ""}`}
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

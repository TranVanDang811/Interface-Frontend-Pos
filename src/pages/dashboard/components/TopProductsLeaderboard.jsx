import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  TrophyIcon,
  ChevronRightIcon,
  ShoppingBagIcon,
} from "@heroicons/react/24/solid";
import { formatMoney } from "@/utils/format";

export default function TopProductsLeaderboard({
  topProductsToday = [],
  topProductsWeek = [],
  topProductsMonth = [],
}) {
  const navigate = useNavigate();
  const [timeframe, setTimeframe] = useState("today"); // "today" | "week" | "month"
  const [sortBy, setSortBy] = useState("revenue"); // "revenue" | "quantity"

  const rawList = useMemo(() => {
    if (timeframe === "month") {
      return Array.isArray(topProductsMonth) ? topProductsMonth : [];
    }
    if (timeframe === "week") {
      return Array.isArray(topProductsWeek) ? topProductsWeek : [];
    }
    return Array.isArray(topProductsToday) ? topProductsToday : [];
  }, [timeframe, topProductsToday, topProductsWeek, topProductsMonth]);

  const ranked = useMemo(() => {
    const list = [...rawList];
    list.sort((a, b) => {
      if (sortBy === "quantity") {
        return Number(b.quantity || 0) - Number(a.quantity || 0);
      }
      return Number(b.revenue || 0) - Number(a.revenue || 0);
    });

    const maxMetric = Math.max(
      ...list.map((p) =>
        sortBy === "quantity" ? Number(p.quantity || 0) : Number(p.revenue || 0)
      ),
      1
    );

    return {
      items: list.slice(0, 5),
      maxMetric,
    };
  }, [rawList, sortBy]);

  const timeframeText =
    timeframe === "today"
      ? "Hôm nay"
      : timeframe === "week"
      ? "7 ngày qua"
      : "Tháng này";

  return (
    <div className="bg-surface border border-border rounded-xl p-5 sm:p-6 flex flex-col justify-between h-full min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-canvas-subtle text-brand-700 dark:text-accent-300 border border-border flex items-center justify-center flex-shrink-0">
            <TrophyIcon className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-content-heading tracking-tight">
              Top Món Bán Chạy
            </h2>
            <p className="text-xs text-content-muted mt-0.5">
              {timeframeText} &bull; Xếp hạng theo {sortBy === "revenue" ? "doanh thu" : "số lượng"}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {/* Timeframe Toggle */}
          <div className="inline-flex items-center p-0.5 rounded-lg bg-canvas-subtle border border-border">
            <button
              type="button"
              onClick={() => setTimeframe("today")}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${timeframe === "today"
                ? "bg-surface text-content-heading border border-border"
                : "text-content-muted hover:text-content-primary"
                }`}
            >
              Hôm nay
            </button>
            <button
              type="button"
              onClick={() => setTimeframe("week")}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${timeframe === "week"
                ? "bg-surface text-content-heading border border-border"
                : "text-content-muted hover:text-content-primary"
                }`}
            >
              7 ngày
            </button>
            <button
              type="button"
              onClick={() => setTimeframe("month")}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${timeframe === "month"
                ? "bg-surface text-content-heading border border-border"
                : "text-content-muted hover:text-content-primary"
                }`}
            >
              Tháng
            </button>
          </div>

          {/* Metric Toggle */}
          <div className="inline-flex items-center p-0.5 rounded-lg bg-canvas-subtle border border-border">
            <button
              type="button"
              onClick={() => setSortBy("revenue")}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${sortBy === "revenue"
                ? "bg-surface text-content-heading border border-border"
                : "text-content-muted hover:text-content-primary"
                }`}
            >
              Doanh thu
            </button>
            <button
              type="button"
              onClick={() => setSortBy("quantity")}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${sortBy === "quantity"
                ? "bg-surface text-content-heading border border-border"
                : "text-content-muted hover:text-content-primary"
                }`}
            >
              Số lượng
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      {ranked.items.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 rounded-xl bg-canvas-subtle border border-dashed border-border min-h-[220px]">
          <div className="w-11 h-11 rounded-xl bg-surface border border-border flex items-center justify-center text-content-muted mb-3">
            <ShoppingBagIcon className="w-5 h-5 opacity-70" />
          </div>
          <p className="text-sm font-semibold text-content-primary">
            Chưa có món nào bán ra {timeframe === "today" ? "hôm nay" : timeframe === "week" ? "trong 7 ngày qua" : "trong tháng này"}
          </p>
          <p className="text-xs text-content-muted mt-1 max-w-xs">
            Bảng xếp hạng top sản phẩm sẽ tự cập nhật khi có đơn hàng mới.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
            {timeframe === "today" && topProductsWeek.length > 0 && (
              <button
                type="button"
                onClick={() => setTimeframe("week")}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-surface border border-border text-brand-600 dark:text-accent-400 hover:bg-surface-elevated transition-colors"
              >
                Xem 7 ngày qua
              </button>
            )}
            {timeframe !== "month" && topProductsMonth.length > 0 && (
              <button
                type="button"
                onClick={() => setTimeframe("month")}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-surface border border-border text-brand-600 dark:text-accent-400 hover:bg-surface-elevated transition-colors"
              >
                Xem tháng này
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-2.5 flex-1">
          {ranked.items.map((item, idx) => {
            const qty = Number(item.quantity || 0);
            const rev = Number(item.revenue || 0);
            const metricVal = sortBy === "quantity" ? qty : rev;
            const barPct = Math.max((metricVal / ranked.maxMetric) * 100, 6);

            return (
              <div
                key={`${item.productName}-${idx}`}
                onClick={() => navigate("/dashboard/products")}
                className="p-3 rounded-lg bg-canvas-subtle/60 border border-border-subtle hover:bg-canvas-subtle transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-3 mb-1.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-md text-xs font-semibold flex items-center justify-center flex-shrink-0 tabular-nums ${idx === 0
                        ? "bg-brand-50 text-brand-700 border border-brand-200 dark:bg-brand-900/30 dark:text-accent-300 dark:border-brand-700/50"
                        : "bg-surface text-content-muted border border-border"
                        }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-sm font-medium text-content-heading truncate group-hover:text-brand-600 dark:group-hover:text-accent-400 transition-colors">
                      {item.productName}
                    </span>
                  </div>

                  <div className="text-right flex-shrink-0 tabular-nums">
                    <span className="text-sm font-semibold text-content-heading">
                      {sortBy === "quantity" ? `${qty.toLocaleString("vi-VN")} ly` : formatMoney(rev)}
                    </span>
                    {sortBy === "revenue" && qty > 0 && (
                      <span className="text-xs text-content-muted ml-1.5">
                        ({qty} ly)
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-1 rounded-full bg-surface-elevated overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all duration-300"
                    style={{ width: `${barPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer */}
      <div className="pt-3.5 mt-3.5 border-t border-border-subtle flex items-center justify-between text-xs">
        <span className="text-content-muted">
          Hiển thị tối đa 5 sản phẩm dẫn đầu
        </span>
        <button
          type="button"
          onClick={() => navigate("/dashboard/products-history")}
          className="inline-flex items-center gap-1 font-semibold text-brand-600 dark:text-accent-400 hover:underline"
        >
          <span>Xem chi tiết</span>
          <ChevronRightIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

TopProductsLeaderboard.propTypes = {
  topProductsToday: PropTypes.arrayOf(PropTypes.object),
  topProductsWeek: PropTypes.arrayOf(PropTypes.object),
  topProductsMonth: PropTypes.arrayOf(PropTypes.object),
};

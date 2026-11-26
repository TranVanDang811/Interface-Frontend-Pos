import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  TrophyIcon,
  ChevronRightIcon,
  ShoppingBagIcon,
} from "@heroicons/react/24/solid";
import { formatMoney } from "@/utils/format";

export default function TopProductsLeaderboard({ topProductsToday = [] }) {
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState("revenue"); // "revenue" | "quantity"

  const ranked = useMemo(() => {
    const list = Array.isArray(topProductsToday) ? [...topProductsToday] : [];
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
    const totalRev = list.reduce((sum, p) => sum + Number(p.revenue || 0), 0);

    return {
      items: list.slice(0, 5),
      maxMetric,
      totalRev,
    };
  }, [topProductsToday, sortBy]);

  const rankBadgeClass = (idx) => {
    if (idx === 0)
      return "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40";
    if (idx === 1)
      return "bg-slate-200/80 text-slate-700 border-slate-300 dark:bg-white/15 dark:text-slate-200 dark:border-white/25";
    if (idx === 2)
      return "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-500/20 dark:text-orange-300 dark:border-orange-500/40";
    return "bg-canvas-subtle text-content-muted border-border";
  };

  return (
    <div className="bg-surface border border-border/90 rounded-2xl p-5 sm:p-6 shadow-pos-card flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/30 flex items-center justify-center flex-shrink-0">
            <TrophyIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-content-heading tracking-tight">
              Top Món Bán Chạy Hôm Nay
            </h2>
            <p className="text-xs text-content-muted mt-0.5">
              Xếp hạng theo {sortBy === "revenue" ? "doanh thu" : "số lượng bán ra"}
            </p>
          </div>
        </div>

        {/* Sort Switch */}
        <div className="inline-flex items-center p-1 rounded-xl bg-surface-elevated border border-border self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setSortBy("revenue")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
              sortBy === "revenue"
                ? "bg-surface text-content-heading shadow-2xs border border-border/80"
                : "text-content-muted hover:text-content-primary"
            }`}
          >
            Doanh thu
          </button>
          <button
            type="button"
            onClick={() => setSortBy("quantity")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
              sortBy === "quantity"
                ? "bg-surface text-content-heading shadow-2xs border border-border/80"
                : "text-content-muted hover:text-content-primary"
            }`}
          >
            Số lượng
          </button>
        </div>
      </div>

      {/* Leaderboard List */}
      {ranked.items.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 rounded-xl bg-canvas-subtle border border-dashed border-border">
          <div className="w-12 h-12 rounded-2xl bg-surface border border-border flex items-center justify-center text-content-muted mb-3">
            <ShoppingBagIcon className="w-6 h-6 opacity-60" />
          </div>
          <p className="text-sm font-semibold text-content-primary">
            Chưa có món nào bán ra hôm nay
          </p>
          <p className="text-xs text-content-muted mt-1">
            Bảng xếp hạng top sản phẩm sẽ tự cập nhật khi có đơn hàng mới.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5 flex-1">
          {ranked.items.map((item, idx) => {
            const qty = Number(item.quantity || 0);
            const rev = Number(item.revenue || 0);
            const metricVal = sortBy === "quantity" ? qty : rev;
            const barPct = Math.max((metricVal / ranked.maxMetric) * 100, 5);
            const revShare =
              ranked.totalRev > 0 ? Math.round((rev / ranked.totalRev) * 100) : 0;

            return (
              <div
                key={`${item.productName}-${idx}`}
                className="p-3 rounded-xl bg-canvas-subtle/70 border border-border-subtle/80 hover:border-border transition-colors"
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-lg border text-[11px] font-extrabold flex items-center justify-center flex-shrink-0 tabular-nums ${rankBadgeClass(
                        idx
                      )}`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div
                        className="text-xs sm:text-[13px] font-bold text-content-heading truncate"
                        title={item.productName}
                      >
                        {item.productName}
                      </div>
                      <div className="text-[11px] text-content-muted tabular-nums">
                        {qty.toLocaleString("vi-VN")} ly/món &bull;{" "}
                        {revShare}% tỷ trọng top
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0 tabular-nums">
                    <div className="text-xs sm:text-[13px] font-extrabold text-brand-700 dark:text-accent-300">
                      {formatMoney(rev)}
                    </div>
                  </div>
                </div>

                <div className="w-full h-1.5 rounded-full bg-surface-elevated overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      idx === 0
                        ? "bg-gradient-to-r from-brand-600 to-accent-500 dark:from-accent-400 dark:to-amber-400"
                        : "bg-brand-400 dark:bg-accent-600/80"
                    }`}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer Drilldown */}
      <div className="pt-4 mt-4 border-t border-border-subtle flex items-center justify-between">
        <span className="text-xs text-content-muted">
          Hiển thị tối đa 5 sản phẩm dẫn đầu
        </span>
        <button
          type="button"
          onClick={() => navigate("/dashboard/products-history")}
          className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-accent-400 hover:underline"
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
};

import React, { useMemo } from "react";
import PropTypes from "prop-types";
import Chart from "react-apexcharts";
import { useNavigate } from "react-router-dom";
import { CreditCardIcon, ShoppingBagIcon } from "@heroicons/react/24/solid";
import { formatMoney } from "@/utils/format";

const METHOD_META = {
  CASH: { label: "Tiền mặt", color: "#16A34A" },
  BANK_TRANSFER: { label: "Chuyển khoản / QR", color: "#0284C7" },
  VNPAY: { label: "VNPay QR", color: "#2563EB" },
  MOMO: { label: "Ví MoMo", color: "#DB2777" },
  ZALOPAY: { label: "ZaloPay", color: "#0EA5E9" },
  CREDIT_CARD: { label: "Thẻ ngân hàng", color: "#7C3AED" },
  OTHER: { label: "Khác", color: "#A67C52" },
};

export default function PaymentMethodBreakdown({ daily, darkMode = false }) {
  const navigate = useNavigate();

  const breakdown = useMemo(() => {
    const raw = daily?.revenueByMethod || {};
    const entries = Object.entries(raw)
      .map(([method, amount]) => ({
        method,
        label: METHOD_META[method]?.label || method,
        color: METHOD_META[method]?.color || "#6F4E37",
        amount: Number(amount || 0),
      }))
      .filter((item) => item.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    const totalMethodAmount = entries.reduce((sum, e) => sum + e.amount, 0);
    const totalRefund = Number(daily?.totalRefund || 0);
    const paidOrders = Number(daily?.totalOrders || 0);

    return {
      entries,
      totalMethodAmount,
      totalRefund,
      paidOrders,
    };
  }, [daily]);

  const donutOptions = useMemo(
    () => ({
      chart: {
        type: "donut",
        fontFamily: "inherit",
        background: "transparent",
      },
      labels: breakdown.entries.map((e) => e.label),
      colors: breakdown.entries.map((e) => e.color),
      stroke: {
        width: 2,
        colors: [darkMode ? "#211B17" : "#FFFFFF"],
      },
      legend: { show: false },
      dataLabels: { enabled: false },
      plotOptions: {
        pie: {
          donut: {
            size: "70%",
            labels: {
              show: true,
              name: {
                show: true,
                fontSize: "11px",
                fontWeight: 600,
                color: darkMode ? "#A3968B" : "#73685F",
              },
              value: {
                show: true,
                fontSize: "15px",
                fontWeight: 800,
                color: darkMode ? "#FFFFFF" : "#1E1815",
                formatter: (val) =>
                  `${Math.round(Number(val || 0)).toLocaleString("vi-VN")} đ`,
              },
              total: {
                show: true,
                label: "Đã thanh toán",
                fontSize: "11px",
                fontWeight: 600,
                color: darkMode ? "#D4A373" : "#6F4E37",
                formatter: () =>
                  `${breakdown.totalMethodAmount.toLocaleString("vi-VN")} đ`,
              },
            },
          },
        },
      },
      tooltip: {
        theme: darkMode ? "dark" : "light",
        y: {
          formatter: (val) => formatMoney(val),
        },
      },
    }),
    [breakdown, darkMode]
  );

  const series = useMemo(
    () => breakdown.entries.map((e) => e.amount),
    [breakdown.entries]
  );

  return (
    <div className="bg-surface border border-border/90 rounded-2xl p-4 sm:p-6 shadow-pos-card flex flex-col justify-between h-full min-w-0">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2.5 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-secondary-50 text-secondary-700 dark:bg-secondary-700/25 dark:text-secondary-300 border border-secondary-200/80 dark:border-secondary-600/30 flex items-center justify-center flex-shrink-0">
            <CreditCardIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-content-heading tracking-tight">
              Kênh Thanh Toán Hôm Nay
            </h2>
            <p className="text-xs text-content-muted mt-0.5">
              Tỷ trọng theo phương thức thanh toán
            </p>
          </div>
        </div>

        {breakdown.totalRefund > 0 && (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30 flex-shrink-0 tabular-nums">
            Hoàn: {formatMoney(breakdown.totalRefund)}
          </span>
        )}
      </div>

      {/* Content */}
      {breakdown.entries.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 rounded-xl bg-canvas-subtle border border-dashed border-border">
          <div className="w-12 h-12 rounded-2xl bg-surface border border-border flex items-center justify-center text-content-muted mb-3">
            <CreditCardIcon className="w-6 h-6 opacity-60" />
          </div>
          <p className="text-sm font-semibold text-content-primary">
            Chưa có thanh toán hôm nay
          </p>
          <p className="text-xs text-content-muted mt-1 max-w-[230px]">
            Biểu đồ phân bổ Tiền mặt, Chuyển khoản và Ví sẽ hiển thị ngay khi phát sinh giao dịch.
          </p>
          <button
            type="button"
            onClick={() => navigate("/pos")}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors"
          >
            <ShoppingBagIcon className="w-3.5 h-3.5" />
            <span>Mở quầy POS tạo đơn</span>
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-center">
            <Chart
              type="donut"
              height={210}
              width="100%"
              series={series}
              options={donutOptions}
            />
          </div>

          <div className="space-y-2.5 pt-2 border-t border-border-subtle">
            {breakdown.entries.map((item) => {
              const pct =
                breakdown.totalMethodAmount > 0
                  ? Math.round((item.amount / breakdown.totalMethodAmount) * 100)
                  : 0;

              return (
                <div key={item.method} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-semibold text-content-primary truncate">
                        {item.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 tabular-nums">
                      <span className="text-[11px] font-semibold text-content-muted">
                        {pct}%
                      </span>
                      <span className="font-bold text-content-heading">
                        {formatMoney(item.amount)}
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-elevated overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(pct, 3)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

PaymentMethodBreakdown.propTypes = {
  daily: PropTypes.object,
  darkMode: PropTypes.bool,
};

import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";
import Chart from "react-apexcharts";
import { ArrowTrendingUpIcon } from "@heroicons/react/24/solid";
import { formatMoney } from "@/utils/format";

function formatShortCompact(val) {
  const num = Number(val || 0);
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (num >= 1_000) return `${Math.round(num / 1_000)}k`;
  return String(Math.round(num));
}

export default function RevenueAnalyticsChart({
  revenueLast7Days = [],
  weekRevenue = 0,
  darkMode = false,
}) {
  const [chartType, setChartType] = useState("area"); // "area" | "bar"

  const seriesMeta = useMemo(() => {
    const safeValues =
      Array.isArray(revenueLast7Days) && revenueLast7Days.length > 0
        ? revenueLast7Days.map((v) => Number(v || 0))
        : [0, 0, 0, 0, 0, 0, 0];

    const today = new Date();
    const categories = [];
    const fullDates = [];

    for (let i = safeValues.length - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dayNum = String(d.getDate()).padStart(2, "0");
      const monthNum = String(d.getMonth() + 1).padStart(2, "0");
      categories.push(i === 0 ? `Hôm nay (${dayNum}/${monthNum})` : `${dayNum}/${monthNum}`);
      fullDates.push(
        d.toLocaleDateString("vi-VN", {
          weekday: "long",
          day: "2-digit",
          month: "2-digit",
        })
      );
    }

    const totalSum = Number(
      weekRevenue || safeValues.reduce((acc, v) => acc + v, 0)
    );
    const avgPerDay = Math.round(totalSum / Math.max(safeValues.length, 1));

    let peakValue = 0;
    let peakIndex = safeValues.length - 1;
    safeValues.forEach((v, idx) => {
      if (v >= peakValue) {
        peakValue = v;
        peakIndex = idx;
      }
    });

    return {
      values: safeValues,
      categories,
      fullDates,
      totalSum,
      avgPerDay,
      peakValue,
      peakLabel: categories[peakIndex] || "--",
    };
  }, [revenueLast7Days, weekRevenue]);

  const primaryColor = darkMode ? "#D4A373" : "#6F4E37";
  const accentColor = darkMode ? "#E6D5C3" : "#A67C52";
  const labelColor = darkMode ? "#A3968B" : "#73685F";
  const gridBorder = darkMode ? "#3B312A" : "#EAE3D9";

  const chartOptions = useMemo(
    () => ({
      chart: {
        id: `revenue-7d-${chartType}`,
        toolbar: { show: false },
        zoom: { enabled: false },
        fontFamily: "inherit",
        background: "transparent",
        animations: {
          enabled: true,
          speed: 450,
        },
      },
      colors: [primaryColor],
      dataLabels: { enabled: false },
      stroke:
        chartType === "area"
          ? { curve: "smooth", width: 3 }
          : { width: 0 },
      plotOptions: {
        bar: {
          borderRadius: 8,
          borderRadiusApplication: "end",
          columnWidth: "48%",
        },
      },
      fill:
        chartType === "area"
          ? {
              type: "gradient",
              gradient: {
                shade: darkMode ? "dark" : "light",
                type: "vertical",
                shadeIntensity: 0.45,
                gradientToColors: [accentColor],
                opacityFrom: darkMode ? 0.38 : 0.3,
                opacityTo: 0.03,
                stops: [0, 95, 100],
              },
            }
          : { opacity: 0.92 },
      markers:
        chartType === "area"
          ? {
              size: 4,
              colors: [primaryColor],
              strokeColors: darkMode ? "#211B17" : "#FFFFFF",
              strokeWidth: 2,
              hover: { size: 6 },
            }
          : { size: 0 },
      grid: {
        borderColor: gridBorder,
        strokeDashArray: 4,
        padding: { left: 6, right: 6, top: 8, bottom: 0 },
      },
      xaxis: {
        categories: seriesMeta.categories,
        labels: {
          style: {
            colors: labelColor,
            fontSize: "11px",
            fontWeight: 600,
          },
          rotate: 0,
          trim: true,
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        min: 0,
        max: seriesMeta.peakValue === 0 ? 100000 : undefined,
        tickAmount: 4,
        labels: {
          style: {
            colors: labelColor,
            fontSize: "11px",
            fontWeight: 500,
          },
          formatter: (val) => formatShortCompact(val),
        },
      },
      tooltip: {
        theme: darkMode ? "dark" : "light",
        x: {
          formatter: (_, { dataPointIndex }) =>
            seriesMeta.fullDates[dataPointIndex] || "",
        },
        y: {
          formatter: (val) => formatMoney(val),
        },
      },
    }),
    [chartType, darkMode, primaryColor, accentColor, labelColor, gridBorder, seriesMeta]
  );

  const series = useMemo(
    () => [
      {
        name: "Doanh thu",
        data: seriesMeta.values,
      },
    ],
    [seriesMeta.values]
  );

  return (
    <div className="bg-surface border border-border/90 rounded-2xl p-4 sm:p-6 shadow-pos-card flex flex-col justify-between h-full min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 dark:bg-accent-500/15 dark:text-accent-300 border border-brand-200/80 dark:border-accent-500/30 flex items-center justify-center flex-shrink-0">
            <ArrowTrendingUpIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-content-heading tracking-tight">
              Xu Hướng Doanh Thu 7 Ngày
            </h2>
            <p className="text-xs text-content-muted mt-0.5">
              Thống kê các giao dịch thanh toán hoàn tất trong 7 ngày gần nhất
            </p>
          </div>
        </div>

        {/* Chart Mode Toggle */}
        <div className="inline-flex items-center p-1 rounded-xl bg-surface-elevated border border-border self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setChartType("area")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              chartType === "area"
                ? "bg-surface text-content-heading shadow-2xs border border-border/80"
                : "text-content-muted hover:text-content-primary"
            }`}
          >
            Vùng
          </button>
          <button
            type="button"
            onClick={() => setChartType("bar")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              chartType === "bar"
                ? "bg-surface text-content-heading shadow-2xs border border-border/80"
                : "text-content-muted hover:text-content-primary"
            }`}
          >
            Cột
          </button>
        </div>
      </div>

      {/* Period Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3">
        <div className="rounded-xl bg-canvas-subtle border border-border-subtle px-3.5 py-2.5">
          <div className="text-[11px] font-semibold text-content-muted uppercase tracking-wider">
            Tổng 7 ngày
          </div>
          <div className="text-sm sm:text-base font-extrabold text-content-heading tabular-nums mt-0.5">
            {formatMoney(seriesMeta.totalSum)}
          </div>
        </div>

        <div className="rounded-xl bg-canvas-subtle border border-border-subtle px-3.5 py-2.5">
          <div className="text-[11px] font-semibold text-content-muted uppercase tracking-wider">
            Trung bình / ngày
          </div>
          <div className="text-sm sm:text-base font-extrabold text-content-heading tabular-nums mt-0.5">
            {formatMoney(seriesMeta.avgPerDay)}
          </div>
        </div>

        <div className="rounded-xl bg-canvas-subtle border border-border-subtle px-3.5 py-2.5">
          <div className="text-[11px] font-semibold text-content-muted uppercase tracking-wider">
            Đỉnh điểm ({seriesMeta.peakLabel})
          </div>
          <div className="text-sm sm:text-base font-extrabold text-brand-600 dark:text-accent-400 tabular-nums mt-0.5">
            {formatMoney(seriesMeta.peakValue)}
          </div>
        </div>
      </div>

      {/* ApexChart */}
      <div className="min-h-[260px] sm:min-h-[290px] w-full min-w-0 overflow-hidden">
        <Chart
          key={chartType}
          type={chartType}
          height={295}
          series={series}
          options={chartOptions}
        />
      </div>
    </div>
  );
}

RevenueAnalyticsChart.propTypes = {
  revenueLast7Days: PropTypes.arrayOf(
    PropTypes.oneOfType([PropTypes.number, PropTypes.string])
  ),
  weekRevenue: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  darkMode: PropTypes.bool,
};

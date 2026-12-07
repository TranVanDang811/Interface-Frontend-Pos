import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  BanknotesIcon,
  ShoppingBagIcon,
  UserGroupIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/solid";
import { StatCard } from "@/components/common";
import { formatMoney } from "@/utils/format";

export default function DashboardKpiGrid({ dashboard, daily }) {
  const navigate = useNavigate();

  const metrics = useMemo(() => {
    const todayRev = Number(dashboard?.todayRevenue || 0);
    const weekRev = Number(dashboard?.weekRevenue || 0);
    const monthRev = Number(dashboard?.monthRevenue || 0);
    const todayOrders = Number(dashboard?.todayOrders || 0);
    const paidOrdersToday =
      daily?.totalOrders != null ? Number(daily.totalOrders) : todayOrders;
    const totalCustomers = Number(dashboard?.totalCustomersToday || 0);
    const newMembers = Number(dashboard?.newMembersToday || 0);

    const series = Array.isArray(dashboard?.revenueLast7Days)
      ? dashboard.revenueLast7Days
      : [];
    const yesterdayRev =
      series.length >= 2 ? Number(series[series.length - 2] || 0) : 0;

    let revTrendText = "0%";
    let revTrendType = "neutral";
    if (yesterdayRev > 0) {
      const pct = ((todayRev - yesterdayRev) / yesterdayRev) * 100;
      const rounded = Math.abs(pct) >= 10 ? pct.toFixed(0) : pct.toFixed(1);
      revTrendText = `${pct > 0 ? "+" : ""}${rounded}%`;
      revTrendType = pct > 0 ? "up" : pct < 0 ? "down" : "neutral";
    } else if (todayRev > 0) {
      revTrendText = "Mới hôm nay";
      revTrendType = "up";
    }

    const avgOrderValue =
      paidOrdersToday > 0 ? Math.round(todayRev / paidOrdersToday) : 0;
    const newMemberPct =
      totalCustomers > 0 ? Math.round((newMembers / totalCustomers) * 100) : 0;

    return {
      todayRev,
      yesterdayRev,
      weekRev,
      monthRev,
      todayOrders,
      paidOrdersToday,
      totalCustomers,
      newMembers,
      revTrendText,
      revTrendType,
      avgOrderValue,
      newMemberPct,
    };
  }, [dashboard, daily]);

  const currentMonthLabel = `Tháng ${new Date().getMonth() + 1}`;

  return (
    <section
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      aria-label="Chỉ số kinh doanh chính"
    >
      <StatCard
        isHero
        icon={BanknotesIcon}
        iconColor="brand"
        title="Doanh Thu Hôm Nay"
        value={formatMoney(metrics.todayRev)}
        trend={metrics.revTrendText}
        trendType={metrics.revTrendType}
        subtitle={`Hôm qua: ${formatMoney(metrics.yesterdayRev)}`}
        onClick={() => navigate("/dashboard/sales-history")}
      />

      <StatCard
        icon={ShoppingBagIcon}
        iconColor="emerald"
        title="Đơn Hàng Hôm Nay"
        value={metrics.todayOrders.toLocaleString("vi-VN")}
        badge={
          daily?.totalOrders != null
            ? `${metrics.paidOrdersToday} đã TT`
            : "Trong ngày"
        }
        badgeColor="emerald"
        subtitle={`TB/đơn: ${formatMoney(metrics.avgOrderValue)}`}
        onClick={() => navigate("/dashboard/orders-history")}
      />

      <StatCard
        icon={UserGroupIcon}
        iconColor="neutral"
        title="Khách Hàng Hôm Nay"
        value={metrics.totalCustomers.toLocaleString("vi-VN")}
        badge={`+${metrics.newMembers} hội viên`}
        badgeColor={metrics.newMembers > 0 ? "emerald" : "neutral"}
        subtitle={
          metrics.totalCustomers > 0
            ? `${metrics.newMemberPct}% khách mới đăng ký`
            : "Chưa có lượt khách"
        }
        onClick={() => navigate("/dashboard/customers-history")}
      />

      <StatCard
        icon={CalendarDaysIcon}
        iconColor="brand"
        title="Doanh Thu Tháng Này"
        value={formatMoney(metrics.monthRev)}
        badge={currentMonthLabel}
        badgeColor="neutral"
        subtitle={`7 ngày qua: ${formatMoney(metrics.weekRev)}`}
        onClick={() => navigate("/dashboard/sales-history")}
      />
    </section>
  );
}

DashboardKpiGrid.propTypes = {
  dashboard: PropTypes.object.isRequired,
  daily: PropTypes.object,
};

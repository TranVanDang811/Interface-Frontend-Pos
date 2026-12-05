import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  ExclamationTriangleIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/solid";
import {
  fetchDashboardReport,
  fetchDailyReport,
} from "@/features/report/reportThunks";
import { fetchCurrentShift } from "@/features/shift/shiftThunks";
import shiftAPI from "@/features/shift/shiftAPI";
import { useMaterialTailwindController } from "@/context";

import DashboardSkeleton from "./components/DashboardSkeleton";
import DashboardHeroBanner from "./components/DashboardHeroBanner";
import DashboardKpiGrid from "./components/DashboardKpiGrid";
import DashboardAlertsStrip from "./components/DashboardAlertsStrip";
import RevenueAnalyticsChart from "./components/RevenueAnalyticsChart";
import PaymentMethodBreakdown from "./components/PaymentMethodBreakdown";
import TopProductsLeaderboard from "./components/TopProductsLeaderboard";
import RecentOrdersTable from "./components/RecentOrdersTable";

function getLocalIsoDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function Home() {
  const dispatch = useDispatch();
  const [controller] = useMaterialTailwindController();
  const { darkMode = false } = controller;

  const { dashboard, daily, lastUpdated, loading, error } =
    useSelector((state) => state.report);
  const authUser = useSelector((state) => state.auth?.user);
  const currentUser = useSelector((state) => state.user?.currentUser);
  const currentShift = useSelector((state) => state.shift?.currentShift);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [terminalStatuses, setTerminalStatuses] = useState([]);

  const loadDashboardData = useCallback(async () => {
    const todayStr = getLocalIsoDate();
    const [, , , termRes] = await Promise.allSettled([
      dispatch(fetchDashboardReport()),
      dispatch(fetchDailyReport(todayStr)),
      dispatch(fetchCurrentShift()),
      shiftAPI.getTerminalsStatus(),
    ]);
    if (termRes?.status === "fulfilled") {
      const list = termRes.value?.result || termRes.value || [];
      if (Array.isArray(list)) setTerminalStatuses(list);
    }
  }, [dispatch]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const timer = setInterval(() => {
      loadDashboardData();
    }, 30000);
    return () => clearInterval(timer);
  }, [autoRefresh, loadDashboardData]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await loadDashboardData();
    } finally {
      setTimeout(() => setIsRefreshing(false), 350);
    }
  };

  if (loading && !dashboard) {
    return <DashboardSkeleton />;
  }

  if (error && !dashboard) {
    return (
      <div className="bg-surface border border-border rounded-2xl p-8 text-center space-y-4 max-w-lg mx-auto mt-10 shadow-pos-card">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
          <ExclamationTriangleIcon className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-base font-bold text-content-heading">
            Không thể tải dữ liệu Dashboard
          </h2>
          <p className="text-xs text-content-muted mt-1">
            {typeof error === "string"
              ? error
              : error?.message || "Đã xảy ra lỗi kết nối máy chủ báo cáo."}
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors"
        >
          <ArrowPathIcon className="w-4 h-4" />
          <span>Thử tải lại</span>
        </button>
      </div>
    );
  }

  if (!dashboard) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-5 sm:space-y-6 pb-8">
      {/* 1. Executive Welcome & Quick Actions Banner */}
      <DashboardHeroBanner
        user={currentUser || authUser}
        currentShift={currentShift}
        terminalStatuses={terminalStatuses}
        lastUpdated={lastUpdated}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh((prev) => !prev)}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
      />

      {/* 2. Primary 4 KPI Summary Cards */}
      <DashboardKpiGrid dashboard={dashboard} daily={daily} />

      {/* 3. Operational Alerts Strip (Cảnh báo tồn kho & Phiếu nhập hàng) */}
      <DashboardAlertsStrip dashboard={dashboard} />

      {/* 4. Revenue 7-Day Trend (8 cols) + Payment Methods Donut (4 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 min-w-0">
          <RevenueAnalyticsChart
            revenueLast7Days={dashboard.revenueLast7Days}
            weekRevenue={dashboard.weekRevenue}
            darkMode={darkMode}
          />
        </div>
        <div className="xl:col-span-4 min-w-0">
          <PaymentMethodBreakdown daily={daily} darkMode={darkMode} />
        </div>
      </section>

      {/* 5. Top Selling Products (5 cols) + Recent Orders Table (7 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 min-w-0">
          <TopProductsLeaderboard
            topProductsToday={dashboard.topProductsToday}
            topProductsWeek={dashboard.topProductsWeek}
            topProductsMonth={dashboard.topProductsMonth}
          />
        </div>
        <div className="xl:col-span-7 min-w-0">
          <RecentOrdersTable recentOrders={dashboard.recentOrders} />
        </div>
      </section>
    </div>
  );
}

export default Home;

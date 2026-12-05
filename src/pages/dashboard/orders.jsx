import React, { useEffect, useState, useMemo } from "react";
import {
  Card,
  CardBody,
  Typography,
  Button,
} from "@material-tailwind/react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  fetchOrders,
  fetchOrderSummary,
} from "@/features/order/orderThunks";
import orderAPI from "@/features/order/orderAPI";
import Pagination from "@/utils/Pagination";
import { formatDateTime } from "@/utils/dateFormat";
import {
  PageHeader,
  StatCard,
  StatusBadge,
  TableSkeleton,
  EmptyState,
} from "@/components/common";
import PosTerminalBadge from "@/components/pos/PosTerminalBadge";
import {
  MagnifyingGlassIcon,
  XMarkIcon,
  FunnelIcon,
  ArrowPathIcon,
  ShoppingBagIcon,
  ClipboardDocumentListIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  CalendarDaysIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ArrowTopRightOnSquareIcon,
  TicketIcon,
  DocumentDuplicateIcon,
  CheckIcon,
} from "@heroicons/react/24/solid";

export function Orders() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { list, loading, page, totalPages, summary, totalElements } = useSelector(
    (state) => state.order
  );

  // Dynamic stats with fallback calculation from currently loaded list
  const displaySummary = useMemo(() => {
    if (summary && typeof summary === "object") {
      return summary;
    }

    if (Array.isArray(list) && list.length > 0) {
      let revenue = 0;
      let paid = 0;
      let pending = 0;
      let hold = 0;
      let canceled = 0;

      list.forEach((ord) => {
        const amt = Number(ord.finalAmount ?? ord.totalPrice) || 0;
        if (ord.status === "PAID") {
          paid++;
          revenue += amt;
        } else if (ord.status === "PENDING") {
          pending++;
        } else if (ord.status === "HOLD") {
          hold++;
        } else if (ord.status === "CANCELED") {
          canceled++;
        }
      });

      return {
        totalOrders: totalElements || list.length,
        paidOrders: paid,
        pendingOrders: pending,
        holdOrders: hold,
        canceledOrders: canceled,
        totalRevenue: revenue,
      };
    }

    return summary || {
      totalOrders: totalElements || 0,
      paidOrders: 0,
      pendingOrders: 0,
      holdOrders: 0,
      canceledOrders: 0,
      totalRevenue: 0,
    };
  }, [summary, list, totalElements]);

  // Filter States
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("");
  const [terminalId, setTerminalId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [datePreset, setDatePreset] = useState("all");
  const [pageSize, setPageSize] = useState(10);

  // Expanded row state & cached details
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [detailCache, setDetailCache] = useState({});
  const [loadingDetailId, setLoadingDetailId] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);

  // Load data function
  const loadData = (pageNum = 1, overrideTerminal = undefined) => {
    const effectiveTerminal = overrideTerminal !== undefined ? overrideTerminal : terminalId;
    const params = {
      page: pageNum,
      size: pageSize,
    };
    if (keyword.trim()) params.keyword = keyword.trim();
    if (status) params.status = status;
    if (effectiveTerminal) params.terminalId = effectiveTerminal;
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;

    dispatch(fetchOrders(params));

    const summaryParams = {};
    if (keyword.trim()) summaryParams.keyword = keyword.trim();
    if (status) summaryParams.status = status;
    if (effectiveTerminal) summaryParams.terminalId = effectiveTerminal;
    if (fromDate) summaryParams.fromDate = fromDate;
    if (toDate) summaryParams.toDate = toDate;
    dispatch(fetchOrderSummary(summaryParams));
  };

  // Initial load
  useEffect(() => {
    loadData(1);
  }, [dispatch, pageSize]);

  // Handle Quick Date Presets
  const handleDatePreset = (preset) => {
    setDatePreset(preset);
    const now = new Date();
    const formatDateStr = (d) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    let start = "";
    let end = "";
    if (preset === "today") {
      const todayStr = formatDateStr(now);
      start = todayStr;
      end = todayStr;
    } else if (preset === "week") {
      const pastWeek = new Date();
      pastWeek.setDate(now.getDate() - 7);
      start = formatDateStr(pastWeek);
      end = formatDateStr(now);
    } else if (preset === "month") {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      start = formatDateStr(startOfMonth);
      end = formatDateStr(now);
    } else if (preset === "all") {
      start = "";
      end = "";
    }
    setFromDate(start);
    setToDate(end);

    const params = {
      page: 1,
      size: pageSize,
    };
    if (keyword.trim()) params.keyword = keyword.trim();
    if (status) params.status = status;
    if (terminalId) params.terminalId = terminalId;
    if (start) params.fromDate = start;
    if (end) params.toDate = end;

    dispatch(fetchOrders(params));

    const summaryParams = {};
    if (keyword.trim()) summaryParams.keyword = keyword.trim();
    if (status) summaryParams.status = status;
    if (terminalId) summaryParams.terminalId = terminalId;
    if (start) summaryParams.fromDate = start;
    if (end) summaryParams.toDate = end;
    dispatch(fetchOrderSummary(summaryParams));
  };

  // Handle Search Submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData(1);
  };

  // Reset Filters
  const handleResetFilters = () => {
    setKeyword("");
    setStatus("");
    setTerminalId("");
    setFromDate("");
    setToDate("");
    setDatePreset("all");

    dispatch(fetchOrders({ page: 1, size: pageSize }));
    dispatch(fetchOrderSummary({}));
  };

  // Handle Page Change
  const handlePageChange = (newPage) => {
    loadData(newPage);
  };

  // Toggle Accordion Details for an Order
  const handleToggleExpand = async (order) => {
    if (expandedOrderId === order.id) {
      setExpandedOrderId(null);
      return;
    }

    setExpandedOrderId(order.id);

    // If order already has orderDetails list
    if (order.orderDetails && order.orderDetails.length > 0) {
      setDetailCache((prev) => ({ ...prev, [order.id]: order.orderDetails }));
      return;
    }

    // Check if already in cache
    if (detailCache[order.id]) return;

    // Fetch details
    try {
      setLoadingDetailId(order.id);
      const res = await orderAPI.getOrderById(order.id);
      const data = res.result || res;
      setDetailCache((prev) => ({
        ...prev,
        [order.id]: data.orderDetails || [],
      }));
    } catch (e) {
      console.error("Load order detail error:", e);
    } finally {
      setLoadingDetailId(null);
    }
  };

  // Copy code helper
  const handleCopyCode = (code, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Format Helper for Currency
  const formatMoney = (val) => {
    return `${Number(val || 0).toLocaleString("vi-VN")} đ`;
  };

  return (
    <div className="mt-4 mb-8 flex flex-col gap-6">
      {/* ===== HEADER ===== */}
      <PageHeader
        icon={ClipboardDocumentListIcon}
        title="Lịch Sử Đơn Hàng"
        subtitle="Quản lý danh sách đơn hàng bán lẻ, giỏ hàng sản phẩm, voucher giảm giá và trạng thái xử lý"
        breadcrumbs={[
          { label: "Bán hàng", path: "/pos" },
          { label: "Lịch sử đơn hàng" },
        ]}
        action={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outlined"
              className="flex items-center gap-2 border-border text-content-secondary hover:text-content-primary normal-case text-xs font-semibold rounded-xl px-3.5 py-2.5 bg-surface hover:bg-surface-elevated transition"
              onClick={() => loadData(page)}
            >
              <ArrowPathIcon className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Làm mới
            </Button>
            <Button
              size="sm"
              className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white normal-case text-xs font-semibold rounded-xl px-4 py-2.5 shadow-sm transition"
              onClick={() => navigate("/pos")}
            >
              <ShoppingBagIcon className="w-4 h-4" />
              Tạo đơn POS
            </Button>
          </div>
        }
      />

      {/* ===== 4 THẺ KPI TỔNG QUAN ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Tổng Số Đơn Hàng"
          value={displaySummary?.totalOrders?.toLocaleString() ?? "0"}
          subtitle="Đơn hàng ghi nhận trong hệ thống"
          icon={ShoppingBagIcon}
          iconColor="brand"
        />

        <StatCard
          title="Đã Thanh Toán (PAID)"
          value={`${displaySummary?.paidOrders?.toLocaleString() ?? 0} đơn`}
          subtitle={`Doanh số: ${formatMoney(displaySummary?.totalRevenue)}`}
          icon={CheckCircleIcon}
          iconColor="emerald"
        />

        <StatCard
          title="Chờ & Tạm Giữ"
          value={`${((displaySummary?.pendingOrders || 0) + (displaySummary?.holdOrders || 0)).toLocaleString()} đơn`}
          subtitle={`Chờ: ${displaySummary?.pendingOrders || 0} • Giữ: ${displaySummary?.holdOrders || 0}`}
          icon={ClockIcon}
          iconColor="amber"
        />

        <StatCard
          title="Đơn Đã Hủy (CANCELED)"
          value={`${displaySummary?.canceledOrders?.toLocaleString() ?? 0} đơn`}
          subtitle="Đơn hủy bỏ hoặc không thanh toán"
          icon={XCircleIcon}
          iconColor="rose"
        />
      </div>

      {/* ===== BỘ LỌC & TÌM KIẾM NÂNG CAO ===== */}
      <Card className="border border-border bg-surface shadow-pos-card p-4 sm:p-5 rounded-2xl">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-4">
          {/* Quick date presets & row counter */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <CalendarDaysIcon className="w-4 h-4 text-content-muted" />
              <span className="text-xs font-semibold text-content-secondary">
                Mốc thời gian:
              </span>
              <div className="inline-flex flex-wrap rounded-xl border border-border p-0.5 bg-canvas-subtle gap-0.5">
                {[
                  { id: "all", label: "Tất cả" },
                  { id: "today", label: "Hôm nay" },
                  { id: "week", label: "7 ngày qua" },
                  { id: "month", label: "Tháng này" },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleDatePreset(preset.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                      datePreset === preset.id
                        ? "bg-surface text-brand-600 dark:text-accent-400 shadow-xs font-semibold"
                        : "text-content-secondary hover:text-content-primary"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-border p-0.5 bg-canvas-subtle gap-0.5">
                {[
                  { id: "", label: "Tất cả quầy" },
                  { id: "POS_1", label: "POS 1" },
                  { id: "POS_2", label: "POS 2" },
                ].map((term) => (
                  <button
                    key={term.id || "ALL"}
                    type="button"
                    onClick={() => {
                      setTerminalId(term.id);
                      loadData(1, term.id);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      terminalId === term.id
                        ? "bg-surface text-brand-600 dark:text-accent-400 shadow-xs"
                        : "text-content-secondary hover:text-content-primary"
                    }`}
                  >
                    {term.label}
                  </button>
                ))}
              </div>
              <div className="text-xs text-content-secondary">
                Hiển thị <span className="font-semibold text-content-primary">{list?.length || 0}</span> đơn hàng trên trang này
              </div>
            </div>
          </div>

          {/* Form inputs */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Search Input (5 cols) */}
            <div className="md:col-span-5 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-content-muted">
                <MagnifyingGlassIcon className="w-4 h-4" />
              </div>
              <input
                type="text"
                placeholder="Tìm Mã Đơn (ORD-...), Mã ID, Voucher..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 text-xs bg-canvas dark:bg-surface-elevated border border-border rounded-xl text-content-primary placeholder:text-content-muted focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              />
              {keyword && (
                <button
                  type="button"
                  onClick={() => setKeyword("")}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-content-muted hover:text-content-primary"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Trạng thái (3 cols) */}
            <div className="md:col-span-3">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2.5 text-xs bg-canvas dark:bg-surface-elevated border border-border rounded-xl text-content-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              >
                <option value="">-- Tất cả trạng thái --</option>
                <option value="PAID">Đã thanh toán (PAID)</option>
                <option value="PENDING">Chờ thanh toán (PENDING)</option>
                <option value="HOLD">Tạm giữ (HOLD)</option>
                <option value="CANCELED">Đã hủy (CANCELED)</option>
              </select>
            </div>

            {/* Từ ngày (2 cols) */}
            <div className="md:col-span-2">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setDatePreset("custom");
                }}
                className="w-full px-2.5 py-2.5 text-xs bg-canvas dark:bg-surface-elevated border border-border rounded-xl text-content-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                title="Từ ngày"
              />
            </div>

            {/* Đến ngày (2 cols) */}
            <div className="md:col-span-2">
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setDatePreset("custom");
                }}
                className="w-full px-2.5 py-2.5 text-xs bg-canvas dark:bg-surface-elevated border border-border rounded-xl text-content-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                title="Đến ngày"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-1 border-t border-border">
            <Button
              type="button"
              size="sm"
              variant="text"
              color="gray"
              className="normal-case text-xs font-semibold text-content-secondary hover:bg-canvas-subtle rounded-xl"
              onClick={handleResetFilters}
            >
              Đặt lại bộ lọc
            </Button>
            <Button
              type="submit"
              size="sm"
              className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white normal-case text-xs font-semibold shadow-xs px-4 py-2 rounded-xl transition"
            >
              <FunnelIcon className="w-3.5 h-3.5" />
              Áp dụng lọc
            </Button>
          </div>
        </form>
      </Card>

      {/* ===== BẢNG DỮ LIỆU ĐƠN HÀNG ===== */}
      <Card className="border border-border bg-surface shadow-pos-card rounded-2xl overflow-hidden">
        <CardBody className="p-0">
          {loading ? (
            <TableSkeleton rows={8} cols={9} />
          ) : !list || list.length === 0 ? (
            <div className="p-12">
              <EmptyState
                icon={ShoppingBagIcon}
                title="Không tìm thấy đơn hàng nào"
                description="Hãy thử thay đổi từ khóa tìm kiếm, trạng thái đơn hoặc khoảng ngày lọc để xem kết quả."
                action={
                  <Button
                    size="sm"
                    variant="outlined"
                    className="border-border text-content-primary normal-case text-xs font-semibold rounded-xl"
                    onClick={handleResetFilters}
                  >
                    Xóa bộ lọc
                  </Button>
                }
              />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] table-auto text-left">
                  <thead>
                    <tr className="bg-canvas-subtle/80 border-b border-border">
                      {[
                        "Mã Đơn Hàng",
                        "Quầy POS",
                        "Mã Hệ Thống",
                        "Tổng Tiền Hàng",
                        "Voucher / Giảm Giá",
                        "Tổng Thực Trả",
                        "Trạng Thái",
                        "Thời Gian Tạo",
                        "Thao Tác",
                      ].map((el) => (
                        <th
                          key={el}
                          className="py-3.5 px-5 text-[11px] font-bold uppercase text-content-secondary tracking-wider"
                        >
                          {el}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {list.map((order) => {
                      const isExpanded = expandedOrderId === order.id;
                      const details = detailCache[order.id] || order.orderDetails || [];

                      return (
                        <React.Fragment key={order.id}>
                          {/* ORDER ROW */}
                          <tr
                            className={`hover:bg-brand-50/30 dark:hover:bg-surface-elevated transition-colors ${
                              isExpanded ? "bg-brand-50/20 dark:bg-brand-950/20" : ""
                            }`}
                          >
                            {/* Mã Đơn Hàng */}
                            <td className="py-3.5 px-5">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleExpand(order)}
                                  className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1.5"
                                  title="Bấm để xem sản phẩm trong đơn"
                                >
                                  {order.orderCode}
                                  {isExpanded ? (
                                    <ChevronUpIcon className="w-3.5 h-3.5 text-brand-500" />
                                  ) : (
                                    <ChevronDownIcon className="w-3.5 h-3.5 text-content-muted" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => handleCopyCode(order.orderCode, e)}
                                  className="text-content-muted hover:text-content-primary transition p-0.5 rounded"
                                  title="Sao chép mã đơn"
                                >
                                  {copiedCode === order.orderCode ? (
                                    <CheckIcon className="w-3.5 h-3.5 text-emerald-500" />
                                  ) : (
                                    <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </td>

                            {/* Quầy POS */}
                            <td className="py-3.5 px-5">
                              <PosTerminalBadge terminalId={order.terminalId} />
                            </td>

                            {/* Mã ID */}
                            <td className="py-3.5 px-5">
                              <span className="font-mono text-[11px] text-content-muted">
                                #{order.id}
                              </span>
                            </td>

                            {/* Tổng Tiền Hàng */}
                            <td className="py-3.5 px-5">
                              <Typography className="text-xs font-semibold text-content-primary">
                                {formatMoney(order.totalPrice)}
                              </Typography>
                            </td>

                            {/* Voucher / Giảm giá */}
                            <td className="py-3.5 px-5">
                              {order.discountCode || order.discountAmount > 0 ? (
                                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40">
                                  <TicketIcon className="w-3 h-3 text-rose-500" />
                                  <span>{order.discountCode || "Voucher"}</span>
                                  <span>(-{formatMoney(order.discountAmount)})</span>
                                </div>
                              ) : (
                                <span className="text-xs text-content-muted">—</span>
                              )}
                            </td>

                            {/* Tổng Thực Trả */}
                            <td className="py-3.5 px-5">
                              <Typography className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                {formatMoney(order.finalAmount)}
                              </Typography>
                            </td>

                            {/* Trạng Thái */}
                            <td className="py-3.5 px-5">
                              <StatusBadge status={order.status} />
                            </td>

                            {/* Thời Gian Tạo */}
                            <td className="py-3.5 px-5">
                              <Typography className="text-xs text-content-secondary">
                                {formatDateTime(order.createdAt)}
                              </Typography>
                            </td>

                            {/* Thao Tác */}
                            <td className="py-3.5 px-5">
                              <div className="flex items-center gap-1.5">
                                {/* Xem nhanh accordion */}
                                <button
                                  type="button"
                                  onClick={() => handleToggleExpand(order)}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 ${
                                    isExpanded
                                      ? "bg-brand-100 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300"
                                      : "text-content-secondary hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/30"
                                  }`}
                                  title="Xem nhanh giỏ hàng"
                                >
                                  {isExpanded ? "Đóng" : "Xem SP"}
                                </button>

                                {/* Đi tới trang chi tiết đầy đủ */}
                                <button
                                  type="button"
                                  onClick={() => navigate(`/dashboard/orders/${order.id}`)}
                                  className="p-1.5 text-slate-500 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/30 rounded-lg transition-colors"
                                  title="Xem trang chi tiết đơn hàng đầy đủ"
                                >
                                  <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>

                          {/* ACCORDION ORDER DETAIL ROW */}
                          {isExpanded && (
                            <tr>
                              <td colSpan="8" className="bg-canvas-subtle/40 p-4 border-b border-border">
                                <div className="bg-surface rounded-xl p-3.5 sm:p-4 border border-border shadow-xs">
                                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-border">
                                    <div className="flex items-center gap-2">
                                      <ShoppingBagIcon className="w-4 h-4 text-brand-600 dark:text-accent-400" />
                                      <span className="text-xs font-bold text-content-primary">
                                        Giỏ hàng sản phẩm - {order.orderCode}
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => navigate(`/dashboard/orders/${order.id}`)}
                                      className="text-xs text-brand-600 dark:text-accent-400 hover:underline font-semibold flex items-center gap-1"
                                    >
                                      Xem chi tiết đầy đủ
                                      <ArrowTopRightOnSquareIcon className="w-3 h-3" />
                                    </button>
                                  </div>

                                  {loadingDetailId === order.id ? (
                                    <div className="p-4 text-center text-xs text-content-secondary flex items-center justify-center gap-2">
                                      <ArrowPathIcon className="w-3.5 h-3.5 animate-spin text-brand-600" />
                                      Đang tải chi tiết mặt hàng...
                                    </div>
                                  ) : details.length === 0 ? (
                                    <div className="p-4 text-center text-xs text-content-muted italic">
                                      Không có sản phẩm nào trong đơn hàng này
                                    </div>
                                  ) : (
                                    <div className="overflow-x-auto">
                                      <table className="w-full text-xs min-w-[520px]">
                                      <thead>
                                        <tr className="border-b border-border text-content-secondary font-semibold text-[11px]">
                                          <th className="text-left py-2 font-bold uppercase">Mã SP</th>
                                          <th className="text-left py-2 font-bold uppercase">Tên Sản Phẩm</th>
                                          <th className="text-right py-2 font-bold uppercase">Đơn Giá</th>
                                          <th className="text-center py-2 font-bold uppercase">Số Lượng</th>
                                          <th className="text-right py-2 font-bold uppercase">Thành Tiền</th>
                                        </tr>
                                      </thead>

                                      <tbody className="divide-y divide-border">
                                        {details.map((item, idx) => (
                                          <tr key={item.id || idx}>
                                            <td className="py-2.5 font-mono text-content-secondary">
                                              {item.productCode || item.productId || "—"}
                                            </td>
                                            <td className="py-2.5 font-semibold text-content-primary">
                                              {item.name}
                                            </td>
                                            <td className="py-2.5 text-right text-content-secondary font-mono">
                                              {formatMoney(item.price)}
                                            </td>
                                            <td className="py-2.5 text-center">
                                              <span className="inline-flex px-2 py-0.5 rounded-full bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-accent-400 font-bold text-[11px]">
                                                {item.quantity}
                                              </span>
                                            </td>
                                            <td className="py-2.5 text-right font-bold text-content-primary font-mono">
                                              {formatMoney(item.totalPrice || item.price * item.quantity)}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>

                                      <tfoot>
                                        <tr className="border-t border-border font-semibold text-content-secondary">
                                          <td colSpan="3" className="py-2.5 text-right">
                                            Tổng tiền hàng:
                                          </td>
                                          <td className="py-2.5 text-center font-bold text-brand-600 dark:text-accent-400">
                                            {details.reduce((sum, it) => sum + (it.quantity || 0), 0)} món
                                          </td>
                                          <td className="py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                                            {formatMoney(order.totalPrice)}
                                          </td>
                                        </tr>
                                      </tfoot>
                                    </table>
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Phân trang */}
              <div className="border-t border-border p-4">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            </>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

export default Orders;
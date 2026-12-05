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
  fetchPayments,
  fetchPaymentSummary,
} from "@/features/payment/paymentThunks";
import paymentAPI from "@/features/payment/paymentAPI";
import Pagination from "@/utils/Pagination";
import { formatDateTime } from "@/utils/dateFormat";
import PaymentSummaryCards from "./payments/PaymentSummaryCards";
import PaymentDetailModal from "./payments/PaymentDetailModal";
import InvoicePreviewModal from "./payments/InvoicePreviewModal";
import PosTerminalBadge from "@/components/pos/PosTerminalBadge";
import { EmptyState, TableSkeleton, StatusBadge, PageHeader } from "@/components/common";
import {
  MagnifyingGlassIcon,
  XMarkIcon,
  FunnelIcon,
  ArrowPathIcon,
  EyeIcon,
  PrinterIcon,
  CurrencyDollarIcon,
  ShoppingBagIcon,
  CalendarDaysIcon,
  ArrowTopRightOnSquareIcon,
} from "@heroicons/react/24/solid";

export function Payments() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { list, loading, page, totalPages, summary, totalElements } = useSelector(
    (state) => state.payment
  );

  // Dynamic stats with fallback calculation from currently loaded list
  const displaySummary = useMemo(() => {
    if (summary && typeof summary === "object") {
      return summary;
    }

    if (Array.isArray(list) && list.length > 0) {
      let revenue = 0;
      let cash = 0;
      let digital = 0;
      let refunded = 0;

      list.forEach((p) => {
        const amt = Number(p.amount) || 0;
        const ref = Number(p.totalRefunded) || 0;
        refunded += ref;

        if (p.status === "SUCCESS") {
          revenue += amt;
          if (p.method === "CASH") {
            cash += amt;
          } else {
            digital += amt;
          }
        }
      });

      return {
        totalRevenue: revenue,
        totalCash: cash,
        totalDigital: digital,
        totalRefunded: refunded,
        totalTransactions: totalElements || list.length,
      };
    }

    return summary || {
      totalRevenue: 0,
      totalCash: 0,
      totalDigital: 0,
      totalRefunded: 0,
      totalTransactions: totalElements || 0,
    };
  }, [summary, list, totalElements]);

  // Filter States
  const [keyword, setKeyword] = useState("");
  const [method, setMethod] = useState("");
  const [status, setStatus] = useState("");
  const [terminalId, setTerminalId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [datePreset, setDatePreset] = useState("all");
  const [pageSize, setPageSize] = useState(10);

  // Modals
  const [invoiceModal, setInvoiceModal] = useState({
    open: false,
    paymentId: null,
    htmlContent: "",
    loading: false,
  });

  const [detailModal, setDetailModal] = useState({
    open: false,
    payment: null,
    refundHistory: [],
    loading: false,
  });

  // Lock body scroll when any modal is open
  useEffect(() => {
    if (invoiceModal.open || detailModal.open) {
      document.body.style.overflow = "hidden";
      document.body.style.width = "100%";
    } else {
      document.body.style.overflow = "";
      document.body.style.width = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.body.style.width = "";
    };
  }, [invoiceModal.open, detailModal.open]);

  // Load data function
  const loadData = (pageNum = 1, overrideTerminal = undefined) => {
    const effectiveTerminal = overrideTerminal !== undefined ? overrideTerminal : terminalId;
    const params = {
      page: pageNum,
      size: pageSize,
    };
    if (keyword.trim()) params.keyword = keyword.trim();
    if (method) params.method = method;
    if (status) params.status = status;
    if (effectiveTerminal) params.terminalId = effectiveTerminal;
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;

    dispatch(fetchPayments(params));

    const summaryParams = {};
    if (keyword.trim()) summaryParams.keyword = keyword.trim();
    if (method) summaryParams.method = method;
    if (status) summaryParams.status = status;
    if (effectiveTerminal) summaryParams.terminalId = effectiveTerminal;
    if (fromDate) summaryParams.fromDate = fromDate;
    if (toDate) summaryParams.toDate = toDate;
    dispatch(fetchPaymentSummary(summaryParams));
  };

  // Initial load
  useEffect(() => {
    loadData(1);
  }, [dispatch, pageSize]);

  // Quick Date Preset handler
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
    if (method) params.method = method;
    if (status) params.status = status;
    if (terminalId) params.terminalId = terminalId;
    if (start) params.fromDate = start;
    if (end) params.toDate = end;

    dispatch(fetchPayments(params));

    const summaryParams = {};
    if (keyword.trim()) summaryParams.keyword = keyword.trim();
    if (method) summaryParams.method = method;
    if (status) summaryParams.status = status;
    if (terminalId) summaryParams.terminalId = terminalId;
    if (start) summaryParams.fromDate = start;
    if (end) summaryParams.toDate = end;
    dispatch(fetchPaymentSummary(summaryParams));
  };

  // Handle Search Submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData(1);
  };

  // Reset all filters
  const handleResetFilters = () => {
    setKeyword("");
    setMethod("");
    setStatus("");
    setTerminalId("");
    setFromDate("");
    setToDate("");
    setDatePreset("all");

    dispatch(fetchPayments({ page: 1, size: pageSize }));
    dispatch(fetchPaymentSummary({}));
  };

  // Handle Pagination change
  const handlePageChange = (newPage) => {
    loadData(newPage);
  };

  // Open Detail Modal
  const handleOpenDetail = async (payment) => {
    setDetailModal({
      open: true,
      payment,
      refundHistory: [],
      loading: true,
    });

    try {
      if (
        payment.status === "REFUNDED" ||
        payment.status === "PARTIALLY_REFUNDED"
      ) {
        const historyRes = await paymentAPI.getRefundHistory(payment.id);
        const historyData = historyRes.result || historyRes || [];
        setDetailModal((prev) => ({
          ...prev,
          refundHistory: historyData,
          loading: false,
        }));
      } else {
        setDetailModal((prev) => ({ ...prev, loading: false }));
      }
    } catch (e) {
      console.error("Load refund history error:", e);
      setDetailModal((prev) => ({ ...prev, loading: false }));
    }
  };

  // Open Invoice Preview Modal
  const handlePrintInvoice = async (paymentId) => {
    setInvoiceModal({
      open: true,
      paymentId,
      htmlContent: "",
      loading: true,
    });

    try {
      const res = await paymentAPI.exportInvoice(paymentId);
      setInvoiceModal({
        open: true,
        paymentId,
        htmlContent: res,
        loading: false,
      });
    } catch (error) {
      console.error("Print invoice error:", error);
      setInvoiceModal((prev) => ({ ...prev, loading: false }));
    }
  };

  // Print Window Trigger
  const handlePrint = () => {
    if (!invoiceModal.htmlContent) return;
    const w = window.open("", "", "width=380,height=650");
    w.document.write(
      `<!DOCTYPE html><html><head><title>Hóa đơn ${invoiceModal.paymentId}</title><style>body { font-family: monospace; margin: 10px; font-size: 12px; }</style></head><body>${invoiceModal.htmlContent}</body></html>`
    );
    w.document.close();
    w.focus();
    setTimeout(() => {
      w.print();
      w.close();
    }, 250);
  };

  // Format Helper for Currency
  const formatMoney = (val) => {
    return `${Number(val || 0).toLocaleString("vi-VN")} đ`;
  };

  // Helper for Method Badge
  const renderMethodBadge = (m) => {
    switch (m) {
      case "CASH":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Tiền mặt
          </span>
        );
      case "BANK_TRANSFER":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-secondary-50 text-secondary-700 dark:bg-secondary-950/40 dark:text-secondary-400 border border-secondary-200 dark:border-secondary-800">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary-500"></span>
            Chuyển khoản
          </span>
        );
      case "MOMO":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-pink-50 text-pink-700 dark:bg-pink-950/40 dark:text-pink-400 border border-pink-200 dark:border-pink-800">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span>
            Ví MoMo
          </span>
        );
      case "CREDIT_CARD":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
            Thẻ ngân hàng
          </span>
        );
      case "VNPAY":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
            VNPay
          </span>
        );
      case "ZALOPAY":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
            ZaloPay
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-surface-elevated text-content-secondary border border-border">
            {m || "Khác"}
          </span>
        );
    }
  };

  return (
    <div className="mt-4 mb-8 flex flex-col gap-6 select-none">
      {/* ===== HEADER & TITLE ===== */}
      <PageHeader
        icon={CurrencyDollarIcon}
        title="Lịch Sử Bán Hàng & Doanh Thu"
        subtitle="Theo dõi chi tiết thanh toán đơn hàng, đối soát dòng tiền và in lại hóa đơn bán lẻ"
        breadcrumbs={[
          { label: "Bán hàng", path: "/pos" },
          { label: "Lịch sử thanh toán" },
        ]}
        action={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outlined"
              className="flex items-center gap-2 bg-surface hover:bg-surface-elevated text-content-secondary hover:text-content-primary normal-case text-xs font-semibold border-border rounded-xl px-3.5 py-2.5 transition"
              onClick={() => loadData(page + 1)}
            >
              <ArrowPathIcon className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              <span>Làm mới</span>
            </Button>
            <Button
              size="sm"
              className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white normal-case text-xs font-semibold rounded-xl px-4 py-2.5 shadow-sm transition"
              onClick={() => navigate("/pos")}
            >
              <ShoppingBagIcon className="w-4 h-4" />
              <span>Quầy POS</span>
            </Button>
          </div>
        }
      />

      {/* ===== 4 THẺ KPI TỔNG QUAN TÀI CHÍNH ===== */}
      <PaymentSummaryCards
        displaySummary={displaySummary}
        formatMoney={formatMoney}
      />

      {/* ===== BỘ LỌC & TÌM KIẾM NÂNG CAO ===== */}
      <Card className="border border-border bg-surface shadow-sm rounded-2xl p-4 sm:p-5">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-4">
          {/* Hàng 1: Nút chọn khoảng thời gian nhanh */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
            <div className="flex items-center gap-2 flex-wrap">
              <CalendarDaysIcon className="w-4 h-4 text-content-muted" />
              <span className="text-xs font-bold text-content-secondary">Thời gian:</span>
              <div className="inline-flex flex-wrap rounded-xl border border-border p-1 bg-canvas-subtle gap-1">
                {[
                  { key: "all", label: "Tất cả" },
                  { key: "today", label: "Hôm nay" },
                  { key: "week", label: "7 ngày qua" },
                  { key: "month", label: "Tháng này" },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleDatePreset(item.key)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${datePreset === item.key
                      ? "bg-brand-600 text-white shadow-sm"
                      : "text-content-secondary hover:text-content-primary"
                      }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-border p-1 bg-canvas-subtle gap-1">
                {[
                  { key: "", label: "Tất cả quầy" },
                  { key: "POS_1", label: "POS 1" },
                  { key: "POS_2", label: "POS 2" },
                ].map((term) => (
                  <button
                    key={term.key || "ALL"}
                    type="button"
                    onClick={() => {
                      setTerminalId(term.key);
                      loadData(1, term.key);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      terminalId === term.key
                        ? "bg-brand-600 text-white shadow-sm"
                        : "text-content-secondary hover:text-content-primary"
                    }`}
                  >
                    {term.label}
                  </button>
                ))}
              </div>
              <div className="text-xs text-content-secondary">
                Hiển thị <span className="font-bold text-content-primary">{list?.length || 0}</span> giao dịch trên trang
              </div>
            </div>
          </div>

          {/* Hàng 2: Bộ lọc chi tiết */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 items-center">
            {/* Search Input (md:col-span-4) */}
            <div className="md:col-span-4 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-content-muted">
                <MagnifyingGlassIcon className="w-4 h-4" />
              </div>
              <input
                type="text"
                placeholder="Tìm Mã Đơn, Mã GD, Tên/SĐT Khách..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-xs bg-canvas dark:bg-surface-elevated border border-border rounded-xl text-content-primary placeholder:text-content-muted focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              {keyword && (
                <button
                  type="button"
                  onClick={() => setKeyword("")}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-content-muted hover:text-red-500"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Từ ngày (md:col-span-2) */}
            <div className="md:col-span-2">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setDatePreset("custom");
                }}
                className="w-full px-3 py-2 text-xs bg-canvas dark:bg-surface-elevated border border-border rounded-xl text-content-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500"
                title="Từ ngày"
              />
            </div>

            {/* Đến ngày (md:col-span-2) */}
            <div className="md:col-span-2">
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setDatePreset("custom");
                }}
                className="w-full px-3 py-2 text-xs bg-canvas dark:bg-surface-elevated border border-border rounded-xl text-content-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500"
                title="Đến ngày"
              />
            </div>

            {/* Phương thức (md:col-span-2) */}
            <div className="md:col-span-2">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-canvas dark:bg-surface-elevated border border-border rounded-xl text-content-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">-- Phương thức --</option>
                <option value="CASH">Tiền mặt (CASH)</option>
                <option value="BANK_TRANSFER">Chuyển khoản</option>
                <option value="MOMO">Ví MoMo</option>
                <option value="CREDIT_CARD">Thẻ ngân hàng</option>
                <option value="VNPAY">VNPay</option>
                <option value="ZALOPAY">ZaloPay</option>
              </select>
            </div>

            {/* Trạng thái (md:col-span-2) */}
            <div className="md:col-span-2">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-canvas dark:bg-surface-elevated border border-border rounded-xl text-content-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">-- Trạng thái --</option>
                <option value="SUCCESS">Thành công</option>
                <option value="REFUNDED">Đã hoàn tiền</option>
                <option value="PARTIALLY_REFUNDED">Hoàn 1 phần</option>
                <option value="PENDING">Đang chờ xử lý</option>
              </select>
            </div>
          </div>

          {/* Hàng 3: Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              className="text-xs font-semibold text-content-secondary hover:text-content-primary px-3 py-2 rounded-xl transition"
              onClick={handleResetFilters}
            >
              Đặt lại bộ lọc
            </button>
            <Button
              type="submit"
              size="sm"
              className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-sm px-4 py-2"
            >
              <FunnelIcon className="w-3.5 h-3.5" />
              <span>Áp dụng lọc</span>
            </Button>
          </div>
        </form>
      </Card>

      {/* ===== BẢNG DỮ LIỆU GIAO DỊCH THANH TOÁN ===== */}
      <Card className="border border-border bg-surface rounded-2xl shadow-sm overflow-hidden">
        <CardBody className="px-0 pt-0 pb-2">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] table-auto text-left">
              <thead>
                <tr className="bg-canvas-subtle/80 border-b border-border">
                  {[
                    "Mã Hóa Đơn",
                    "Quầy POS",
                    "Mã Đơn Hàng",
                    "Khách Hàng",
                    "Số Tiền Thực Thu",
                    "Phương Thức",
                    "Trạng Thái",
                    "Thời Gian",
                    "Thao Tác",
                  ].map((el) => (
                    <th
                      key={el}
                      className="py-3.5 px-5 text-left border-b border-border"
                    >
                      <span className="text-[11px] font-bold uppercase text-content-secondary tracking-wider">
                        {el}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>

              {loading ? (
                <TableSkeleton rows={pageSize} cols={9} />
              ) : !list || list.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={9} className="p-8">
                      <EmptyState
                        icon={ShoppingBagIcon}
                        title="Không tìm thấy giao dịch nào"
                        description="Hãy thử thay đổi từ khóa tìm kiếm, phương thức thanh toán hoặc điều chỉnh khoảng ngày lọc."
                        actionText="Xóa bộ lọc"
                        onAction={handleResetFilters}
                      />
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody className="divide-y divide-border">
                  {list.map((payment) => {
                    const hasCustomer = payment.fullName || payment.userPhone;

                    return (
                      <tr
                        key={payment.id}
                        className="hover:bg-brand-50/20 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        {/* Mã Hóa Đơn */}
                        <td className="py-3.5 px-5">
                          <span
                            className="font-mono text-xs font-bold text-brand-600 dark:text-accent-400 bg-brand-50 dark:bg-brand-950/40 px-2 py-0.5 rounded border border-brand-200 dark:border-brand-900/50 hover:underline cursor-pointer"
                            onClick={() => handleOpenDetail(payment)}
                            title="Xem chi tiết"
                          >
                            #{payment.id}
                          </span>
                        </td>

                        {/* Quầy POS */}
                        <td className="py-3.5 px-5">
                          <PosTerminalBadge terminalId={payment.terminalId} />
                        </td>

                        {/* Mã Đơn Hàng */}
                        <td className="py-3.5 px-5">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/dashboard/orders/${payment.orderId}`)
                            }
                            className="inline-flex items-center gap-1 font-mono text-xs font-bold text-content-primary hover:text-brand-600 dark:hover:text-accent-400 hover:underline"
                            title="Đi tới chi tiết đơn hàng"
                          >
                            <span>{payment.orderId}</span>
                            <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 text-content-muted" />
                          </button>
                        </td>

                        {/* Khách Hàng */}
                        <td className="py-3.5 px-5">
                          {hasCustomer ? (
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-content-primary">
                                {payment.fullName || "Khách thành viên"}
                              </span>
                              {payment.userPhone && (
                                <span className="text-[11px] font-mono text-content-secondary">
                                  {payment.userPhone}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-surface-elevated text-content-secondary border border-border">
                              Khách vãng lai
                            </span>
                          )}
                        </td>

                        {/* Số Tiền Thực Thu */}
                        <td className="py-3.5 px-5">
                          <div className="flex flex-col">
                            <span
                              className={`text-xs font-black tracking-tight ${payment.status === "REFUNDED"
                                ? "text-red-500 line-through"
                                : "text-emerald-600 dark:text-emerald-400"
                                }`}
                            >
                              {formatMoney(payment.amount)}
                            </span>
                            {payment.pointDiscount > 0 && (
                              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">
                                -Giảm điểm: {formatMoney(payment.pointDiscount)}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Phương Thức */}
                        <td className="py-3.5 px-5">
                          {renderMethodBadge(payment.method)}
                        </td>

                        {/* Trạng Thái */}
                        <td className="py-3.5 px-5">
                          <StatusBadge status={payment.status} />
                        </td>

                        {/* Thời Gian */}
                        <td className="py-3.5 px-5">
                          <span className="text-xs text-content-secondary font-medium">
                            {formatDateTime(payment.paymentDate)}
                          </span>
                        </td>

                        {/* Thao Tác */}
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-1.5">
                            {/* Xem chi tiết */}
                            <button
                              type="button"
                              onClick={() => handleOpenDetail(payment)}
                              className="p-1.5 text-slate-500 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/40 rounded-lg transition"
                              title="Xem chi tiết giao dịch"
                            >
                              <EyeIcon className="w-4 h-4" />
                            </button>

                            {/* In hóa đơn */}
                            <button
                              type="button"
                              onClick={() => handlePrintInvoice(payment.id)}
                              className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition"
                              title="In hóa đơn bán hàng"
                            >
                              <PrinterIcon className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              )}
            </table>
          </div>

          {/* Phân trang */}
          {!loading && list && list.length > 0 && (
            <div className="border-t border-border py-3.5 px-4 flex items-center justify-between flex-wrap gap-3">
              <div className="text-xs text-content-secondary">
                Trang <span className="font-bold text-content-primary">{page + 1}</span> / {totalPages || 1}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </CardBody>
      </Card>

      {/* ===== MODAL CHI TIẾT GIAO DỊCH THANH TOÁN ===== */}
      <PaymentDetailModal
        detailModal={detailModal}
        onClose={() => setDetailModal({ open: false, payment: null, refundHistory: [] })}
        onNavigateOrder={(orderId) => navigate(`/dashboard/orders/${orderId}`)}
        onPrint={handlePrintInvoice}
        formatMoney={formatMoney}
        renderMethodBadge={renderMethodBadge}
        renderStatusBadge={(st) => <StatusBadge status={st} />}
      />

      {/* ===== MODAL IN HÓA ĐƠN NHIỆT (THERMAL RECEIPT PREVIEW) ===== */}
      <InvoicePreviewModal
        modal={invoiceModal}
        onClose={() => setInvoiceModal({ open: false, paymentId: null, htmlContent: "" })}
        onPrint={handlePrint}
      />
    </div>
  );
}

export default Payments;

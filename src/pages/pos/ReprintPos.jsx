import { exportInvoice, fetchPayments, fetchPaymentSummary } from "@/features/payment/paymentThunks";
import { showAlert } from "@/features/alert/alertSlice";
import { useEffect, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import RefundModal from "./RefundModal";
import ThermalInvoiceModal from "@/components/pos/ThermalInvoiceModal";
import ThermalReceipt from "@/components/pos/ThermalReceipt";
import PosTerminalBadge from "@/components/pos/PosTerminalBadge";
import { getLocalDateStr } from "@/utils/format";
import {
  PrinterIcon,
  ArrowUturnLeftIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  ArrowLeftIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  BanknotesIcon,
  CreditCardIcon,
  QrCodeIcon,
  DocumentTextIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/solid";

/* ---------------- STATUS BADGE ---------------- */
const StatusBadge = ({ status }) => {
  const map = {
    SUCCESS: { label: "Thành công", color: "bg-emerald-100 text-emerald-800 border-emerald-200" },
    REFUNDED: { label: "Đã hoàn tiền", color: "bg-red-100 text-red-700 border-red-200" },
    PARTIALLY_REFUNDED: { label: "Hoàn một phần", color: "bg-amber-100 text-amber-800 border-amber-200" },
    FAILED: { label: "Thất bại", color: "bg-gray-100 text-gray-700 border-gray-300" },
    PENDING: { label: "Đang chờ", color: "bg-amber-100 text-amber-800 border-amber-200" },
  };

  const current = map[status] || { label: status, color: "bg-gray-100 text-gray-700 border-gray-200" };

  return (
    <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold border ${current.color}`}>
      {current.label}
    </span>
  );
};

/* ---------------- METHOD BADGE ---------------- */
const MethodBadge = ({ method }) => {
  switch (method) {
    case "CASH":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-md border border-green-200">
          <BanknotesIcon className="h-3.5 w-3.5" />
          Tiền mặt
        </span>
      );
    case "BANK_TRANSFER":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-secondary-700 bg-secondary-50 px-2 py-0.5 rounded-md border border-secondary-200">
          <QrCodeIcon className="h-3.5 w-3.5" />
          Chuyển khoản QR
        </span>
      );
    case "MOMO":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-pink-700 bg-pink-50 px-2 py-0.5 rounded-md border border-pink-200">
          Ví MoMo
        </span>
      );
    case "CREDIT_CARD":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
          <CreditCardIcon className="h-3.5 w-3.5" />
          Thẻ / POS
        </span>
      );
    default:
      return <span className="text-xs text-gray-500 font-medium">{method || "—"}</span>;
  }
};

/* ---------------- EXPANDED DETAIL ROW ---------------- */
const ExpandedDetail = ({ payment }) => {
  const Item = ({ label, value }) => (
    <div>
      <div className="text-[11px] text-gray-500 font-semibold mb-0.5">{label}</div>
      <div className="text-sm font-bold text-gray-800">{value}</div>
    </div>
  );

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-3 px-5 py-3.5 border-t border-gray-100 bg-gray-50/80 text-xs">
      <Item label="Mã đơn hàng (Order ID)" value={payment.orderId || "—"} />
      <Item label="Quầy POS" value={<PosTerminalBadge terminalId={payment.terminalId} />} />
      <Item label="Phương thức" value={<MethodBadge method={payment.method} />} />
      <Item label="Trạng thái" value={<StatusBadge status={payment.status} />} />
      <Item
        label="Tiền khách đưa"
        value={payment.cashReceived != null ? `${payment.cashReceived.toLocaleString()} đ` : "—"}
      />
      <Item
        label="Tiền thối lại"
        value={payment.changeAmount != null ? `${payment.changeAmount.toLocaleString()} đ` : "—"}
      />
      <Item label="Ghi chú" value={payment.note || "—"} />
    </div>
  );
};

/* ---------------- CARD COMPONENT ---------------- */
const PaymentCard = ({ payment, expanded, onToggle, onReprint, onRefund, isReprinting }) => {
  return (
    <div className={`bg-surface border rounded-xl transition hover:border-brand-500/60 shadow-pos-card ${expanded ? "shadow-pos-dropdown border-brand-500/50" : "border-border"}`}>
      <div
        onClick={onToggle}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 cursor-pointer select-none"
      >
        {/* LEFT: Mã giao dịch & Khách hàng */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono font-bold text-sm text-content-primary truncate">
              {payment.transactionId || payment.orderId || payment.id}
            </span>
            <PosTerminalBadge terminalId={payment.terminalId} />
            <MethodBadge method={payment.method} />
          </div>
          <div className="text-xs text-content-secondary mt-0.5 truncate">
            <strong>{payment.fullName || payment.userName || "Khách vãng lai"}</strong>
            {(payment.userPhone || payment.Phone) && (
              <span className="text-content-muted"> • {payment.userPhone || payment.Phone}</span>
            )}
          </div>
        </div>

        {/* MIDDLE: Thời gian thanh toán */}
        <div className="text-xs text-content-secondary flex items-center gap-1 font-mono">
          <ClockIcon className="h-3.5 w-3.5 text-content-muted" />
          <span>{payment.paymentDate ? new Date(payment.paymentDate).toLocaleString("vi-VN") : "—"}</span>
        </div>

        {/* RIGHT: Trạng thái, Số tiền & Thao tác */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 justify-between sm:justify-end">
          <StatusBadge status={payment.status} />

          <div
            className={`font-mono font-extrabold text-sm sm:text-base text-right min-w-[90px] ${
              payment.status === "REFUNDED" ? "text-red-600 line-through" : "text-emerald-700 dark:text-emerald-400"
            }`}
          >
            {(payment.finalAmount ?? payment.amount ?? 0).toLocaleString()} đ
          </div>

          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            {/* Nút In Lại */}
            <button
              type="button"
              onClick={() => onReprint(payment.id)}
              disabled={isReprinting}
              className="h-10 bg-brand-600 hover:bg-brand-700 active:scale-95 text-white text-xs sm:text-sm font-extrabold px-4 rounded-xl transition flex items-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
              title="Xem trước & In lại hóa đơn K80"
            >
              <PrinterIcon className="h-4 w-4" />
              <span>In bill</span>
            </button>

            {/* Nút Hoàn Tiền */}
            {payment.status !== "REFUNDED" && (
              <button
                type="button"
                onClick={() => onRefund(payment)}
                className="h-10 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/50 border-2 border-red-200 dark:border-red-800/60 text-xs sm:text-sm font-extrabold px-3.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                title="Hoàn tiền trả món"
              >
                <ArrowUturnLeftIcon className="h-4 w-4" />
                <span>Hoàn tiền</span>
              </button>
            )}
          </div>

          <ChevronDownIcon
            className={`h-4 w-4 text-content-muted transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {expanded && <ExpandedDetail payment={payment} />}
    </div>
  );
};

/* ---------------- FILTER BAR ---------------- */
const FilterBar = ({ filters, onChange, onReset }) => {
  const base = "h-11 border-2 border-border-strong rounded-xl px-3.5 text-sm bg-surface dark:bg-[#191411] text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500";

  // Phím lọc nhanh ngày
  const setQuickDate = (type) => {
    const today = getLocalDateStr(new Date());
    if (type === "today") {
      onChange("fromDate", today);
      onChange("toDate", today);
    } else if (type === "7days") {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      onChange("fromDate", getLocalDateStr(d));
      onChange("toDate", today);
    } else if (type === "month") {
      const d = new Date();
      const firstDay = getLocalDateStr(new Date(d.getFullYear(), d.getMonth(), 1));
      onChange("fromDate", firstDay);
      onChange("toDate", today);
    } else if (type === "all") {
      onChange("fromDate", "");
      onChange("toDate", "");
    }
  };

  return (
    <div className="bg-surface p-4 rounded-2xl border border-border shadow-pos-card mb-5 space-y-3">
      {/* Hàng 1: Nút bấm lọc nhanh theo ngày + Quầy POS */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-content-secondary mr-1 flex items-center gap-1">
            <CalendarDaysIcon className="h-4 w-4 text-brand-600" />
            Lọc nhanh:
          </span>
          <button
            type="button"
            onClick={() => setQuickDate("all")}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition border-2 cursor-pointer ${
              !filters.fromDate && !filters.toDate
                ? "bg-brand-600 text-white border-brand-500 shadow-sm"
                : "bg-canvas-subtle dark:bg-[#382D25] hover:bg-brand-50 text-content-primary border-border-strong"
            }`}
          >
            Tất cả thời gian
          </button>
          <button
            type="button"
            onClick={() => setQuickDate("today")}
            className="min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-canvas-subtle dark:bg-[#382D25] hover:bg-brand-50 text-content-primary border-2 border-border-strong transition cursor-pointer"
          >
            Hôm nay
          </button>
          <button
            type="button"
            onClick={() => setQuickDate("7days")}
            className="min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-canvas-subtle dark:bg-[#382D25] hover:bg-brand-50 text-content-primary border-2 border-border-strong transition cursor-pointer"
          >
            7 ngày qua
          </button>
          <button
            type="button"
            onClick={() => setQuickDate("month")}
            className="min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-canvas-subtle dark:bg-[#382D25] hover:bg-brand-50 text-content-primary border-2 border-border-strong transition cursor-pointer"
          >
            Tháng này
          </button>
        </div>

        <div className="inline-flex items-center rounded-xl border-2 border-border-strong p-1 bg-canvas-subtle dark:bg-[#2B231E] gap-1">
          {[
            { id: "", label: "Tất cả quầy" },
            { id: "POS_1", label: "POS 1" },
            { id: "POS_2", label: "POS 2" },
          ].map((term) => (
            <button
              key={term.id || "ALL"}
              type="button"
              onClick={() => onChange("terminalId", term.id)}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                (filters.terminalId || "") === term.id
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-content-primary hover:bg-surface/60"
              }`}
            >
              {term.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hàng 2: Các ô nhập điều kiện lọc */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5">
        <div>
          <label className="block text-[11px] font-semibold text-gray-500 mb-1">Từ ngày</label>
          <input
            type="date"
            value={filters.fromDate}
            onChange={(e) => onChange("fromDate", e.target.value)}
            className={`${base} w-full`}
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-500 mb-1">Đến ngày</label>
          <input
            type="date"
            value={filters.toDate}
            onChange={(e) => onChange("toDate", e.target.value)}
            className={`${base} w-full`}
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-500 mb-1">Trạng thái</label>
          <select
            value={filters.status}
            onChange={(e) => onChange("status", e.target.value)}
            className={`${base} w-full`}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="SUCCESS">Thành công (SUCCESS)</option>
            <option value="REFUNDED">Đã hoàn tiền (REFUNDED)</option>
            <option value="PARTIALLY_REFUNDED">Hoàn một phần (PARTIALLY)</option>
            <option value="FAILED">Thất bại (FAILED)</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-500 mb-1">Phương thức</label>
          <select
            value={filters.method}
            onChange={(e) => onChange("method", e.target.value)}
            className={`${base} w-full`}
          >
            <option value="">Tất cả phương thức</option>
            <option value="CASH">Tiền mặt (CASH)</option>
            <option value="BANK_TRANSFER">Chuyển khoản QR (BANK_TRANSFER)</option>
            <option value="MOMO">Ví MoMo (MOMO)</option>
            <option value="CREDIT_CARD">Thẻ / POS (CREDIT_CARD)</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-content-secondary uppercase mb-1">Tìm kiếm từ khóa</label>
          <div className="relative">
            <MagnifyingGlassIcon className="h-4 w-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-content-muted" />
            <input
              placeholder="Mã GD, SĐT, tên KH..."
              value={filters.keyword}
              onChange={(e) => onChange("keyword", e.target.value)}
              className={`${base} w-full pl-8`}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={onReset}
          className="h-10 px-4 rounded-xl border border-border-strong bg-canvas-subtle dark:bg-[#382D25] text-xs sm:text-sm text-content-primary hover:text-red-500 font-bold flex items-center gap-1.5 transition cursor-pointer"
        >
          <ArrowPathIcon className="h-4 w-4" />
          <span>Đặt lại bộ lọc</span>
        </button>
      </div>
    </div>
  );
};

const INITIAL_FILTERS = {
  page: 1,
  size: 15,
  fromDate: "",
  toDate: "",
  status: "",
  method: "",
  terminalId: "",
  keyword: "",
};

/* ================= MAIN COMPONENT ================= */
export default function ReprintPos() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { list = [], totalPages = 1, page = 0, loading = false, summary } = useSelector(
    (state) => state.payment
  );

  const [expandedRow, setExpandedRow] = useState(null);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [reprintingId, setReprintingId] = useState(null);

  // Invoice modal state
  const [modal, setModal] = useState({
    open: false,
    paymentId: null,
    htmlContent: "",
    payment: null,
  });

  // Refund modal state
  const [refundModal, setRefundModal] = useState({
    open: false,
    payment: null,
  });

  // Phím tắt Esc đóng modal xem trước
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && modal.open) {
        closeInvoiceModal();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [modal.open]);

  // Tự động tải danh sách & tóm tắt theo bộ lọc
  useEffect(() => {
    const t = setTimeout(() => {
      const cleanParams = Object.entries(filters).reduce((acc, [k, v]) => {
        if (v !== "" && v !== null && v !== undefined) {
          acc[k] = v;
        }
        return acc;
      }, {});
      dispatch(fetchPayments(cleanParams));
      dispatch(fetchPaymentSummary(cleanParams));
    }, 350);
    return () => clearTimeout(t);
  }, [filters, dispatch]);

  const handleFilterChange = (k, v) =>
    setFilters((prev) => ({ ...prev, [k]: v, page: 1 }));

  const handlePageChange = (newPage) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
  };

  // Mở xem trước hóa đơn in nhiệt
  const handleReprint = async (id) => {
    setReprintingId(id);
    try {
      const payment = list.find((p) => p.id === id) || null;
      const res = await dispatch(exportInvoice(id)).unwrap();
      setModal({ open: true, paymentId: id, htmlContent: res, payment });
    } catch (err) {
      console.error("Export invoice error:", err);
    } finally {
      setReprintingId(null);
    }
  };

  // In hóa đơn nhiệt chuẩn K80
  const handlePrint = () => {
    if (!modal.htmlContent) return;

    const printWindow = window.open("", "_blank", "width=400,height=650");
    if (!printWindow) {
      dispatch(showAlert({ message: "Trình duyệt đã chặn pop-up. Vui lòng cho phép mở pop-up để in hóa đơn!", type: "amber" }));
      return;
    }

    const styledHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8"/>
        <title>In Lại Hóa Đơn - ${modal.paymentId || ""}</title>
        <style>
          @page {
            size: 80mm auto;
            margin: 0;
          }
          @media print {
            body {
              margin: 0;
              padding: 4mm;
              width: 80mm;
              font-family: monospace;
            }
          }
        </style>
      </head>
      <body>
        ${modal.htmlContent}
        <script>
          window.onload = function() {
            window.focus();
            window.print();
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(styledHtml);
    printWindow.document.close();
  };

  const openRefund = (payment) => setRefundModal({ open: true, payment });
  const closeRefund = () => setRefundModal({ open: false, payment: null });
  const closeInvoiceModal = () =>
    setModal({ open: false, paymentId: null, htmlContent: "", payment: null });

  return (
    <div className="p-4 sm:p-6 bg-canvas min-h-screen text-content-primary font-sans select-none">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-xl font-bold text-content-primary flex items-center gap-2">
            <DocumentTextIcon className="h-6 w-6 text-brand-600" />
            Tra Cứu & In Lại Hóa Đơn (Reprint POS)
          </h1>
          <p className="text-xs text-content-secondary mt-0.5">
            Lịch sử giao dịch bán hàng, xem lại hóa đơn nhiệt K80 và hỗ trợ hoàn trả món
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/pos")}
          className="h-11 bg-surface dark:bg-[#382D25] border-2 border-border-strong hover:bg-canvas-subtle text-content-primary px-5 rounded-xl text-sm font-extrabold transition flex items-center gap-2 shadow-sm self-start sm:self-auto cursor-pointer active:scale-95"
        >
          <ArrowLeftIcon className="h-5 w-5" />
          <span>Quay lại POS</span>
        </button>
      </div>

      {/* THẺ THỐNG KÊ DOANH THU & GIAO DỊCH */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="bg-surface p-4 rounded-2xl border border-border shadow-pos-card">
          <div className="text-[11px] font-bold text-content-muted uppercase tracking-wide">
            Tổng giao dịch
          </div>
          <div className="text-xl font-extrabold text-content-primary mt-1 font-mono">
            {summary?.totalTransactions != null ? Number(summary.totalTransactions).toLocaleString() : list.length}
          </div>
        </div>

        <div className="bg-surface p-4 rounded-2xl border border-border shadow-pos-card">
          <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
            Tổng doanh thu
          </div>
          <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
            {summary?.totalRevenue != null
              ? `${Number(summary.totalRevenue).toLocaleString()} đ`
              : "0 đ"}
          </div>
        </div>

        <div className="bg-surface p-4 rounded-2xl border border-border shadow-pos-card">
          <div className="text-[11px] font-bold text-brand-600 dark:text-accent-400 uppercase tracking-wide">
            Tiền mặt / Điện tử
          </div>
          <div className="text-xs font-semibold text-content-secondary mt-1.5 space-y-0.5">
            <div>Tiền mặt: <strong className="text-content-primary font-mono">{summary?.totalCash != null ? Number(summary.totalCash).toLocaleString() : 0} đ</strong></div>
            <div>Điện tử: <strong className="text-content-primary font-mono">{summary?.totalDigital != null ? Number(summary.totalDigital).toLocaleString() : 0} đ</strong></div>
          </div>
        </div>

        <div className="bg-surface p-4 rounded-2xl border border-border shadow-pos-card">
          <div className="text-[11px] font-bold text-red-500 uppercase tracking-wide">
            Đã hoàn tiền
          </div>
          <div className="text-xl font-extrabold text-red-600 mt-1 font-mono">
            {summary?.totalRefunded != null
              ? `${Number(summary.totalRefunded).toLocaleString()} đ`
              : "0 đ"}
          </div>
        </div>
      </div>

      {/* BỘ LỌC TÌM KIẾM */}
      <FilterBar
        filters={filters}
        onChange={handleFilterChange}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      {/* DANH SÁCH GIAO DỊCH */}
      <div className="flex flex-col gap-2.5">
        {loading ? (
          <div className="text-center py-12 bg-surface rounded-2xl border border-border">
            <div className="w-8 h-8 border-3 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-xs font-semibold text-content-secondary">Đang tải danh sách giao dịch...</p>
          </div>
        ) : list.length === 0 ? (
          <div className="text-center py-12 bg-surface rounded-2xl border border-border text-content-secondary">
            <DocumentTextIcon className="h-10 w-10 mx-auto text-content-muted mb-2 opacity-60" />
            <p className="text-sm font-bold text-content-primary">Không tìm thấy giao dịch nào</p>
            <p className="text-xs text-content-secondary mt-1">
              Thử thay đổi bộ lọc ngày hoặc từ khóa tìm kiếm
            </p>
          </div>
        ) : (
          list.map((p) => (
            <PaymentCard
              key={p.id}
              payment={p}
              expanded={expandedRow === p.id}
              onToggle={() => setExpandedRow(expandedRow === p.id ? null : p.id)}
              onReprint={handleReprint}
              onRefund={openRefund}
              isReprinting={reprintingId === p.id}
            />
          ))
        )}
      </div>

      {/* PHÂN TRANG */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 bg-surface px-4 sm:px-5 py-3 rounded-2xl border border-border shadow-sm mt-4">
          <div className="text-xs text-content-secondary font-medium">
            Trang <strong>{filters.page}</strong> / <strong>{totalPages}</strong>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={filters.page <= 1}
              onClick={() => handlePageChange(filters.page - 1)}
              className="h-10 px-4 border-2 border-border-strong rounded-xl text-sm font-bold text-content-primary bg-surface dark:bg-[#382D25] hover:bg-surface-elevated disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              ← Trang trước
            </button>
            <button
              type="button"
              disabled={filters.page >= totalPages}
              onClick={() => handlePageChange(filters.page + 1)}
              className="h-10 px-4 border-2 border-border-strong rounded-xl text-sm font-bold text-content-primary bg-surface dark:bg-[#382D25] hover:bg-surface-elevated disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              Trang sau →
            </button>
          </div>
        </div>
      )}

      {/* MODAL XEM TRƯỚC HÓA ĐƠN K80 */}
      <ThermalInvoiceModal
        open={modal.open}
        htmlContent={modal.htmlContent}
        paymentId={modal.paymentId}
        terminalId={modal.payment?.terminalId}
        onClose={closeInvoiceModal}
        title="In Lại Hóa Đơn Bán Hàng"
      />

      {/* MODAL HOÀN TIỀN */}
      <RefundModal
        open={refundModal.open}
        payment={refundModal.payment}
        onClose={closeRefund}
        onSuccess={() => {
          dispatch(fetchPayments(filters));
          dispatch(fetchPaymentSummary(filters));
        }}
      />
    </div>
  );
}

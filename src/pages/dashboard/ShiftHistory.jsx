import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  BanknotesIcon,
  ClockIcon,
  ArrowPathIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  PrinterIcon,
  CalendarDaysIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  BuildingStorefrontIcon,
  UserIcon,
  XMarkIcon,
  ScaleIcon,
  PlusIcon,
} from "@heroicons/react/24/solid";
import { useNavigate, useLocation } from "react-router-dom";
import shiftAPI from "@/features/shift/shiftAPI";
import { formatMoney, formatDateTime, getLocalDateStr } from "@/utils/format";

const TERMINALS = [
  { id: "ALL", label: "Tất cả quầy" },
  { id: "POS_1", label: "POS 1 (Quầy chính)", badge: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  { id: "POS_2", label: "POS 2 (Quầy phụ)", badge: "bg-purple-500/10 text-purple-500 border-purple-500/20" },
];

export default function ShiftHistory({ isPosView = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isPos = isPosView || location.pathname.startsWith("/pos");

  const [shifts, setShifts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const [selectedTerminal, setSelectedTerminal] = useState("ALL");
  const [datePreset, setDatePreset] = useState("all");

  const [filters, setFilters] = useState({
    keyword: "",
    fromDate: "",
    toDate: "",
    status: "CLOSED",
    page: 0,
    size: 15,
  });

  // Modal chi tiết ca
  const [detailModal, setDetailModal] = useState({
    open: false,
    shift: null,
  });

  // Modal in nhiệt HTML
  const [printModal, setPrintModal] = useState({
    open: false,
    htmlContent: "",
    shiftCode: "",
  });

  // Tải tóm tắt KPI
  const loadSummary = useCallback(async () => {
    try {
      const res = await shiftAPI.getShiftHistorySummary({
        terminalId: selectedTerminal !== "ALL" ? selectedTerminal : undefined,
        fromDate: filters.fromDate || undefined,
        toDate: filters.toDate || undefined,
      });
      if (res && res.result) {
        setSummary(res.result);
      }
    } catch (err) {
      console.error("Lỗi tải tóm tắt kết toán ca:", err);
    }
  }, [selectedTerminal, filters.fromDate, filters.toDate]);

  // Tải danh sách ca
  const loadShifts = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: filters.page,
        size: filters.size,
        status: filters.status,
      };
      if (selectedTerminal !== "ALL") params.terminalId = selectedTerminal;
      if (filters.keyword.trim()) params.keyword = filters.keyword.trim();
      if (filters.fromDate) params.fromDate = filters.fromDate;
      if (filters.toDate) params.toDate = filters.toDate;

      const res = await shiftAPI.getShiftHistory(params);
      if (res && res.result) {
        setShifts(res.result.content || []);
        setTotalPages(res.result.totalPages || 1);
        setTotalElements(res.result.totalElements || 0);
      }
    } catch (err) {
      console.error("Lỗi tải lịch sử ca làm việc:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedTerminal, filters]);

  useEffect(() => {
    loadShifts();
    loadSummary();
  }, [loadShifts, loadSummary]);

  // Bộ lọc nhanh ngày (chuẩn hóa local timezone)
  const handleDatePreset = (preset) => {
    setDatePreset(preset);
    let from = "";
    let to = "";

    if (preset === "today") {
      const today = getLocalDateStr(new Date());
      from = today;
      to = today;
    } else if (preset === "yesterday") {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      const yesterday = getLocalDateStr(d);
      from = yesterday;
      to = yesterday;
    } else if (preset === "week") {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      from = getLocalDateStr(d);
      to = getLocalDateStr(new Date());
    } else if (preset === "month") {
      const d = new Date();
      const firstDay = new Date(d.getFullYear(), d.getMonth(), 1);
      from = getLocalDateStr(firstDay);
      to = getLocalDateStr(new Date());
    } else if (preset === "all") {
      from = "";
      to = "";
    }

    setFilters((prev) => ({
      ...prev,
      fromDate: from,
      toDate: to,
      page: 0,
    }));
  };

  const handleReset = () => {
    setSelectedTerminal("ALL");
    setDatePreset("all");
    setFilters({
      keyword: "",
      fromDate: "",
      toDate: "",
      status: "CLOSED",
      page: 0,
      size: 15,
    });
  };

  // Tính thời lượng làm việc (Duration)
  const formatDuration = (start, end) => {
    if (!start || !end) return "--";
    try {
      const s = new Date(start);
      const e = new Date(end);
      const diffMs = e - s;
      if (diffMs <= 0) return "--";
      const totalMinutes = Math.floor(diffMs / 60000);
      const hours = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      return `${hours}h ${mins}m`;
    } catch {
      return "--";
    }
  };

  // Xem phiếu in nhiệt HTML
  const handleViewReceipt = async (shiftCode) => {
    try {
      const html = await shiftAPI.exportShiftReport(shiftCode);
      setPrintModal({
        open: true,
        htmlContent: html,
        shiftCode,
      });
    } catch (err) {
      console.error("Lỗi xuất biên bản in:", err);
    }
  };

  // In phiếu nhiệt
  const handlePrint = () => {
    const w = window.open("", "", "width=380,height=650");
    if (w) {
      w.document.write(`
        <html>
          <head>
            <title>Biên bản kết toán ca - ${printModal.shiftCode}</title>
            <style>
              body { font-family: 'Courier New', monospace; margin: 0; padding: 10px; font-size: 12px; }
            </style>
          </head>
          <body>${printModal.htmlContent}</body>
        </html>
      `);
      w.document.close();
      w.focus();
      w.print();
      w.close();
    }
  };

  // Helper hiển thị badge quầy
  const renderTerminalBadge = (terminalId) => {
    const term = (terminalId || "").toUpperCase();
    if (term.includes("POS_1") || term.includes("POS 1") || term.includes("MAIN")) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-500 border border-blue-500/20">
          <BuildingStorefrontIcon className="w-3.5 h-3.5" />
          POS 1 (Quầy chính)
        </span>
      );
    }
    if (term.includes("POS_2") || term.includes("POS 2")) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/10 text-purple-500 border border-purple-500/20">
          <BuildingStorefrontIcon className="w-3.5 h-3.5" />
          POS 2 (Quầy phụ)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-500/10 text-slate-400 border border-slate-500/20">
        {terminalId || "POS"}
      </span>
    );
  };

  // Helper hiển thị chênh lệch tiền
  const renderDifferenceBadge = (diff) => {
    const d = Number(diff || 0);
    if (d === 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
          <CheckCircleIcon className="w-3.5 h-3.5" />
          Khớp 0 đ
        </span>
      );
    }
    if (d < 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20">
          <ExclamationTriangleIcon className="w-3.5 h-3.5" />
          Thiếu {formatMoney(Math.abs(d))}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20">
        <PlusIcon className="w-3.5 h-3.5" />
        Thừa {formatMoney(d)}
      </span>
    );
  };

  return (
    <div className={`flex flex-col gap-6 ${isPos ? "p-4 sm:p-6 max-w-7xl mx-auto" : "mt-4 mb-8"}`}>
      {/* ===== HEADER TIÊU ĐỀ ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface border border-border p-5 sm:p-6 rounded-xl">
        <div className="flex items-center gap-3">
          {isPos && (
            <button
              onClick={() => navigate("/pos/manage")}
              className="p-2 rounded-lg bg-canvas-subtle hover:bg-surface-elevated text-content-secondary hover:text-content-primary transition cursor-pointer"
              title="Quay lại Quản lý POS"
            >
              <ArrowLeftIcon className="w-5 h-5" />
            </button>
          )}

          <div className="w-10 h-10 rounded-lg bg-canvas-subtle text-brand-700 dark:text-accent-300 flex items-center justify-center shrink-0 border border-border">
            <ScaleIcon className="w-5 h-5" />
          </div>

          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-content-heading tracking-tight flex items-center gap-2">
              Lịch Sử Kết Toán Ca Làm Việc
            </h1>
            <p className="text-xs sm:text-sm text-content-muted mt-0.5">
              Quản lý và tra cứu chi tiết các phiên bàn giao, kết toán tiền mặt phân tách theo quầy POS 1 và POS 2
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPos ? (
            <button
              onClick={() => navigate("/pos")}
              className="h-10 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition-colors"
            >
              Vào Bán Hàng (POS)
            </button>
          ) : null}

          <button
            onClick={() => {
              loadShifts();
              loadSummary();
            }}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-surface hover:bg-canvas-subtle border border-border text-xs font-medium text-content-primary transition-colors disabled:opacity-50"
          >
            <ArrowPathIcon className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Làm mới
          </button>
        </div>
      </div>

      {/* ===== KPI CARDS TỔNG HỢP ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Tổng số ca */}
        <div className="bg-surface border border-border rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-content-muted">
              Tổng ca kết toán
            </p>
            <h3 className="text-xl sm:text-2xl font-bold text-content-heading mt-1 tabular-nums">
              {(summary?.totalShifts || 0).toLocaleString("vi-VN")} ca
            </h3>
            <p className="text-xs text-content-secondary mt-1">
              {summary?.terminalBreakdown ? (
                <>
                  POS 1: <span className="font-semibold text-content-heading">{summary.terminalBreakdown["POS_1"] || summary.terminalBreakdown["MAIN_COUNTER"] || 0}</span> • POS 2: <span className="font-semibold text-brand-600 dark:text-accent-400">{summary.terminalBreakdown["POS_2"] || 0}</span>
                </>
              ) : "Toàn bộ quầy"}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-canvas-subtle border border-border text-brand-700 dark:text-accent-300 flex items-center justify-center shrink-0">
            <ClockIcon className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Tiền bán mặt (Cash Sales) */}
        <div className="bg-surface border border-border rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-content-muted">
              Tiền bán mặt (Cash)
            </p>
            <h3 className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
              {formatMoney(summary?.totalCashSales || 0)}
            </h3>
            <p className="text-xs text-content-secondary mt-1">
              Thu tiền mặt tại quầy
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <BanknotesIcon className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3: Tiền thực nộp két */}
        <div className="bg-surface border border-border rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-content-muted">
              Tổng tiền kiểm đếm
            </p>
            <h3 className="text-xl sm:text-2xl font-bold text-content-heading mt-1 tabular-nums">
              {formatMoney(summary?.totalCountedCash || 0)}
            </h3>
            <p className="text-xs text-content-secondary mt-1">
              Đầu ca: {formatMoney(summary?.totalOpeningCash || 0)}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-canvas-subtle border border-border text-content-secondary flex items-center justify-center shrink-0">
            <ScaleIcon className="w-5 h-5" />
          </div>
        </div>

        {/* Card 4: Tổng chênh lệch kiểm quỹ */}
        <div className="bg-surface border border-border rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-content-muted">
              Chênh lệch kiểm quỹ
            </p>
            <h3 className={`text-xl sm:text-2xl font-bold mt-1 tabular-nums ${
              Number(summary?.totalDifference || 0) < 0
                ? "text-rose-600 dark:text-rose-400"
                : Number(summary?.totalDifference || 0) > 0
                ? "text-amber-600 dark:text-amber-400"
                : "text-emerald-600 dark:text-emerald-400"
            }`}>
              {formatMoney(summary?.totalDifference || 0)}
            </h3>
            <p className="text-xs text-content-secondary mt-1">
              {Number(summary?.totalDifference || 0) === 0 ? "Khớp 100% két tiền" : "Có chênh lệch tiền mặt"}
            </p>
          </div>
          <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
            Number(summary?.totalDifference || 0) < 0
              ? "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/40 text-rose-600 dark:text-rose-400"
              : "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400"
          }`}>
            <ExclamationTriangleIcon className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* ===== BỘ LỌC THÔNG MINH (QUẦY POS & THỜI GIAN) ===== */}
      <div className="bg-surface border border-border rounded-xl p-4 sm:p-5 space-y-4">
        {/* Hàng 1: Tabs chọn Quầy POS (POS 1, POS 2, Tất cả) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
          <div className="flex items-center gap-2 flex-wrap">
            <BuildingStorefrontIcon className="w-4 h-4 text-content-muted" />
            <span className="text-xs font-bold text-content-secondary">Quầy POS:</span>
            <div className="inline-flex flex-wrap rounded-xl border border-border p-1 bg-surface-elevated gap-1">
              {TERMINALS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedTerminal(t.id);
                    setFilters((prev) => ({ ...prev, page: 0 }));
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    selectedTerminal === t.id
                      ? "bg-brand-500 text-white shadow-xs"
                      : "text-content-secondary hover:text-content-primary"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleReset}
              className="text-xs font-semibold text-content-muted hover:text-rose-500 transition-colors"
            >
              Xóa bộ lọc
            </button>
          </div>
        </div>

        {/* Hàng 2: Bộ lọc ngày & Từ khóa */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <CalendarDaysIcon className="w-4 h-4 text-content-muted" />
            <span className="text-xs font-bold text-content-secondary">Mốc ngày:</span>
            <div className="inline-flex flex-wrap rounded-xl border border-border p-1 bg-surface-elevated gap-1">
              {[
                { id: "all", label: "Toàn bộ" },
                { id: "today", label: "Hôm nay" },
                { id: "yesterday", label: "Hôm qua" },
                { id: "week", label: "7 ngày qua" },
                { id: "month", label: "Tháng này" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleDatePreset(item.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    datePreset === item.id
                      ? "bg-brand-500 text-white shadow-xs"
                      : "text-content-secondary hover:text-content-primary"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full sm:w-72">
            <MagnifyingGlassIcon className="w-4 h-4 text-content-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm mã ca, tên thu ngân..."
              value={filters.keyword}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, keyword: e.target.value, page: 0 }))
              }
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-surface-elevated border border-border text-content-primary placeholder-content-muted focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>
      </div>

      {/* ===== BẢNG LỊCH SỬ KẾT TOÁN CA ===== */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-border flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-content-heading">
              Danh Sách Ca Đã Kết Toán
            </span>
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-accent-300 border border-brand-200 dark:border-brand-700/40">
              {totalElements.toLocaleString("vi-VN")} phiên kết toán
            </span>
          </div>

          <div className="text-xs text-content-secondary">
            Trang {filters.page + 1} / {totalPages}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-canvas-subtle/80 text-content-secondary font-semibold border-b border-border">
                <th className="py-3 px-4">Mã ca & Quầy</th>
                <th className="py-3 px-4">Thời gian</th>
                <th className="py-3 px-4">Thu ngân (Mở / Đóng)</th>
                <th className="py-3 px-4 text-right">Đầu ca</th>
                <th className="py-3 px-4 text-right">Bán mặt</th>
                <th className="py-3 px-4 text-right">Kiểm đếm</th>
                <th className="py-3 px-4 text-center">Chênh lệch</th>
                <th className="py-3 px-4 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-content-muted">
                    <ArrowPathIcon className="w-6 h-6 mx-auto animate-spin mb-2" />
                    Đang tải lịch sử ca làm việc...
                  </td>
                </tr>
              ) : shifts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-content-muted">
                    <ScaleIcon className="w-8 h-8 mx-auto text-content-muted/40 mb-2" />
                    Không tìm thấy phiên kết toán ca nào phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                shifts.map((s) => (
                  <tr
                    key={s.id || s.shiftCode}
                    className="hover:bg-surface-elevated/40 transition-colors"
                  >
                    {/* Cột 1: Mã ca & Quầy */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-mono font-bold text-content-primary">
                        {s.shiftCode}
                      </div>
                      <div className="mt-1">
                        {renderTerminalBadge(s.terminalId)}
                      </div>
                    </td>

                    {/* Cột 2: Thời gian & Thời lượng */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="text-content-primary font-medium">
                        {formatDateTime(s.startTime)}
                      </div>
                      <div className="text-xs text-content-muted flex items-center gap-1 mt-0.5">
                        <span>Đến: {formatDateTime(s.endTime)}</span>
                        <span>•</span>
                        <span className="font-semibold text-brand-600 dark:text-accent-400">
                          {formatDuration(s.startTime, s.endTime)}
                        </span>
                      </div>
                    </td>

                    {/* Cột 3: Thu ngân */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 font-medium text-content-primary">
                        <UserIcon className="w-3.5 h-3.5 text-content-muted" />
                        <span>{s.openedByName || "Thu ngân"}</span>
                      </div>
                      {s.closedByName && s.closedByName !== s.openedByName ? (
                        <div className="text-xs text-content-muted mt-0.5">
                          Đóng: <span className="font-semibold text-content-secondary">{s.closedByName}</span>
                        </div>
                      ) : null}
                    </td>

                    {/* Cột 4: Tiền đầu ca */}
                    <td className="py-3.5 px-4 text-right font-medium text-content-primary whitespace-nowrap">
                      {formatMoney(s.openingCash || 0)}
                    </td>

                    {/* Cột 5: Bán mặt */}
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-500 whitespace-nowrap">
                      +{formatMoney(s.cashSales || 0)}
                    </td>

                    {/* Cột 6: Tiền kiểm đếm */}
                    <td className="py-3.5 px-4 text-right font-bold text-content-primary whitespace-nowrap">
                      {formatMoney(s.countedCash || 0)}
                    </td>

                    {/* Cột 7: Chênh lệch */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {renderDifferenceBadge(s.difference)}
                    </td>

                    {/* Cột 8: Thao tác */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setDetailModal({ open: true, shift: s })}
                          className="p-1.5 rounded-lg bg-surface-elevated hover:bg-brand-500/10 hover:text-brand-500 text-content-secondary border border-border transition-all cursor-pointer"
                          title="Xem chi tiết kiểm kê tiền"
                        >
                          <EyeIcon className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleViewReceipt(s.shiftCode)}
                          className="p-1.5 rounded-lg bg-surface-elevated hover:bg-emerald-500/10 hover:text-emerald-500 text-content-secondary border border-border transition-all cursor-pointer"
                          title="In phiếu nhiệt K80"
                        >
                          <PrinterIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Phân trang */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-content-muted">
              Hiển thị {shifts.length} trên tổng số {totalElements} phiên kết toán
            </span>

            <div className="flex items-center gap-1">
              <button
                disabled={filters.page === 0}
                onClick={() =>
                  setFilters((prev) => ({ ...prev, page: Math.max(0, prev.page - 1) }))
                }
                className="px-3 py-1.5 rounded-lg text-xs font-bold border border-border bg-surface-elevated disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface-elevated/80 transition-all text-content-primary"
              >
                Trước
              </button>

              <span className="px-3 py-1 text-xs font-bold text-content-primary">
                {filters.page + 1} / {totalPages}
              </span>

              <button
                disabled={filters.page >= totalPages - 1}
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    page: Math.min(totalPages - 1, prev.page + 1),
                  }))
                }
                className="px-3 py-1.5 rounded-lg text-xs font-bold border border-border bg-surface-elevated disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface-elevated/80 transition-all text-content-primary"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ===== MODAL 1: CHI TIẾT BẢNG KÊ MỆNH GIÁ TIỀN & ĐỐI SOÁT ===== */}
      {detailModal.open && detailModal.shift && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-surface border border-border rounded-2xl w-full max-w-xl shadow-pos-modal flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 border-b border-border flex items-center justify-between bg-canvas-subtle/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-canvas-subtle text-brand-700 dark:text-accent-300 flex items-center justify-center border border-border">
                  <BanknotesIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-content-primary">
                    Chi Tiết Phiên Kết Toán Ca
                  </h3>
                  <p className="text-xs text-content-muted font-mono">
                    {detailModal.shift.shiftCode} • {detailModal.shift.terminalId}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setDetailModal({ open: false, shift: null })}
                className="p-1 rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-elevated transition-colors"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
              {/* Thông tin chung */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-surface-elevated/40 p-3.5 rounded-xl border border-border">
                <div>
                  <span className="text-content-muted">Quầy thu ngân:</span>{" "}
                  <div className="mt-0.5">{renderTerminalBadge(detailModal.shift.terminalId)}</div>
                </div>
                <div>
                  <span className="text-content-muted">Chênh lệch két:</span>{" "}
                  <div className="mt-0.5">{renderDifferenceBadge(detailModal.shift.difference)}</div>
                </div>
                <div>
                  <span className="text-content-muted">Bắt đầu ca:</span>{" "}
                  <span className="font-bold text-content-primary">
                    {formatDateTime(detailModal.shift.startTime)}
                  </span>
                </div>
                <div>
                  <span className="text-content-muted">Kết thúc ca:</span>{" "}
                  <span className="font-bold text-content-primary">
                    {formatDateTime(detailModal.shift.endTime)}
                  </span>
                </div>
                <div>
                  <span className="text-content-muted">Thu ngân mở:</span>{" "}
                  <span className="font-bold text-content-primary">
                    {detailModal.shift.openedByName || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-content-muted">Thu ngân chốt:</span>{" "}
                  <span className="font-bold text-content-primary">
                    {detailModal.shift.closedByName || "N/A"}
                  </span>
                </div>
              </div>

              {/* Bảng cân đối tiền mặt */}
              <div className="space-y-2 text-xs">
                <h4 className="font-bold text-content-primary">Cân Đối Quỹ Tiền Mặt</h4>
                <div className="divide-y divide-border border border-border rounded-xl bg-surface p-3 space-y-1.5">
                  <div className="flex justify-between py-1">
                    <span className="text-content-muted">(1) Tiền mặt đầu ca:</span>
                    <span className="font-bold text-content-primary">{formatMoney(detailModal.shift.openingCash || 0)}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-content-muted">(2) Tiền bán mặt thu được:</span>
                    <span className="font-bold text-emerald-500">+{formatMoney(detailModal.shift.cashSales || 0)}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-content-muted">(3) Tiền hoàn trả khách (Refund):</span>
                    <span className="font-bold text-rose-500">-{formatMoney(detailModal.shift.cashRefunds || 0)}</span>
                  </div>
                  <div className="flex justify-between py-1 bg-surface-elevated/40 px-2 rounded-lg">
                    <span className="font-bold text-content-primary">Dự kiến trong két (1 + 2 - 3):</span>
                    <span className="font-extrabold text-content-primary">{formatMoney(detailModal.shift.expectedCash || 0)}</span>
                  </div>
                  <div className="flex justify-between py-1 bg-surface-elevated/40 px-2 rounded-lg">
                    <span className="font-bold text-content-primary">Thực tế kiểm đếm:</span>
                    <span className="font-extrabold text-blue-500">{formatMoney(detailModal.shift.countedCash || 0)}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-content-muted">Tiền nộp két (Đếm - Đầu ca):</span>
                    <span className="font-bold text-content-primary">{formatMoney(detailModal.shift.depositedCash || 0)}</span>
                  </div>
                </div>
              </div>

              {/* Bảng kê mệnh giá tiền kiểm */}
              <div className="space-y-2 text-xs">
                <h4 className="font-bold text-content-primary">Bảng Kê Chi Tiết Tờ Tiền Kiểm Đếm</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { label: "500,000 đ", count: detailModal.shift.note500k },
                    { label: "200,000 đ", count: detailModal.shift.note200k },
                    { label: "100,000 đ", count: detailModal.shift.note100k },
                    { label: "50,000 đ", count: detailModal.shift.note50k },
                    { label: "20,000 đ", count: detailModal.shift.note20k },
                    { label: "10,000 đ", count: detailModal.shift.note10k },
                    { label: "5,000 đ", count: detailModal.shift.note5k },
                    { label: "2,000 đ", count: detailModal.shift.note2k },
                    { label: "1,000 đ", count: detailModal.shift.note1k },
                  ].map((d) => (
                    <div
                      key={d.label}
                      className="p-2.5 rounded-xl border border-border bg-surface-elevated/40 flex flex-col justify-between"
                    >
                      <span className="text-xs text-content-muted">{d.label}</span>
                      <span className="text-sm font-bold text-content-primary mt-1">
                        {d.count || 0} <span className="text-xs font-normal text-content-muted">tờ</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-border flex flex-wrap items-center justify-between gap-2 bg-surface-elevated/30">
              <button
                onClick={() => {
                  setDetailModal({ open: false, shift: null });
                  handleViewReceipt(detailModal.shift.shiftCode);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-surface-elevated hover:bg-surface-elevated/80 border border-border text-content-primary transition"
              >
                <PrinterIcon className="w-4 h-4" />
                In Phiếu Nhiệt K80
              </button>

              <button
                onClick={() => setDetailModal({ open: false, shift: null })}
                className="h-9 px-4 rounded-xl text-xs font-semibold bg-brand-600 text-white hover:bg-brand-700 transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== MODAL 2: IN NHIỆT K80 ===== */}
      {printModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-surface border border-border rounded-2xl w-full max-w-sm shadow-pos-modal flex flex-col max-h-[90vh] overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-bold text-sm text-content-primary">
                Xem Trước Phiếu Bàn Giao Ca (K80)
              </h3>
              <button
                onClick={() => setPrintModal({ open: false, htmlContent: "", shiftCode: "" })}
                className="p-1 rounded-lg text-content-muted hover:text-content-primary"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto bg-slate-100 dark:bg-slate-900 flex justify-center">
              <div
                className="bg-white text-black p-4 shadow-sm w-full font-mono text-xs rounded-lg"
                dangerouslySetInnerHTML={{ __html: printModal.htmlContent }}
              />
            </div>

            <div className="p-4 border-t border-border flex justify-between gap-2">
              <button
                onClick={() => setPrintModal({ open: false, htmlContent: "", shiftCode: "" })}
                className="px-3 py-2 rounded-xl text-xs font-bold border border-border text-content-secondary hover:bg-surface-elevated transition"
              >
                Đóng
              </button>
              <button
                onClick={handlePrint}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-500 text-white hover:bg-brand-600 transition flex items-center gap-1.5 shadow-xs"
              >
                <PrinterIcon className="w-4 h-4" />
                In Ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  ShieldCheckIcon,
  ClockIcon,
  ArrowPathIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  UserIcon,
  CalendarDaysIcon,
  XMarkIcon,
  ClipboardDocumentCheckIcon,
  TagIcon,
  DocumentArrowDownIcon,
  SparklesIcon,
} from "@heroicons/react/24/solid";
import auditLogAPI from "@/features/auditLog/auditLogAPI";
import { formatDateTime, getLocalDateStr } from "@/utils/format";

const MODULES = [
  { value: "ALL", label: "Tất cả phân hệ" },
  { value: "ORDER", label: "Đơn hàng & POS" },
  { value: "PAYMENT", label: "Thanh toán & Hóa đơn" },
  { value: "INVENTORY", label: "Kho & Hàng hóa" },
  { value: "SHIFT", label: "Ca làm việc" },
  { value: "VOUCHER", label: "Khuyến mãi & Điểm" },
  { value: "LOYALTY", label: "Khách hàng & Tích điểm" },
  { value: "USER", label: "Nhân sự & Tài khoản" },
];

const SEVERITIES = [
  { value: "ALL", label: "Tất cả mức độ" },
  { value: "CRITICAL", label: "Nguy hiểm / Nhạy cảm (Đỏ)" },
  { value: "WARNING", label: "Chú ý / Thay đổi (Vàng)" },
  { value: "INFO", label: "Thông thường (Xanh lá)" },
];

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [datePreset, setDatePreset] = useState("all");

  const [filters, setFilters] = useState({
    keyword: "",
    module: "ALL",
    severity: "ALL",
    actor: "",
    fromDate: "",
    toDate: "",
    page: 0,
    size: 15,
  });

  const [detailModal, setDetailModal] = useState({
    open: false,
    item: null,
    copied: false,
  });

  // Tải thống kê nhanh
  const loadStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      const res = await auditLogAPI.getAuditStats();
      if (res && res.result) {
        setStats(res.result);
      }
    } catch (err) {
      console.error("Lỗi tải thống kê nhật ký:", err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Tải danh sách nhật ký
  const loadLogs = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: filters.page,
        size: filters.size,
      };
      if (filters.keyword.trim()) params.keyword = filters.keyword.trim();
      if (filters.module && filters.module !== "ALL") params.module = filters.module;
      if (filters.severity && filters.severity !== "ALL") params.severity = filters.severity;
      if (filters.actor.trim()) params.actor = filters.actor.trim();
      if (filters.fromDate) params.fromDate = filters.fromDate;
      if (filters.toDate) params.toDate = filters.toDate;

      const res = await auditLogAPI.getAuditLogs(params);
      if (res && res.result) {
        setLogs(res.result.content || []);
        setTotalPages(res.result.totalPages || 1);
        setTotalElements(res.result.totalElements || 0);
      }
    } catch (err) {
      console.error("Lỗi tải nhật ký hoạt động:", err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  // Bộ lọc nhanh ngày (sử dụng hàm local timezone an toàn)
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
    setDatePreset("all");
    setFilters({
      keyword: "",
      module: "ALL",
      severity: "ALL",
      actor: "",
      fromDate: "",
      toDate: "",
      page: 0,
      size: 15,
    });
  };

  const handleCopyJson = () => {
    if (!detailModal.item?.payloadJson) return;
    try {
      const formatted = JSON.stringify(
        JSON.parse(detailModal.item.payloadJson),
        null,
        2
      );
      navigator.clipboard.writeText(formatted);
      setDetailModal((prev) => ({ ...prev, copied: true }));
      setTimeout(() => {
        setDetailModal((prev) => ({ ...prev, copied: false }));
      }, 2000);
    } catch {
      navigator.clipboard.writeText(detailModal.item.payloadJson);
    }
  };

  // Helper hiển thị badge mức độ
  const renderSeverityBadge = (severity) => {
    if (severity === "CRITICAL") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20">
          <ExclamationTriangleIcon className="w-3.5 h-3.5" />
          Nhạy cảm / Đỏ
        </span>
      );
    }
    if (severity === "WARNING") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/20">
          <ClockIcon className="w-3.5 h-3.5" />
          Thay đổi / Vàng
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
        <CheckCircleIcon className="w-3.5 h-3.5" />
        Bình thường
      </span>
    );
  };

  // Helper hiển thị badge phân hệ
  const renderModuleBadge = (mod) => {
    const map = {
      ORDER: "bg-blue-500/10 text-blue-500 border-blue-500/20",
      PAYMENT: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
      INVENTORY: "bg-purple-500/10 text-purple-500 border-purple-500/20",
      SHIFT: "bg-amber-500/10 text-amber-500 border-amber-500/20",
      VOUCHER: "bg-pink-500/10 text-pink-500 border-pink-500/20",
      LOYALTY: "bg-teal-500/10 text-teal-600 border-teal-500/25",
      USER: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
    };
    const cls = map[mod] || "bg-slate-500/10 text-slate-400 border-slate-500/20";
    return (
      <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider border ${cls}`}>
        {mod || "SYSTEM"}
      </span>
    );
  };

  return (
    <div className="mt-4 mb-8 flex flex-col gap-6">
      {/* ===== TIÊU ĐỀ TRANG ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface border border-border p-5 sm:p-6 rounded-xl">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-canvas-subtle text-brand-700 dark:text-accent-300 flex items-center justify-center shrink-0 border border-border">
            <ShieldCheckIcon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-bold text-content-heading tracking-tight flex flex-wrap items-center gap-2">
              Nhật Ký Hoạt Động Hệ Thống
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800/40">
                Chỉ Admin
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-content-muted mt-0.5">
              Giám sát toàn diện mọi thao tác nhạy cảm, giao dịch thu ngân, phân quyền và biến động kho.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            loadLogs();
            loadStats();
          }}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-surface hover:bg-canvas-subtle border border-border text-xs font-medium text-content-primary transition-colors disabled:opacity-50 self-start sm:self-auto shrink-0"
        >
          <ArrowPathIcon className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Làm mới
        </button>
      </div>

      {/* ===== KPI CARDS (THỐNG KÊ NHANH TRONG NGÀY) ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Tổng thao tác */}
        <div className="bg-surface border border-border rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-content-muted">
              Tổng thao tác hôm nay
            </p>
            <h3 className="text-2xl font-bold text-content-heading mt-1 tabular-nums">
              {statsLoading ? "..." : (stats?.totalToday || 0).toLocaleString("vi-VN")}
            </h3>
            <p className="text-xs text-content-secondary mt-1">
              Ghi nhận từ mọi phân hệ
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-canvas-subtle border border-border text-brand-700 dark:text-accent-300 flex items-center justify-center shrink-0">
            <ClockIcon className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Thao tác nhạy cảm */}
        <div className="bg-surface border border-rose-200 dark:border-rose-800/50 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-1">
              Thao tác nhạy cảm
            </p>
            <h3 className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1 tabular-nums">
              {statsLoading ? "..." : (stats?.sensitiveToday || 0).toLocaleString("vi-VN")}
            </h3>
            <p className="text-xs text-content-secondary mt-1">
              Hủy đơn, thất bại, in lại
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <ExclamationTriangleIcon className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3: Nhân sự thao tác */}
        <div className="bg-surface border border-border rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-content-muted">
              Nhân sự hoạt động
            </p>
            <h3 className="text-2xl font-bold text-content-heading mt-1 tabular-nums">
              {statsLoading ? "..." : (stats?.distinctActorsToday || 0)}
            </h3>
            <p className="text-xs text-content-secondary mt-1">
              Tài khoản phát sinh giao dịch
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <UserIcon className="w-5 h-5" />
          </div>
        </div>

        {/* Card 4: Top nhân viên hoạt động */}
        <div className="bg-surface border border-border rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-content-muted">
              Tích cực nhất hôm nay
            </p>
            <h3 className="text-lg font-bold text-content-heading mt-1 truncate max-w-[150px]">
              {statsLoading ? "..." : stats?.topActors?.[0]?.actor || "Chưa có"}
            </h3>
            <p className="text-xs text-content-secondary mt-1">
              {stats?.topActors?.[0]?.count ? `${stats.topActors[0].count} thao tác` : "Hôm nay"}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-canvas-subtle border border-border text-content-secondary flex items-center justify-center shrink-0">
            <SparklesIcon className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* ===== BỘ LỌC THÔNG MINH (FILTER BAR) ===== */}
      <div className="bg-surface border border-border rounded-xl p-4 sm:p-5 space-y-4">
        {/* Hàng 1: Preset ngày */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
          <div className="flex items-center gap-2 flex-wrap">
            <CalendarDaysIcon className="w-4 h-4 text-content-muted" />
            <span className="text-xs font-bold text-content-secondary">Thời gian:</span>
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
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${datePreset === item.id
                    ? "bg-brand-500 text-white shadow-xs"
                    : "text-content-secondary hover:text-content-primary"
                    }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleReset}
            className="text-xs font-semibold text-content-muted hover:text-rose-500 transition-colors"
          >
            Xóa bộ lọc
          </button>
        </div>

        {/* Hàng 2: Form lọc chi tiết */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {/* Tìm từ khóa */}
          <div className="relative">
            <MagnifyingGlassIcon className="w-4 h-4 text-content-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm mã đơn, ID, nội dung..."
              value={filters.keyword}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, keyword: e.target.value, page: 0 }))
              }
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-surface-elevated border border-border text-content-primary placeholder-content-muted focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Lọc theo Phân hệ */}
          <select
            value={filters.module}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, module: e.target.value, page: 0 }))
            }
            className="w-full px-3 py-2 text-xs rounded-xl bg-surface-elevated border border-border text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {MODULES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          {/* Lọc theo Mức độ */}
          <select
            value={filters.severity}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, severity: e.target.value, page: 0 }))
            }
            className="w-full px-3 py-2 text-xs rounded-xl bg-surface-elevated border border-border text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {SEVERITIES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          {/* Lọc theo Nhân sự / Thu ngân */}
          <input
            type="text"
            placeholder="Lọc theo nhân viên (actor)..."
            value={filters.actor}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, actor: e.target.value, page: 0 }))
            }
            className="w-full px-3 py-2 text-xs rounded-xl bg-surface-elevated border border-border text-content-primary placeholder-content-muted focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
          </input>
        </div>
      </div>

      {/* ===== BẢNG DANH SÁCH NHẬT KÝ ===== */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-border flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-content-heading">
              Danh Sách Nhật Ký Hoạt Động
            </span>
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-accent-300 border border-brand-200 dark:border-brand-700/40">
              {totalElements.toLocaleString("vi-VN")} bản ghi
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
                <th className="py-3 px-4">Thời gian</th>
                <th className="py-3 px-4">Người thực hiện</th>
                <th className="py-3 px-4">Phân hệ</th>
                <th className="py-3 px-4">Mô tả hành vi</th>
                <th className="py-3 px-4">Mức độ</th>
                <th className="py-3 px-4 text-center">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-content-muted">
                    <ArrowPathIcon className="w-6 h-6 mx-auto animate-spin mb-2" />
                    Đang tải nhật ký kiểm toán...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-content-muted">
                    <ShieldCheckIcon className="w-8 h-8 mx-auto text-content-muted/40 mb-2" />
                    Không tìm thấy hoạt động nào phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                logs.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-surface-elevated/40 transition-colors"
                  >
                    {/* Cột 1: Thời gian */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-bold text-content-primary">
                        {formatDateTime(item.occurredAt)}
                      </div>
                      <div className="text-xs text-content-muted">
                        ID: {item.id ? item.id.substring(0, 8) : "--"}
                      </div>
                    </td>

                    {/* Cột 2: Người thực hiện */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-surface-elevated border border-border flex items-center justify-center text-content-primary font-bold text-xs uppercase">
                          {item.actor ? item.actor.charAt(0) : "S"}
                        </div>
                        <span className="font-bold text-content-primary">
                          {item.actor || "Hệ thống"}
                        </span>
                      </div>
                    </td>

                    {/* Cột 3: Phân hệ */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {renderModuleBadge(item.aggregateType)}
                    </td>

                    {/* Cột 4: Mô tả hành vi */}
                    <td className="py-3.5 px-4 max-w-[320px]">
                      <div className="font-bold text-content-primary truncate">
                        {item.summary}
                      </div>
                      <div className="text-xs text-content-muted truncate flex items-center gap-1.5 mt-0.5">
                        <span className="font-mono text-content-secondary">
                          {item.aggregateId}
                        </span>
                        <span>•</span>
                        <span>{item.eventType}</span>
                      </div>
                    </td>

                    {/* Cột 5: Mức độ */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {renderSeverityBadge(item.severity)}
                    </td>

                    {/* Cột 6: Thao tác */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <button
                        onClick={() =>
                          setDetailModal({ open: true, item, copied: false })
                        }
                        className="p-1.5 rounded-lg bg-surface-elevated hover:bg-brand-500/10 hover:text-brand-500 text-content-secondary border border-border transition-all"
                        title="Xem payload JSON chi tiết"
                      >
                        <EyeIcon className="w-4 h-4" />
                      </button>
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
              Hiển thị {logs.length} trên tổng số {totalElements} thao tác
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

      {/* ===== POPUP MODAL XEM CHI TIẾT (PAYLOAD JSON) ===== */}
      {detailModal.open && detailModal.item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-surface border border-border rounded-2xl w-full max-w-2xl shadow-pos-modal flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 border-b border-border flex items-center justify-between bg-canvas-subtle/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-canvas-subtle text-brand-700 dark:text-accent-300 flex items-center justify-center border border-border">
                  <ShieldCheckIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-content-primary">
                    Chi Tiết Bản Ghi Nhật Ký
                  </h3>
                  <p className="text-xs text-content-muted">
                    Event ID: {detailModal.item.eventId}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setDetailModal({ open: false, item: null, copied: false })}
                className="p-1 rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-elevated transition-colors"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
              {/* Thông tin tóm tắt */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-surface-elevated/40 p-3.5 rounded-xl border border-border">
                <div>
                  <span className="text-content-muted">Người thực hiện:</span>{" "}
                  <span className="font-bold text-content-primary">
                    {detailModal.item.actor || "Hệ thống"}
                  </span>
                </div>
                <div>
                  <span className="text-content-muted">Mức độ:</span>{" "}
                  {renderSeverityBadge(detailModal.item.severity)}
                </div>
                <div>
                  <span className="text-content-muted">Phân hệ:</span>{" "}
                  {renderModuleBadge(detailModal.item.aggregateType)}
                </div>
                <div>
                  <span className="text-content-muted">Thời gian:</span>{" "}
                  <span className="font-bold text-content-primary">
                    {formatDateTime(detailModal.item.occurredAt)}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-content-muted">Hành động:</span>{" "}
                  <span className="font-bold text-content-primary break-words">
                    {detailModal.item.summary}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-content-muted">Mã đối tượng (Target ID):</span>{" "}
                  <span className="font-mono text-xs text-brand-500 break-all">
                    {detailModal.item.aggregateId}
                  </span>
                </div>
              </div>

              {/* Dữ liệu chi tiết Payload JSON */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-content-primary">
                    Dữ Liệu Payload Chi Tiết (JSON):
                  </span>
                  <button
                    onClick={handleCopyJson}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-accent-400 hover:underline transition-colors"
                  >
                    <ClipboardDocumentCheckIcon className="w-3.5 h-3.5" />
                    {detailModal.copied ? "Đã sao chép!" : "Sao chép JSON"}
                  </button>
                </div>

                <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto max-h-[300px] border border-slate-800">
                  {(() => {
                    try {
                      return JSON.stringify(
                        JSON.parse(detailModal.item.payloadJson),
                        null,
                        2
                      );
                    } catch {
                      return detailModal.item.payloadJson || "{}";
                    }
                  })()}
                </pre>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-border flex justify-end bg-surface-elevated/30">
              <button
                onClick={() => setDetailModal({ open: false, item: null, copied: false })}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-500 text-white hover:bg-brand-600 transition-all shadow-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

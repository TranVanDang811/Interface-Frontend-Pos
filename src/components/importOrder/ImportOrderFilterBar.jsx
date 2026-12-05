import { Button } from "@material-tailwind/react";
import { ArrowPathIcon, CalendarDaysIcon } from "@heroicons/react/24/solid";
import { getLocalDateStr } from "@/utils/format";

export const getDatePresetRange = (preset) => {
  const today = new Date();
  const end = getLocalDateStr(today);
  if (preset === "today") {
    return { from: end, to: end };
  }
  if (preset === "7days") {
    const start = new Date(today);
    start.setDate(start.getDate() - 6);
    return { from: getLocalDateStr(start), to: end };
  }
  if (preset === "month") {
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    return { from: getLocalDateStr(start), to: end };
  }
  return { from: "", to: "" };
};

export default function ImportOrderFilterBar({
  fromDate,
  toDate,
  onFromDateChange,
  onToDateChange,
  onSelectPreset,
  supplierName,
  onSupplierChange,
  suppliers,
  status,
  onStatusChange,
  statusOptions,
  allStatusLabel = "Tất cả trạng thái",
  onApply,
  onReset,
  applyColorClass = "bg-brand-600 hover:bg-brand-700",
}) {
  return (
    <div className="p-4 sm:p-5 border-b border-border bg-canvas-subtle/70 flex flex-col gap-3">
      {/* Chọn nhanh khoảng ngày */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 font-bold text-content-secondary mr-1">
          <CalendarDaysIcon className="w-4 h-4 text-brand-500" />
          Chọn nhanh ngày:
        </span>
        {[
          { key: "today", label: "Hôm nay" },
          { key: "7days", label: "7 ngày qua" },
          { key: "month", label: "Tháng này" },
        ].map((preset) => (
          <button
            key={preset.key}
            type="button"
            onClick={() => onSelectPreset?.(preset.key)}
            className="px-2.5 py-1 rounded-lg border border-border bg-surface text-content-secondary hover:text-brand-600 hover:border-brand-300 dark:hover:text-accent-400 font-semibold transition"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Bộ lọc chi tiết */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col w-full sm:w-auto sm:min-w-[140px]">
          <label className="text-xs font-bold text-content-secondary mb-1">
            Từ ngày <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => onFromDateChange(e.target.value)}
            className="h-10 px-3 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
          />
        </div>

        <div className="flex flex-col w-full sm:w-auto sm:min-w-[140px]">
          <label className="text-xs font-bold text-content-secondary mb-1">
            Đến ngày
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => onToDateChange(e.target.value)}
            className="h-10 px-3 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
          />
        </div>

        <div className="flex flex-col w-full sm:w-auto sm:min-w-[170px] sm:flex-1">
          <label className="text-xs font-bold text-content-secondary mb-1">
            Nhà cung cấp
          </label>
          <select
            value={supplierName}
            onChange={(e) => onSupplierChange(e.target.value)}
            className="h-10 px-3 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
          >
            <option value="">Tất cả nhà cung cấp</option>
            {suppliers?.map((s) => (
              <option key={s.id || s.name} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col w-full sm:w-auto sm:min-w-[170px]">
          <label className="text-xs font-bold text-content-secondary mb-1">
            Trạng thái
          </label>
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="h-10 px-3 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
          >
            <option value="">{allStatusLabel}</option>
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <Button
          size="sm"
          className={`h-10 px-4 flex items-center gap-1.5 font-bold text-xs text-white rounded-xl shadow-sm ${applyColorClass}`}
          onClick={onApply}
        >
          <span>Áp dụng lọc</span>
        </Button>

        <Button
          size="sm"
          variant="outlined"
          className="h-10 px-3.5 flex items-center gap-1 text-xs font-semibold border-border rounded-xl text-content-secondary hover:text-content-primary"
          onClick={onReset}
        >
          <ArrowPathIcon className="h-3.5 w-3.5" />
          <span>Làm mới</span>
        </Button>
      </div>
    </div>
  );
}

import React from "react";

const STATUS_CONFIGS = {
  // Product & General Status
  ACTIVE: { label: "Đang hoạt động", bg: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800" },
  active: { label: "Đang hoạt động", bg: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800" },
  INACTIVE: { label: "Tạm ngưng", bg: "bg-canvas-subtle text-content-secondary border-border" },
  inactive: { label: "Tạm ngưng", bg: "bg-canvas-subtle text-content-secondary border-border" },
  OUT_OF_STOCK: { label: "Hết hàng", bg: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400 border-red-200 dark:border-red-800" },
  LOW_STOCK: { label: "Sắp hết hàng", bg: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800" },
  DISCONTINUED: { label: "Ngừng KD", bg: "bg-canvas-subtle text-content-secondary border-border" },

  // User Accounts
  LOCKED: { label: "Bị khóa", bg: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400 border-red-200 dark:border-red-800" },
  UNVERIFIED: { label: "Chưa xác thực", bg: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800" },

  // Roles
  ADMIN: { label: "Quản trị viên", bg: "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400 border-purple-200 dark:border-purple-800" },
  ROLE_ADMIN: { label: "Quản trị viên", bg: "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400 border-purple-200 dark:border-purple-800" },
  MANAGE: { label: "Quản lý chi nhánh", bg: "bg-secondary-50 text-secondary-700 dark:bg-secondary-950/40 dark:text-secondary-400 border-secondary-200 dark:border-secondary-800" },
  ROLE_MANAGE: { label: "Quản lý chi nhánh", bg: "bg-secondary-50 text-secondary-700 dark:bg-secondary-950/40 dark:text-secondary-400 border-secondary-200 dark:border-secondary-800" },
  STAFF: { label: "Nhân viên", bg: "bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400 border-teal-200 dark:border-teal-800" },
  ROLE_STAFF: { label: "Nhân viên", bg: "bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400 border-teal-200 dark:border-teal-800" },
  CASHIER: { label: "Thu ngân", bg: "bg-accent-50 text-accent-700 dark:bg-accent-950/40 dark:text-accent-400 border-accent-200 dark:border-accent-800" },
  CUSTOMER: { label: "Khách hàng", bg: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800" },
  ROLE_CUSTOMER: { label: "Khách hàng", bg: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800" },

  // Payments & Transactions
  SUCCESS: { label: "Thành công", bg: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800" },
  PAID: { label: "Đã thanh toán", bg: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800" },
  PENDING: { label: "Chờ xử lý", bg: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800" },
  HOLD: { label: "Đơn tạm", bg: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800" },
  CANCELED: { label: "Đã hủy", bg: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400 border-red-200 dark:border-red-800" },
  CANCELLED: { label: "Đã hủy", bg: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400 border-red-200 dark:border-red-800" },
  REFUNDED: { label: "Đã hoàn tiền", bg: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400 border-red-200 dark:border-red-800" },
  PARTIALLY_REFUNDED: { label: "Hoàn một phần", bg: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800" },
  FAILED: { label: "Thất bại", bg: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400 border-red-200 dark:border-red-800" },
  COMPLETED: { label: "Hoàn tất", bg: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800" },

  // Shifts
  OPEN: { label: "Đang mở ca", bg: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800" },
  CLOSED: { label: "Đã kết ca", bg: "bg-canvas-subtle text-content-secondary border-border" },

  // Import Orders
  DRAFT: { label: "Phiếu nháp", bg: "bg-canvas-subtle text-content-secondary border-border" },
  RECEIVING: { label: "Đang kiểm nhận", bg: "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 border-blue-200 dark:border-blue-800" },
  PARTIALLY_IMPORTED: { label: "Nhập một phần", bg: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800" },
  ORDERED: { label: "Đã đặt hàng", bg: "bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-accent-400 border-brand-200 dark:border-brand-800" },
  SHIPPING: { label: "Đang vận chuyển", bg: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800" },
  IMPORTED: { label: "Đã nhập kho", bg: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800" },
};

export default function StatusBadge({ status, label }) {
  if (!status) return <span className="text-content-muted">—</span>;

  const config = STATUS_CONFIGS[status] || {
    label: label || status,
    bg: "bg-canvas-subtle text-content-secondary border-border",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition-colors ${config.bg}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {label || config.label}
    </span>
  );
}

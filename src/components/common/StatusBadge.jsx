import React from "react";

const STATUS_CONFIGS = {
  // Product & General Status
  ACTIVE: { label: "Đang hoạt động", bg: "bg-status-success-bg text-status-success border-status-success-border" },
  active: { label: "Đang hoạt động", bg: "bg-status-success-bg text-status-success border-status-success-border" },
  INACTIVE: { label: "Tạm ngưng", bg: "bg-canvas-subtle text-content-secondary border-border" },
  inactive: { label: "Tạm ngưng", bg: "bg-canvas-subtle text-content-secondary border-border" },
  OUT_OF_STOCK: { label: "Hết hàng", bg: "bg-status-danger-bg text-status-danger border-status-danger-border" },
  LOW_STOCK: { label: "Sắp hết", bg: "bg-status-warning-bg text-status-warning border-status-warning-border" },
  DISCONTINUED: { label: "Ngừng bán", bg: "bg-canvas-subtle text-content-muted border-border" },

  // User Accounts
  LOCKED: { label: "Bị khóa", bg: "bg-status-danger-bg text-status-danger border-status-danger-border" },
  UNVERIFIED: { label: "Chưa xác thực", bg: "bg-status-warning-bg text-status-warning border-status-warning-border" },

  // Roles (Restrained brand & neutral hierarchy)
  ADMIN: { label: "Quản trị viên", bg: "bg-brand-50 text-brand-700 border-brand-200 dark:text-accent-300" },
  ROLE_ADMIN: { label: "Quản trị viên", bg: "bg-brand-50 text-brand-700 border-brand-200 dark:text-accent-300" },
  MANAGE: { label: "Quản lý", bg: "bg-secondary-50 text-secondary-700 border-secondary-200 dark:text-accent-200" },
  ROLE_MANAGE: { label: "Quản lý", bg: "bg-secondary-50 text-secondary-700 border-secondary-200 dark:text-accent-200" },
  STAFF: { label: "Nhân viên", bg: "bg-canvas-subtle text-content-primary border-border" },
  ROLE_STAFF: { label: "Nhân viên", bg: "bg-canvas-subtle text-content-primary border-border" },
  CASHIER: { label: "Thu ngân", bg: "bg-canvas-subtle text-content-primary border-border" },
  CUSTOMER: { label: "Khách hàng", bg: "bg-canvas-subtle text-content-secondary border-border" },
  ROLE_CUSTOMER: { label: "Khách hàng", bg: "bg-canvas-subtle text-content-secondary border-border" },

  // Payments & Transactions
  SUCCESS: { label: "Thành công", bg: "bg-status-success-bg text-status-success border-status-success-border" },
  PAID: { label: "Đã thanh toán", bg: "bg-status-success-bg text-status-success border-status-success-border" },
  PENDING: { label: "Chờ xử lý", bg: "bg-status-warning-bg text-status-warning border-status-warning-border" },
  HOLD: { label: "Đơn tạm", bg: "bg-status-warning-bg text-status-warning border-status-warning-border" },
  CANCELED: { label: "Đã hủy", bg: "bg-status-danger-bg text-status-danger border-status-danger-border" },
  CANCELLED: { label: "Đã hủy", bg: "bg-status-danger-bg text-status-danger border-status-danger-border" },
  REFUNDED: { label: "Đã hoàn tiền", bg: "bg-status-danger-bg text-status-danger border-status-danger-border" },
  PARTIALLY_REFUNDED: { label: "Hoàn một phần", bg: "bg-status-warning-bg text-status-warning border-status-warning-border" },
  FAILED: { label: "Thất bại", bg: "bg-status-danger-bg text-status-danger border-status-danger-border" },
  COMPLETED: { label: "Hoàn tất", bg: "bg-status-success-bg text-status-success border-status-success-border" },

  // Shifts
  OPEN: { label: "Đang mở ca", bg: "bg-status-success-bg text-status-success border-status-success-border" },
  CLOSED: { label: "Đã kết ca", bg: "bg-canvas-subtle text-content-secondary border-border" },

  // Import Orders
  DRAFT: { label: "Phiếu nháp", bg: "bg-canvas-subtle text-content-secondary border-border" },
  RECEIVING: { label: "Đang nhận hàng", bg: "bg-brand-50 text-brand-700 border-brand-200 dark:text-accent-300" },
  PARTIALLY_IMPORTED: { label: "Nhập một phần", bg: "bg-status-warning-bg text-status-warning border-status-warning-border" },
  ORDERED: { label: "Đã đặt hàng", bg: "bg-brand-50 text-brand-700 border-brand-200 dark:text-accent-300" },
  SHIPPING: { label: "Đang vận chuyển", bg: "bg-status-warning-bg text-status-warning border-status-warning-border" },
  IMPORTED: { label: "Đã nhập kho", bg: "bg-status-success-bg text-status-success border-status-success-border" },
};

export default function StatusBadge({ status, label }) {
  if (!status) return <span className="text-content-muted">—</span>;

  const config = STATUS_CONFIGS[status] || {
    label: label || status,
    bg: "bg-canvas-subtle text-content-secondary border-border",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${config.bg}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {label || config.label}
    </span>
  );
}

import React from "react";
import PropTypes from "prop-types";
import { UserIcon, UserPlusIcon, SparklesIcon, XMarkIcon } from "@heroicons/react/24/solid";

export default function CustomerLoyaltySection({
  customerPhone,
  customerName,
  customer,
  usedPoints,
  pointError,
  maxAvailablePoints,
  subtotalAfterVoucher,
  onPhoneChange,
  onNameChange,
  onPointChange,
  onUseMaxPoints,
  onOpenAddCustomer,
}) {
  return (
    <div className="bg-canvas-subtle/80 rounded-2xl p-4 sm:p-5 border border-border mb-4 shadow-2xs">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 flex items-center justify-center">
            <UserIcon className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-content-primary uppercase tracking-wide">
              Khách Hàng & Điểm Tích Lũy
            </h2>
            <p className="text-[11px] text-content-muted">Nhập SĐT để tích điểm hoặc dùng điểm giảm giá</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenAddCustomer}
          className="px-3 py-1.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/40 dark:hover:bg-brand-900/40 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/60 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
          title="Đăng ký tài khoản khách hàng mới ngay tại quầy"
        >
          <UserPlusIcon className="h-3.5 w-3.5" />
          <span>+ Khách mới</span>
        </button>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
        <div>
          <label className="text-xs font-semibold text-content-secondary mb-1 block">
            Số điện thoại
          </label>
          <input
            type="tel"
            placeholder="Nhập 10 số SĐT để tra cứu..."
            className="w-full h-10 px-3 border border-border rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
            value={customerPhone}
            onChange={onPhoneChange}
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-content-secondary mb-1 block">
            Tên khách hàng
          </label>
          <input
            type="text"
            placeholder="Tên khách hàng (hoặc Khách vãng lai)"
            className="w-full h-10 px-3 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
            value={customerName}
            onChange={onNameChange}
          />
        </div>
      </div>

      {/* Suggested new customer */}
      {!customer && customerPhone.length === 10 && (
        <div className="mb-3 p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between">
          <span>Chưa có tài khoản với SĐT <strong>{customerPhone}</strong></span>
          <button
            type="button"
            onClick={onOpenAddCustomer}
            className="text-brand-600 dark:text-accent-400 font-bold hover:underline ml-2"
          >
            + Đăng ký ngay
          </button>
        </div>
      )}

      {/* Customer profile & Loyalty Points Card */}
      {customer && (
        <div className="bg-surface rounded-xl p-3.5 border border-brand-200 dark:border-brand-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div>
            <div className="text-xs font-bold text-content-primary flex items-center gap-1.5">
              <SparklesIcon className="h-4 w-4 text-amber-500 shrink-0" />
              <span>{customer.fullName || customer.username}</span>
              <span className="bg-brand-100 dark:bg-brand-900/60 text-brand-700 dark:text-brand-300 text-[10px] font-bold px-2 py-0.5 rounded-full ml-1">
                {customer.customerProfile?.membershipLevel || "Thành viên"}
              </span>
            </div>
            <div className="text-xs text-content-muted mt-1">
              Điểm khả dụng:{" "}
              <strong className="text-amber-600 dark:text-amber-400 font-extrabold text-sm">
                {maxAvailablePoints.toLocaleString()} điểm
              </strong>{" "}
              <span className="text-[11px]">(1 điểm = 1đ)</span>
            </div>
          </div>

          {/* Use Points Controls */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <input
                type="number"
                min="0"
                max={maxAvailablePoints}
                value={usedPoints || ""}
                onChange={(e) => onPointChange(e.target.value)}
                placeholder="Số điểm dùng"
                className="w-28 h-9 px-2.5 border border-border rounded-lg text-xs font-mono font-bold text-right focus:outline-none focus:ring-1 focus:ring-brand-500 bg-canvas text-content-primary"
              />
              <span className="absolute right-2 top-2 text-[10px] text-content-muted pointer-events-none">đ</span>
            </div>

            <button
              type="button"
              onClick={onUseMaxPoints}
              disabled={maxAvailablePoints <= 0 || subtotalAfterVoucher <= 0}
              className="px-2.5 py-2 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 rounded-lg text-xs font-bold transition disabled:opacity-40"
            >
              Dùng tối đa
            </button>
          </div>
        </div>
      )}

      {pointError && (
        <div className="text-red-500 text-xs font-semibold mt-2">
          {pointError}
        </div>
      )}
    </div>
  );
}

CustomerLoyaltySection.propTypes = {
  customerPhone: PropTypes.string,
  customerName: PropTypes.string,
  customer: PropTypes.object,
  usedPoints: PropTypes.number,
  pointError: PropTypes.string,
  maxAvailablePoints: PropTypes.number,
  subtotalAfterVoucher: PropTypes.number,
  onPhoneChange: PropTypes.func.isRequired,
  onNameChange: PropTypes.func.isRequired,
  onPointChange: PropTypes.func.isRequired,
  onUseMaxPoints: PropTypes.func.isRequired,
  onOpenAddCustomer: PropTypes.func.isRequired,
};

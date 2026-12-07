import React from "react";
import PropTypes from "prop-types";
import { UserPlusIcon, SparklesIcon } from "@heroicons/react/24/solid";

export default function CustomerLoyaltySection({
  customerPhone,
  customerName,
  customer,
  currentUser,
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
  const hasStaffRole = Boolean(
    customer?.employeeProfile ||
      customer?.roles?.some((r) => {
        const name = (typeof r === "string" ? r : r?.name)?.toUpperCase();
        return (
          name === "ADMIN" ||
          name === "MANAGE" ||
          name === "EMPLOYEE" ||
          name === "ROLE_ADMIN" ||
          name === "ROLE_MANAGE" ||
          name === "ROLE_EMPLOYEE"
        );
      })
  );

  const isSelfCashierLoyalty = Boolean(
    customer &&
      currentUser &&
      ((customer.id && currentUser.id && customer.id === currentUser.id) ||
        (customer.username &&
          currentUser.username &&
          customer.username.toLowerCase() === currentUser.username.toLowerCase()))
  );

  const needsAutoActivation = Boolean(customer && !customer.customerProfile);

  return (
    <section className="p-4 sm:p-5">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-sm font-extrabold text-content-primary uppercase tracking-wide">
          Khách hàng
        </h2>

        <button
          type="button"
          onClick={onOpenAddCustomer}
          className="h-10 px-3.5 bg-canvas-subtle dark:bg-[#2F2620] hover:bg-brand-50 dark:hover:bg-[#3A2F28] text-brand-700 dark:text-accent-300 border border-border-strong rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 flex-shrink-0 cursor-pointer active:scale-95"
          title="Đăng ký tài khoản khách hàng mới ngay tại quầy"
        >
          <UserPlusIcon className="h-4 w-4" />
          <span>Khách mới</span>
        </button>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-content-secondary mb-1 block">
            Số điện thoại
          </label>
          <input
            type="tel"
            placeholder="Nhập 10 số SĐT..."
            className="w-full h-11 px-3.5 border border-border-strong rounded-xl text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas-subtle/60 dark:bg-[#191411] text-content-primary placeholder:text-content-muted"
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
            placeholder="Khách vãng lai"
            className="w-full h-11 px-3.5 border border-border-strong rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas-subtle/60 dark:bg-[#191411] text-content-primary placeholder:text-content-muted"
            value={customerName}
            onChange={onNameChange}
          />
        </div>
      </div>

      {/* Suggested new customer */}
      {!customer && customerPhone.length === 10 && (
        <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 rounded-xl text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
          <span>Chưa có SĐT <strong>{customerPhone}</strong></span>
          <button
            type="button"
            onClick={onOpenAddCustomer}
            className="h-9 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition cursor-pointer"
          >
            + Đăng ký
          </button>
        </div>
      )}

      {/* Customer profile & Loyalty Points Card */}
      {customer && (
        <div className="mt-3 bg-canvas-subtle/70 rounded-xl p-3.5 border border-border-strong flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="text-sm font-bold text-content-primary flex items-center gap-1.5 flex-wrap">
              <SparklesIcon className="h-4 w-4 text-amber-500 shrink-0" />
              <span>{customer.fullName || customer.username}</span>
              <span className="bg-brand-100 dark:bg-brand-900/60 text-brand-700 dark:text-brand-300 text-[11px] font-bold px-2 py-0.5 rounded-full">
                {customer.customerProfile?.membershipLevel || "Thành viên"}
              </span>
              {hasStaffRole && (
                <span className="bg-stone-200/80 dark:bg-stone-700 text-stone-700 dark:text-stone-200 text-[11px] font-semibold px-2 py-0.5 rounded-full">
                  Nhân viên
                </span>
              )}
            </div>
            <div className="text-xs text-content-secondary">
              Khả dụng:{" "}
              <strong className="text-amber-600 dark:text-amber-400 font-extrabold">
                {maxAvailablePoints.toLocaleString()} điểm
              </strong>
            </div>
          </div>

          {needsAutoActivation && (
            <div className="text-[11px] text-sky-700 dark:text-sky-300 bg-sky-50/90 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-800/60 rounded-lg px-2.5 py-1.5 font-medium">
              Chưa có thẻ thành viên — hệ thống sẽ tự kích hoạt và tích điểm sau thanh toán.
            </div>
          )}

          {isSelfCashierLoyalty && (
            <div className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/60 rounded-lg px-2.5 py-1.5 font-medium">
              Lưu ý: Đang dùng SĐT của tài khoản thu ngân đang trực ca (tự động ghi nhật ký kiểm soát).
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              max={maxAvailablePoints}
              value={usedPoints || ""}
              onChange={(e) => onPointChange(e.target.value)}
              placeholder="Số điểm trừ..."
              className="flex-1 h-10 px-3 border border-border-strong rounded-xl text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
            />
            <button
              type="button"
              onClick={onUseMaxPoints}
              disabled={maxAvailablePoints <= 0 || subtotalAfterVoucher <= 0}
              className="h-10 px-4 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs sm:text-sm font-bold transition disabled:opacity-40 cursor-pointer"
            >
              Dùng tối đa
            </button>
          </div>
        </div>
      )}

      {pointError && (
        <div className="text-red-500 text-xs font-bold mt-2">
          {pointError}
        </div>
      )}
    </section>
  );
}

CustomerLoyaltySection.propTypes = {
  customerPhone: PropTypes.string,
  customerName: PropTypes.string,
  customer: PropTypes.object,
  currentUser: PropTypes.object,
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

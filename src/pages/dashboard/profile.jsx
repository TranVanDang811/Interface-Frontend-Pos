import React from "react";
import {
  Card,
  CardBody,
  Typography,
  Button,
} from "@material-tailwind/react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  UserCircleIcon,
  ShieldCheckIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  BriefcaseIcon,
  ClockIcon,
  BuildingStorefrontIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/solid";
import { PageHeader, StatusBadge } from "@/components/common";
import { formatDateTime } from "@/utils/dateFormat";

export function Profile() {
  const { user } = useSelector((state) => state.auth);

  const fullName = user?.fullName || user?.username || "Nhân viên hệ thống";
  const username = user?.username || "staff";
  const roles = user?.roles || [];
  const profile = user?.employeeProfile || {};
  const initials = fullName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="mt-4 mb-8 flex flex-col gap-6">
      {/* PAGE HEADER */}
      <PageHeader
        icon={UserCircleIcon}
        title="Hồ Sơ Cá Nhân & Tài Khoản"
        subtitle="Thông tin tài khoản, phân quyền hệ thống và thiết lập ca làm việc"
        breadcrumbs={[
          { label: "Cài đặt" },
          { label: "Hồ sơ" },
        ]}
      />

      {/* PROFILE HEADER */}
      <div className="rounded-xl bg-surface border border-border p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6">
          {/* Avatar Initials Bubble */}
          <div className="w-20 h-20 rounded-2xl bg-brand-50 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-700/50 flex items-center justify-center text-2xl sm:text-3xl font-bold text-brand-700 dark:text-accent-300 shrink-0">
            {initials}
          </div>

          <div className="flex-1 min-w-0 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 mb-1">
              <h2 className="text-xl sm:text-2xl font-bold text-content-heading tracking-tight break-words">
                {fullName}
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/40">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Đang trực tuyến
              </span>
            </div>

            <p className="text-sm text-content-muted">
              @{username} • {profile.position || "Nhân viên vận hành"}
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3">
              {roles.map((r) => (
                <span
                  key={r.name}
                  className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-canvas-subtle border border-border text-content-primary"
                >
                  {r.name}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 shrink-0">
            <Link to="/dashboard/pos">
              <Button
                size="sm"
                className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs rounded-xl normal-case h-10 px-4 transition-colors"
              >
                Mở Màn Hình POS
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 2-COLUMN PROFILE CONTENT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): Details & Permissions */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Account Details Card */}
          <Card className="border border-border bg-surface rounded-xl p-6 shadow-none">
            <h3 className="text-base font-bold text-content-primary mb-4 pb-2 border-b border-border flex items-center gap-2">
              <UserCircleIcon className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              Thông Tin Tài Khoản
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-surface-elevated border border-border">
                <span className="text-content-secondary block mb-1 font-semibold">Họ và tên:</span>
                <span className="font-bold text-content-primary text-sm">
                  {fullName}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-elevated border border-border">
                <span className="text-content-secondary block mb-1 font-semibold">Tên đăng nhập (Username):</span>
                <span className="font-bold font-mono text-content-primary text-sm">
                  {username}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-elevated border border-border">
                <span className="text-content-secondary block mb-1 font-semibold">Số điện thoại:</span>
                <span className="font-semibold text-content-primary flex items-center gap-1.5">
                  <PhoneIcon className="w-3.5 h-3.5 text-content-muted" />
                  {user?.phone || profile.phone || "Chưa cập nhật"}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-elevated border border-border min-w-0">
                <span className="text-content-secondary block mb-1 font-semibold">Địa chỉ Email:</span>
                <span className="font-semibold text-content-primary flex items-center gap-1.5 break-all">
                  <EnvelopeIcon className="w-3.5 h-3.5 text-content-muted shrink-0" />
                  <span>{user?.email || "Chưa cập nhật"}</span>
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-elevated border border-border sm:col-span-2">
                <span className="text-content-secondary block mb-1 font-semibold">Chi nhánh làm việc:</span>
                <span className="font-semibold text-content-primary flex items-center gap-1.5">
                  <BuildingStorefrontIcon className="w-3.5 h-3.5 text-brand-500" />
                  Hệ thống Cửa Hàng Bán Lẻ DANGCAP SHOP - Chi nhánh Trung Tâm
                </span>
              </div>
            </div>
          </Card>

          {/* Work & Shift Card */}
          <Card className="border border-border bg-surface rounded-xl p-6 shadow-none">
            <h3 className="text-base font-semibold text-content-heading mb-4 pb-2 border-b border-border flex items-center gap-2">
              <BriefcaseIcon className="w-5 h-5 text-brand-600 dark:text-accent-400" />
              Công Việc & Ca Làm
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-surface-elevated border border-border">
                <span className="text-content-secondary block mb-1 font-semibold">Vị trí đảm nhiệm:</span>
                <span className="font-bold text-content-primary">
                  {profile.position || "Nhân viên Bán Hàng & Thu Ngân"}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-elevated border border-border">
                <span className="text-content-secondary block mb-1 font-semibold">Ca làm việc mặc định:</span>
                <span className="font-bold text-content-primary flex items-center gap-1.5">
                  <ClockIcon className="w-3.5 h-3.5 text-amber-500" />
                  {profile.shift || "Ca Hành Chính (08:00 - 17:00)"}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-elevated border border-border sm:col-span-2">
                <span className="text-content-secondary block mb-1 font-semibold">Ngày gia nhập hệ thống:</span>
                <span className="font-semibold text-content-primary flex items-center gap-1.5">
                  <CalendarDaysIcon className="w-3.5 h-3.5 text-content-muted" />
                  {user?.createdAt ? formatDateTime(user.createdAt) : "01/01/2026"}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column (1 col): System Security & Quick Links */}
        <div className="flex flex-col gap-6">
          {/* Security & Access Level */}
          <Card className="border border-border bg-surface rounded-xl p-6 shadow-none">
            <h3 className="text-base font-bold text-content-primary mb-4 pb-2 border-b border-border flex items-center gap-2">
              <ShieldCheckIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Bảo Mật & Phân Quyền
            </h3>

            <div className="flex flex-col gap-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-surface-elevated border border-border">
                <span className="text-content-secondary font-medium">Trạng thái tài khoản:</span>
                <StatusBadge status="ACTIVE" label="Đang hoạt động" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-surface-elevated border border-border">
                <span className="text-content-secondary font-medium">Xác thực 2 lớp (2FA):</span>
                <span className="font-semibold text-content-muted">Chưa kích hoạt</span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-surface-elevated border border-border">
                <span className="text-content-secondary font-medium">Phiên đăng nhập:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircleIcon className="w-3.5 h-3.5" /> Hợp lệ
                </span>
              </div>
            </div>
          </Card>

          {/* Quick Shortcuts */}
          <Card className="border border-border bg-surface rounded-xl p-6 shadow-none">
            <h3 className="text-base font-bold text-content-primary mb-3">
              Truy Cập Nhanh
            </h3>

            <div className="flex flex-col gap-2 text-xs">
              <Link
                to="/pos"
                className="p-3 rounded-xl bg-surface-elevated hover:bg-brand-50 dark:hover:bg-brand-950/30 text-content-primary hover:text-brand-600 font-semibold border border-border transition flex items-center justify-between"
              >
                <span>Màn hình bán hàng POS</span>
                <span>→</span>
              </Link>

              <Link
                to="/dashboard/orders"
                className="p-3 rounded-xl bg-surface-elevated hover:bg-brand-50 dark:hover:bg-brand-950/30 text-content-primary hover:text-brand-600 font-semibold border border-border transition flex items-center justify-between"
              >
                <span>Lịch sử đơn hàng POS</span>
                <span>→</span>
              </Link>

              <Link
                to="/dashboard/products"
                className="p-3 rounded-xl bg-surface-elevated hover:bg-brand-50 dark:hover:bg-brand-950/30 text-content-primary hover:text-brand-600 font-semibold border border-border transition flex items-center justify-between"
              >
                <span>Tra cứu kho & danh mục hàng</span>
                <span>→</span>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default Profile;
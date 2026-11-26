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

      {/* EXECUTIVE HERO BANNER */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-brand-800 via-brand-700 to-secondary-800 p-6 sm:p-8 text-white shadow-lg border border-brand-900/60">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 rounded-full bg-brand-500/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-10 w-48 h-48 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Avatar Initials Bubble */}
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-white/10 backdrop-blur-md border-2 border-white/30 flex items-center justify-center text-3xl sm:text-4xl font-extrabold text-white shadow-xl shrink-0">
            {initials}
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 mb-1.5">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {fullName}
              </h2>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md text-white border border-white/20">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Đang trực tuyến
              </span>
            </div>

            <p className="text-sm text-brand-100 font-medium">
              @{username} • {profile.position || "Nhân viên vận hành"}
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-4">
              {roles.map((r) => (
                <span
                  key={r.name}
                  className="px-3 py-1 rounded-xl text-xs font-bold bg-brand-500/30 border border-brand-400/40 text-brand-100 backdrop-blur-xs"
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
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md normal-case px-5 py-2.5"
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
          <Card className="border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-2xl p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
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

              <div className="p-3.5 rounded-xl bg-surface-elevated border border-border">
                <span className="text-content-secondary block mb-1 font-semibold">Địa chỉ Email:</span>
                <span className="font-semibold text-content-primary flex items-center gap-1.5">
                  <EnvelopeIcon className="w-3.5 h-3.5 text-content-muted" />
                  {user?.email || "Chưa cập nhật"}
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
          <Card className="border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-2xl p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
              <BriefcaseIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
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
          <Card className="border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-2xl p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
              <ShieldCheckIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Bảo Mật & Phân Quyền
            </h3>

            <div className="flex flex-col gap-3.5 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-surface-elevated border border-border">
                <span className="text-content-secondary font-medium">Trạng thái tài khoản:</span>
                <StatusBadge status="ACTIVE" label="Đang hoạt động" />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-surface-elevated border border-border">
                <span className="text-content-secondary font-medium">Xác thực 2 lớp (2FA):</span>
                <span className="font-semibold text-content-muted">Chưa kích hoạt</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-surface-elevated border border-border">
                <span className="text-content-secondary font-medium">Phiên đăng nhập:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircleIcon className="w-3.5 h-3.5" /> Hợp lệ
                </span>
              </div>
            </div>
          </Card>

          {/* Quick Shortcuts */}
          <Card className="border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-2xl p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">
              Truy Cập Nhanh
            </h3>

            <div className="flex flex-col gap-2 text-xs">
              <Link
                to="/dashboard/pos"
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 hover:bg-brand-50 dark:hover:bg-brand-950/30 text-slate-700 dark:text-slate-300 hover:text-brand-600 font-semibold transition flex items-center justify-between"
              >
                <span>Màn hình bán hàng POS</span>
                <span>→</span>
              </Link>

              <Link
                to="/dashboard/sales-history"
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 hover:bg-brand-50 dark:hover:bg-brand-950/30 text-slate-700 dark:text-slate-300 hover:text-brand-600 font-semibold transition flex items-center justify-between"
              >
                <span>Lịch sử giao dịch & hóa đơn</span>
                <span>→</span>
              </Link>

              <Link
                to="/dashboard/products"
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 hover:bg-brand-50 dark:hover:bg-brand-950/30 text-slate-700 dark:text-slate-300 hover:text-brand-600 font-semibold transition flex items-center justify-between"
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
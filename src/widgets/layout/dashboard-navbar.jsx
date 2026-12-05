import { useEffect } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import {
  Navbar,
  Button,
  Menu,
  MenuHandler,
  MenuList,
  MenuItem,
} from "@material-tailwind/react";
import {
  UserCircleIcon,
  ShoppingBagIcon,
  Bars3Icon,
  ArrowRightOnRectangleIcon,
  KeyIcon,
  ComputerDesktopIcon,
  ChevronDownIcon,
  SunIcon,
  MoonIcon,
  Cog6ToothIcon,
  HomeIcon,
} from "@heroicons/react/24/solid";
import {
  useMaterialTailwindController,
  setOpenSidenav,
  setDarkMode,
  setOpenConfigurator,
} from "@/context";

import { useDispatch, useSelector } from "react-redux";
import { fetchMyInfo } from "@/features/user/userThunks";
import { logout } from "@/features/auth/authThunks";
import { getToken } from "@/services/axiosInstance";

export function DashboardNavbar() {
  const [controller, dispatch] = useMaterialTailwindController();
  const { openSidenav, darkMode = false } = controller;

  const navigate = useNavigate();
  const reduxDispatch = useDispatch();
  const user = useSelector((state) => state.user.currentUser);

  const userRoles =
    user?.roles?.map((r) => {
      const raw = typeof r === "string" ? r : r?.name || "";
      return raw.replace(/^ROLE_/, "").toUpperCase();
    }) || [];

  const { pathname } = useLocation();
  const [layout, page] = pathname.split("/").filter((el) => el !== "");

  useEffect(() => {
    const token = getToken();
    if (token && !user) {
      reduxDispatch(fetchMyInfo());
    }
  }, [reduxDispatch, user]);

  const navNameMap = {
    home: "Tổng quan",
    products: "Sản phẩm",
    "import-orders": "Đơn nhập hàng",
    "confirmed-import-orders": "Xác nhận nhập hàng",
    users: "Nhân sự",
    "customers-history": "Khách hàng",
    payments: "Lịch sử bán hàng",
    "sales-history": "Lịch sử bán hàng",
    orders: "Đơn hàng",
    "orders-history": "Lịch sử đơn hàng",
    "products-sales": "Báo cáo doanh số",
    "products-history": "Báo cáo doanh số",
    discounts: "Mã giảm giá",
    categories: "Danh mục",
    suppliers: "Nhà cung cấp",
    profile: "Hồ sơ cá nhân",
  };

  const displayName = navNameMap[page] || page || "Tổng quan";

  return (
    <Navbar
      color="transparent"
      fullWidth
      blurred={false}
      className="sticky top-2 sm:top-3 z-30 rounded-2xl border border-border/90 bg-surface/95 backdrop-blur-md px-2.5 sm:px-5 py-2 sm:py-2.5 shadow-pos-card transition-all duration-200"
    >
      <div className="flex items-center justify-between gap-1.5 sm:gap-3 w-full min-w-0">
        {/* Left: Mobile Toggle & Breadcrumbs */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 sm:flex-initial">
          <button
            type="button"
            className="xl:hidden w-9 h-9 flex items-center justify-center rounded-xl border border-border bg-surface-elevated text-content-secondary hover:text-content-primary hover:border-border-strong transition-colors flex-shrink-0"
            onClick={() => setOpenSidenav(dispatch, !openSidenav)}
            aria-label="Mở menu điều hướng"
          >
            <Bars3Icon strokeWidth={2.2} className="h-5 w-5" />
          </button>

          <nav className="flex items-center gap-1.5 sm:gap-2 min-w-0" aria-label="Breadcrumb">
            <Link
              to="/dashboard/home"
              className="w-7 h-7 rounded-lg bg-brand-50 dark:bg-brand-900/50 border border-brand-200/70 dark:border-brand-700/40 flex items-center justify-center text-brand-600 dark:text-accent-400 hover:scale-105 transition-transform flex-shrink-0"
              title="Trang chủ Dashboard"
            >
              <HomeIcon className="w-3.5 h-3.5" />
            </Link>
            <Link
              to={layout === "dashboard" ? "/dashboard/home" : `/${layout || "dashboard"}`}
              className="hidden md:inline text-xs font-medium text-content-muted hover:text-brand-600 dark:hover:text-accent-400 transition-colors truncate"
            >
              {layout === "dashboard" ? "Hệ thống POS" : layout}
            </Link>
            <span className="hidden md:inline text-content-muted text-xs">/</span>
            <span className="text-xs sm:text-sm font-bold text-content-heading tracking-tight truncate">
              {displayName}
            </span>
          </nav>
        </div>

        {/* Right: Theme Switch, Settings, Quick POS CTA & User Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0 ml-auto">
          {/* Instant Light / Dark Mode Switch */}
          <button
            type="button"
            onClick={() => setDarkMode(dispatch, !darkMode)}
            className="w-9 h-9 rounded-xl border border-border bg-surface-elevated/70 hover:bg-surface-elevated text-content-secondary hover:text-content-primary flex items-center justify-center transition-all"
            title={darkMode ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối"}
            aria-label={darkMode ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối"}
          >
            {darkMode ? (
              <SunIcon className="w-4 h-4 text-accent-400" />
            ) : (
              <MoonIcon className="w-4 h-4 text-brand-600" />
            )}
          </button>

          {/* Configurator Drawer Trigger */}
          <button
            type="button"
            onClick={() => setOpenConfigurator(dispatch, true)}
            className="hidden sm:flex w-9 h-9 rounded-xl border border-border bg-surface-elevated/70 hover:bg-surface-elevated text-content-secondary hover:text-content-primary items-center justify-center transition-all"
            title="Cài đặt giao diện"
            aria-label="Cài đặt giao diện"
          >
            <Cog6ToothIcon className="w-4 h-4" />
          </button>

          {/* Primary POS Register CTA */}
          <Button
            size="sm"
            onClick={() => navigate("/pos")}
            className="pos-btn-primary py-2 px-2.5 sm:px-3.5 text-xs font-semibold normal-case shadow-xs flex items-center gap-1.5"
            title="Chuyển sang màn hình Bán hàng (POS Register)"
          >
            <ShoppingBagIcon className="h-4 w-4 text-accent-200" />
            <span className="hidden md:inline">Quầy Bán Hàng</span>
            <span className="md:hidden">POS</span>
          </Button>

          {/* User Identity Menu */}
          {user ? (
            <Menu placement="bottom-end">
              <MenuHandler>
                <button
                  type="button"
                  className="flex items-center gap-2 cursor-pointer px-2.5 py-1.5 rounded-xl border border-border bg-surface text-content-primary hover:bg-surface-elevated hover:border-border-strong transition-all shadow-2xs group"
                >
                  <div className="w-7 h-7 rounded-full bg-brand-600 text-white font-bold text-xs flex items-center justify-center shadow-2xs flex-shrink-0 ring-2 ring-accent-500/30">
                    {(user.fullName || user.username || "U").charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden sm:flex flex-col text-left min-w-0 max-w-[130px]">
                    <span className="text-xs font-semibold text-content-primary truncate leading-tight">
                      {user.fullName || user.username}
                    </span>
                    <span className="text-[10px] text-content-muted truncate leading-tight">
                      {userRoles.includes("ADMIN")
                        ? "Quản trị viên"
                        : userRoles.includes("MANAGE")
                        ? "Quản lý"
                        : "Thu ngân"}
                    </span>
                  </div>
                  <ChevronDownIcon className="w-3.5 h-3.5 text-content-muted group-hover:text-content-primary transition-colors flex-shrink-0" />
                </button>
              </MenuHandler>

              <MenuList className="p-1.5 rounded-2xl min-w-[220px] shadow-pos-modal border border-border bg-surface text-content-primary z-50">
                <div className="px-3 py-2 border-b border-border mb-1">
                  <div className="text-xs font-bold text-content-primary truncate">
                    {user.fullName || user.username}
                  </div>
                  <div className="text-[11px] text-content-muted truncate mt-0.5">
                    {user.email || user.username}
                  </div>
                </div>

                <MenuItem
                  onClick={() => navigate("/auth/change-password")}
                  className="flex items-center gap-2 text-xs rounded-xl py-2 px-3 hover:bg-surface-elevated text-content-primary"
                >
                  <KeyIcon className="w-4 h-4 text-content-muted" />
                  <span>Đổi mật khẩu</span>
                </MenuItem>

                <MenuItem
                  onClick={() => navigate("/pos")}
                  className="flex items-center gap-2 text-xs rounded-xl py-2 px-3 hover:bg-surface-elevated text-content-primary"
                >
                  <ComputerDesktopIcon className="w-4 h-4 text-brand-600 dark:text-accent-400" />
                  <span>Màn hình POS</span>
                </MenuItem>

                <MenuItem
                  onClick={() => window.open("/pos", "_blank")}
                  className="flex items-center gap-2 text-xs rounded-xl py-2 px-3 hover:bg-surface-elevated text-content-primary"
                >
                  <ShoppingBagIcon className="w-4 h-4 text-secondary-500" />
                  <span>Mở POS Tab mới</span>
                </MenuItem>

                <hr className="my-1 border-border" />

                <MenuItem
                  className="flex items-center gap-2 text-xs rounded-xl py-2 px-3 text-status-danger hover:bg-status-danger-bg font-semibold"
                  onClick={async () => {
                    await reduxDispatch(logout());
                    navigate("/auth/sign-in");
                  }}
                >
                  <ArrowRightOnRectangleIcon className="w-4 h-4 text-status-danger" />
                  <span>Đăng xuất</span>
                </MenuItem>
              </MenuList>
            </Menu>
          ) : (
            <Link to="/auth/sign-in">
              <Button
                variant="text"
                className="flex items-center gap-1.5 px-3 py-2 normal-case text-xs font-semibold text-content-primary hover:bg-surface-elevated"
              >
                <UserCircleIcon className="h-5 w-5 text-content-muted" />
                <span>Đăng nhập</span>
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Navbar>
  );
}

export default DashboardNavbar;

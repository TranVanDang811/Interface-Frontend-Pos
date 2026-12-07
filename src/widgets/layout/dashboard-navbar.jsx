import { useEffect } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import {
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
} from "@heroicons/react/24/solid";
import {
  useMaterialTailwindController,
  setOpenSidenav,
  setDarkMode,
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
    home: "Bảng điều khiển",
    "ai-assistant": "Trợ lý AI",
    products: "Sản phẩm",
    "import-orders": "Đơn nhập hàng",
    "confirmed-import-orders": "Xác nhận nhập kho",
    users: "Nhân viên",
    "customers-history": "Khách hàng",
    payments: "Lịch sử bán hàng",
    "sales-history": "Lịch sử bán hàng",
    orders: "Lịch sử đơn hàng",
    "orders-history": "Lịch sử đơn hàng",
    "products-sales": "Báo cáo doanh số",
    "products-history": "Báo cáo doanh số",
    "shift-history": "Kết toán ca",
    discounts: "Mã giảm giá",
    categories: "Danh mục",
    suppliers: "Nhà cung cấp",
    "audit-logs": "Nhật ký hệ thống",
    profile: "Hồ sơ cá nhân",
  };

  const displayName = navNameMap[page] || "Bảng điều khiển";

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-border bg-surface/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
      {/* Left: Mobile drawer button + Clean Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          className="xl:hidden w-9 h-9 flex items-center justify-center rounded-lg border border-border bg-surface text-content-secondary hover:text-content-primary hover:bg-canvas-subtle transition-colors flex-shrink-0"
          onClick={() => setOpenSidenav(dispatch, !openSidenav)}
          aria-label="Mở menu điều hướng"
        >
          <Bars3Icon className="h-5 w-5" />
        </button>

        <nav className="flex items-center gap-2 min-w-0 text-sm" aria-label="Breadcrumb">
          <Link
            to={layout === "dashboard" ? "/dashboard/home" : `/${layout || "dashboard"}`}
            className="hidden sm:inline text-xs font-medium text-content-muted hover:text-content-primary transition-colors truncate"
          >
            Quản trị POS
          </Link>
          <span className="hidden sm:inline text-content-muted text-xs">/</span>
          <span className="font-semibold text-content-heading truncate">
            {displayName}
          </span>
        </nav>
      </div>

      {/* Right: Dark Mode + POS Link + User Menu */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          type="button"
          onClick={() => setDarkMode(dispatch, !darkMode)}
          className="w-9 h-9 rounded-lg border border-border bg-surface hover:bg-canvas-subtle text-content-secondary hover:text-content-primary flex items-center justify-center transition-colors"
          title={darkMode ? "Chế độ sáng" : "Chế độ tối"}
          aria-label={darkMode ? "Chế độ sáng" : "Chế độ tối"}
        >
          {darkMode ? (
            <SunIcon className="w-4 h-4 text-accent-500" />
          ) : (
            <MoonIcon className="w-4 h-4 text-content-secondary" />
          )}
        </button>

        {page !== "home" && (
          <Button
            size="sm"
            onClick={() => navigate("/pos")}
            className="h-9 px-3 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold normal-case flex items-center gap-1.5 shadow-none"
          >
            <ShoppingBagIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Quầy POS</span>
          </Button>
        )}

        {user ? (
          <Menu placement="bottom-end">
            <MenuHandler>
              <button
                type="button"
                className="flex items-center gap-2 cursor-pointer h-9 px-2.5 rounded-lg border border-border bg-surface hover:bg-canvas-subtle text-content-primary transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-brand-600 text-white font-semibold text-xs flex items-center justify-center flex-shrink-0">
                  {(user.fullName || user.username || "U").charAt(0).toUpperCase()}
                </div>
                <span className="hidden md:inline text-xs font-semibold text-content-primary truncate max-w-[120px]">
                  {user.fullName || user.username}
                </span>
                <ChevronDownIcon className="w-3.5 h-3.5 text-content-muted flex-shrink-0" />
              </button>
            </MenuHandler>

            <MenuList className="p-1.5 rounded-xl min-w-[210px] shadow-pos-dropdown border border-border bg-surface text-content-primary z-50">
              <div className="px-3 py-2 border-b border-border mb-1">
                <div className="text-xs font-semibold text-content-heading truncate">
                  {user.fullName || user.username}
                </div>
                <div className="text-xs text-content-muted truncate mt-0.5">
                  {userRoles.includes("ADMIN")
                    ? "Quản trị viên"
                    : userRoles.includes("MANAGE")
                    ? "Quản lý"
                    : "Thu ngân"}
                </div>
              </div>

              <MenuItem
                onClick={() => navigate("/auth/change-password")}
                className="flex items-center gap-2 text-xs rounded-lg py-2 px-3 hover:bg-canvas-subtle text-content-primary"
              >
                <KeyIcon className="w-4 h-4 text-content-muted" />
                <span>Đổi mật khẩu</span>
              </MenuItem>

              <MenuItem
                onClick={() => navigate("/pos")}
                className="flex items-center gap-2 text-xs rounded-lg py-2 px-3 hover:bg-canvas-subtle text-content-primary"
              >
                <ComputerDesktopIcon className="w-4 h-4 text-content-muted" />
                <span>Màn hình POS</span>
              </MenuItem>

              <MenuItem
                onClick={() => window.open("/pos", "_blank")}
                className="flex items-center gap-2 text-xs rounded-lg py-2 px-3 hover:bg-canvas-subtle text-content-primary"
              >
                <ShoppingBagIcon className="w-4 h-4 text-content-muted" />
                <span>Mở POS ở tab mới</span>
              </MenuItem>

              <hr className="my-1 border-border" />

              <MenuItem
                className="flex items-center gap-2 text-xs rounded-lg py-2 px-3 text-status-danger hover:bg-status-danger-bg font-medium"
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
              className="flex items-center gap-1.5 px-3 h-9 normal-case text-xs font-semibold text-content-primary hover:bg-canvas-subtle rounded-lg"
            >
              <UserCircleIcon className="h-5 w-5 text-content-muted" />
              <span>Đăng nhập</span>
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}

export default DashboardNavbar;

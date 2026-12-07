import React from "react";
import PropTypes from "prop-types";
import { Link, NavLink, useLocation } from "react-router-dom";
import { XMarkIcon } from "@heroicons/react/24/outline";
import {
  ComputerDesktopIcon,
  ArrowTopRightOnSquareIcon,
} from "@heroicons/react/24/solid";
import { useSelector } from "react-redux";
import { useMaterialTailwindController, setOpenSidenav } from "@/context";
import { getTranslation } from "@/utils/translations";

export function Sidenav({ brandImg, brandName, routes }) {
  const [controller, dispatch] = useMaterialTailwindController();
  const { openSidenav, language = "vi" } = controller;
  const t = (key) => getTranslation(language, key);
  const location = useLocation();

  const navNameMap = {
    Dashboard: language === "en" ? "Dashboard" : "Bảng điều khiển",
    "AI Assistant": language === "en" ? "AI Assistant" : "Trợ lý AI",
    Products: language === "en" ? "Products" : "Sản phẩm",
    "Import Orders": language === "en" ? "Import Orders" : "Đơn nhập hàng",
    "Confirmed Orders": language === "en" ? "Confirm Import" : "Xác nhận nhập kho",
    Staff: language === "en" ? "Staff" : "Nhân viên",
    "Customers History": language === "en" ? "Customers" : "Khách hàng",
    "Sales History": language === "en" ? "Sales History" : "Lịch sử bán hàng",
    "Orders History": language === "en" ? "Orders History" : "Lịch sử đơn hàng",
    "Products Sales": language === "en" ? "Sales Analytics" : "Báo cáo doanh số",
    "Shift History": language === "en" ? "Shift History" : "Kết toán ca",
    Discounts: language === "en" ? "Discounts" : "Mã giảm giá",
    Categories: language === "en" ? "Categories" : "Danh mục",
    Suppliers: language === "en" ? "Suppliers" : "Nhà cung cấp",
    "Audit Logs": language === "en" ? "Audit Logs" : "Nhật ký hệ thống",
  };

  const sectionTitleMap = {
    "Tổng quan": language === "en" ? "Overview" : "Tổng quan",
    "Kho & Hàng hóa": language === "en" ? "Inventory" : "Kho & Hàng hóa",
    "Bán hàng & Doanh thu": language === "en" ? "Sales" : "Bán hàng & Doanh thu",
    "Nhân sự & Khách hàng": language === "en" ? "People" : "Nhân sự & Khách hàng",
    "Cấu hình & Quản trị": language === "en" ? "Settings" : "Cấu hình & Quản trị",
  };

  const authUser = useSelector((state) => state.auth.user);
  const currentUser = useSelector((state) => state.user?.currentUser);
  const user = currentUser || authUser;
  const userRoles =
    user?.roles?.map((r) => {
      const raw = typeof r === "string" ? r : r?.name || "";
      return raw.replace(/^ROLE_/, "").toUpperCase();
    }) || [];

  const hasAccess = (roles) => {
    if (!roles || roles.length === 0) return true;
    return roles.some((role) =>
      userRoles.includes(role.replace(/^ROLE_/, "").toUpperCase())
    );
  };

  const handleNavClick = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      setOpenSidenav(dispatch, false);
    }
  };

  return (
    <>
      {openSidenav && (
        <div
          onClick={() => setOpenSidenav(dispatch, false)}
          className="fixed inset-0 bg-black/40 z-40 xl:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-[260px] max-w-[85vw]
          bg-surface border-r border-border text-content-primary
          transition-transform duration-200 ease-out
          ${openSidenav ? "translate-x-0" : "-translate-x-full"}
          xl:translate-x-0
          flex flex-col select-none
        `}
      >
        {/* Brand Header */}
        <div className="h-14 px-5 border-b border-border flex items-center justify-between flex-shrink-0">
          <Link
            to="/dashboard/home"
            onClick={handleNavClick}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="w-8 h-8 rounded-lg bg-brand-900 flex items-center justify-center overflow-hidden border border-border flex-shrink-0">
              <img
                src={brandImg || "/img/logo-ct.png"}
                alt={brandName || "DANGCAP POS"}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold tracking-tight text-content-heading truncate">
                {brandName || "DANGCAP COFFEE"}
              </div>
            </div>
          </Link>

          <button
            type="button"
            className="xl:hidden w-8 h-8 rounded-lg flex items-center justify-center text-content-muted hover:text-content-primary hover:bg-canvas-subtle transition-colors"
            onClick={() => setOpenSidenav(dispatch, false)}
            aria-label="Đóng menu điều hướng"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links (Flattened, minimal hierarchy without nested collapse clutter) */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Menu chính">
          {routes
            .filter((route) => !route.hidden)
            .map(({ layout, title, pages }, key) => {
              const items = [];
              (pages || []).forEach((page) => {
                if (!hasAccess(page.roles)) return;
                if (page.collapse) {
                  page.collapse.forEach((sub) => {
                    const effectiveRoles = sub.roles || page.roles;
                    if (hasAccess(effectiveRoles)) {
                      items.push(sub);
                    }
                  });
                } else {
                  items.push(page);
                }
              });

              if (items.length === 0) return null;

              const translatedSectionTitle =
                (title && sectionTitleMap[title]) || title;

              return (
                <div key={key} className="space-y-1">
                  {translatedSectionTitle && (
                    <div className="px-3 pb-1">
                      <span className="text-xs font-semibold text-content-muted">
                        {translatedSectionTitle}
                      </span>
                    </div>
                  )}

                  <ul className="space-y-0.5">
                    {items.map((item) => {
                      const label = navNameMap[item.name] || item.name;
                      return (
                        <li key={item.path || item.name}>
                          <NavLink
                            to={`/${layout}${item.path}`}
                            onClick={handleNavClick}
                          >
                            {({ isActive }) => {
                              const effectiveActive =
                                isActive ||
                                (item.path === "/home" &&
                                  (location.pathname === "/dashboard" ||
                                    location.pathname === "/dashboard/"));
                              return (
                                <div
                                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                                    effectiveActive
                                      ? "bg-brand-50 text-brand-700 font-semibold dark:bg-brand-50 dark:text-accent-300"
                                      : "text-content-secondary hover:text-content-primary hover:bg-canvas-subtle font-medium"
                                  }`}
                                >
                                  <span
                                    className={`w-4 h-4 flex items-center justify-center flex-shrink-0 ${
                                      effectiveActive
                                        ? "text-brand-600 dark:text-accent-300"
                                        : "text-content-muted"
                                    }`}
                                  >
                                    {item.icon}
                                  </span>
                                  <span className="truncate flex-1">{label}</span>
                                </div>
                              );
                            }}
                          </NavLink>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
        </nav>

        {/* Bottom POS Register Action */}
        <div className="p-3 border-t border-border flex-shrink-0">
          <Link
            to="/pos"
            onClick={handleNavClick}
            className="flex items-center justify-between px-3.5 h-10 rounded-xl bg-brand-600 hover:bg-brand-700 text-white transition-colors"
            title={t("openPos")}
          >
            <div className="flex items-center gap-2 min-w-0">
              <ComputerDesktopIcon className="w-4 h-4 flex-shrink-0" />
              <span className="text-[13px] font-semibold truncate">
                {t("openPos")}
              </span>
            </div>
            <ArrowTopRightOnSquareIcon className="w-4 h-4 opacity-80 flex-shrink-0" />
          </Link>
        </div>
      </aside>
    </>
  );
}

Sidenav.defaultProps = {
  brandImg: "/img/logo-ct.png",
  brandName: "DANGCAP POS",
};

Sidenav.propTypes = {
  brandImg: PropTypes.string,
  brandName: PropTypes.string,
  routes: PropTypes.arrayOf(PropTypes.object).isRequired,
};

Sidenav.displayName = "Sidenav";

export default Sidenav;

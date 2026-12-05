import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Link, NavLink, useLocation } from "react-router-dom";
import { XMarkIcon } from "@heroicons/react/24/outline";
import {
  ShoppingBagIcon,
  ChevronDownIcon,
  ComputerDesktopIcon,
  ArrowTopRightOnSquareIcon,
} from "@heroicons/react/24/solid";
import { IconButton } from "@material-tailwind/react";
import { useSelector } from "react-redux";
import { useMaterialTailwindController, setOpenSidenav } from "@/context";
import { getTranslation } from "@/utils/translations";

export function Sidenav({ brandImg, brandName, routes }) {
  const [controller, dispatch] = useMaterialTailwindController();
  const { openSidenav, language = "vi", darkMode = false } = controller;
  const t = (key) => getTranslation(language, key);
  const location = useLocation();

  const navNameMap = {
    Dashboard: language === "en" ? "Dashboard" : "Bảng điều khiển",
    Commodity: language === "en" ? "Inventory" : "Hàng Hóa & Kho",
    Products: language === "en" ? "Products" : "Sản Phẩm",
    "Import Orders": language === "en" ? "Import Orders" : "Đơn Nhập Hàng",
    "Confirmed Orders": language === "en" ? "Confirm Stock Import" : "Xác Nhận Nhập Hàng",
    Users: language === "en" ? "Users & CRM" : "Nhân Sự & Khách Hàng",
    Staff: language === "en" ? "Staff List" : "Nhân Viên",
    "Customers History": language === "en" ? "Customers" : "Khách Hàng",
    Sales: language === "en" ? "Sales & Billing" : "Bán Hàng & Giao Dịch",
    "Sales History": language === "en" ? "Sales History" : "Lịch Sử Bán Hàng",
    "Orders History": language === "en" ? "Orders History" : "Lịch Sử Đơn Hàng",
    "Products Sales": language === "en" ? "Sales Analytics" : "Báo Cáo Doanh Số",
    "Shift History": language === "en" ? "Shift History" : "Lịch Sử Kết Toán Ca",
    Admin: language === "en" ? "Settings" : "Cấu Hình & Quản Trị",
    Discounts: language === "en" ? "Discounts" : "Mã Giảm Giá",
    Categories: language === "en" ? "Categories" : "Danh Mục",
    Suppliers: language === "en" ? "Suppliers" : "Nhà Cung Cấp",
    "Audit Logs": language === "en" ? "Audit Logs" : "Nhật Ký Hoạt Động",
  };

  const badgeMap = {
    "Kho hàng": language === "en" ? "Stock" : "Kho hàng",
    "Nhân sự": language === "en" ? "HR" : "Nhân sự",
    "Giao dịch": language === "en" ? "Billing" : "Giao dịch",
    "Quản trị": language === "en" ? "Admin" : "Quản trị",
  };

  const sectionTitleMap = {
    "Tổng quan": language === "en" ? "Overview" : "Tổng quan",
    "Kho & Hàng hóa": language === "en" ? "Inventory & Products" : "Kho & Hàng hóa",
    "Bán hàng & Doanh thu": language === "en" ? "Sales & Revenue" : "Bán hàng & Doanh thu",
    "Nhân sự & Khách hàng": language === "en" ? "People & CRM" : "Nhân sự & Khách hàng",
    "Cấu hình & Quản trị": language === "en" ? "Admin & Settings" : "Cấu hình & Quản trị",
  };

  // User & Roles from Redux
  const authUser = useSelector((state) => state.auth.user);
  const currentUser = useSelector((state) => state.user?.currentUser);
  const user = currentUser || authUser;
  const userRoles =
    user?.roles?.map((r) => {
      const raw = typeof r === "string" ? r : r?.name || "";
      return raw.replace(/^ROLE_/, "").toUpperCase();
    }) || [];

  // Collapsible sections state
  const [openSections, setOpenSections] = useState({
    Commodity: true,
    Users: true,
    Sales: true,
    Admin: true,
  });

  // Auto-expand section if currently on its child route
  useEffect(() => {
    routes.forEach((route) => {
      if (route.layout === "dashboard") {
        route.pages?.forEach((page) => {
          if (page.collapse) {
            const hasActiveRoute = page.collapse.some(
              (item) =>
                location.pathname === `/dashboard${item.path}` ||
                location.pathname.startsWith(`/dashboard${item.path}/`)
            );
            if (hasActiveRoute) {
              setOpenSections((prev) => ({ ...prev, [page.name]: true }));
            }
          }
        });
      }
    });
  }, [location.pathname, routes]);

  const toggleSection = (sectionName) => {
    setOpenSections((prev) => ({
      ...prev,
      [sectionName]: !prev[sectionName],
    }));
  };

  const handleNavClick = () => {
    if (window.innerWidth < 1280) {
      setOpenSidenav(dispatch, false);
    }
  };

  return (
    <>
      {/* Mobile & Tablet Backdrop Overlay */}
      {openSidenav && (
        <div
          onClick={() => setOpenSidenav(dispatch, false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 xl:hidden transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* Sidenav Container */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 my-3 ml-3
          h-[calc(100vh-24px)] h-[calc(100dvh-24px)] w-[min(18rem,calc(100vw-24px))]
          rounded-2xl border border-border
          bg-surface text-content-primary
          shadow-xl shadow-brand-900/5 dark:shadow-2xl dark:shadow-black/60
          transition-transform duration-300 ease-in-out
          ${openSidenav ? "translate-x-0" : "-translate-x-[115%]"}
          xl:translate-x-0
          flex flex-col overflow-hidden select-none
        `}
      >
        {/* ===== HEADER / BRAND SECTION ===== */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-surface">
          <Link
            to="/dashboard/home"
            onClick={handleNavClick}
            className="flex items-center gap-3 group transition-transform"
          >
            <div className="w-9 h-9 rounded-xl bg-black flex items-center justify-center overflow-hidden border border-border shadow-xs group-hover:scale-105 transition-transform flex-shrink-0">
              <img
                src={brandImg || "/img/logo-ct.png"}
                alt={brandName || "DANGCAP POS"}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold tracking-tight text-content-primary truncate flex items-center gap-1.5">
                <span>{brandName || "DANGCAP COFFEE"}</span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[11px] font-medium text-content-muted truncate">
                  POS & Management
                </span>
              </div>
            </div>
          </Link>

          <IconButton
            variant="text"
            size="sm"
            className="xl:hidden rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-elevated transition-colors"
            onClick={() => setOpenSidenav(dispatch, false)}
            aria-label="Đóng menu điều hướng"
          >
            <XMarkIcon strokeWidth={2.2} className="h-5 w-5" />
          </IconButton>
        </div>

        {/* ===== MENU NAVIGATION LIST ===== */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4 scrollbar-thin scrollbar-thumb-border">
          {routes
            .filter((route) => !route.hidden)
            .map(({ layout, title, pages }, key) => {
              // Role-based filtering
              const filteredPages = pages.filter((page) => {
                if (!page.roles) return true;
                return page.roles.some((role) =>
                  userRoles.includes(role.replace(/^ROLE_/, "").toUpperCase())
                );
              });

              if (filteredPages.length === 0) return null;

              const translatedSectionTitle =
                (title && sectionTitleMap[title]) || title;

              return (
                <div key={key} className="flex flex-col gap-1">
                  {translatedSectionTitle && (
                    <div className="px-3 pt-2 pb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-content-muted">
                        {translatedSectionTitle}
                      </span>
                    </div>
                  )}

                  <ul className="flex flex-col gap-1">
                    {filteredPages.map((page) => {
                      const translatedPageName =
                        navNameMap[page.name] || page.name;

                      // ===== NHÓM CÓ SUB-ITEMS (COLLAPSIBLE) =====
                      if (page.collapse) {
                        const filteredCollapse = page.collapse.filter((item) => {
                          if (!item.roles) return true;
                          return item.roles.some((role) =>
                            userRoles.includes(
                              role.replace(/^ROLE_/, "").toUpperCase()
                            )
                          );
                        });

                        if (filteredCollapse.length === 0) return null;

                        const isOpen = openSections[page.name] ?? true;
                        const hasActiveChild = filteredCollapse.some(
                          (item) =>
                            location.pathname === `/${layout}${item.path}` ||
                            location.pathname.startsWith(
                              `/${layout}${item.path}/`
                            )
                        );

                        return (
                          <li key={page.name} className="flex flex-col">
                            {/* Section Header Button */}
                            <button
                              type="button"
                              onClick={() => toggleSection(page.name)}
                              className={`
                                w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all duration-150 group
                                ${
                                  hasActiveChild
                                    ? "bg-surface-elevated text-content-primary font-semibold"
                                    : "text-content-secondary hover:text-content-primary hover:bg-surface-elevated/70"
                                }
                              `}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`
                                    w-7 h-7 rounded-lg flex items-center justify-center transition-colors flex-shrink-0
                                    ${
                                      hasActiveChild
                                        ? "bg-primary-600 text-white shadow-2xs"
                                        : "bg-surface-elevated text-content-muted group-hover:text-primary-600 group-hover:bg-primary-50 dark:group-hover:text-accent-300 dark:group-hover:bg-white/10"
                                    }
                                  `}
                                >
                                  {page.icon}
                                </span>
                                <span className="text-xs font-semibold tracking-tight truncate">
                                  {translatedPageName}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5 flex-shrink-0">
                                {page.badge && (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border border-border bg-surface text-content-muted">
                                    {badgeMap[page.badge] || page.badge}
                                  </span>
                                )}
                                <ChevronDownIcon
                                  className={`w-3.5 h-3.5 text-content-muted transition-transform duration-200 ${
                                    isOpen ? "rotate-0" : "-rotate-90"
                                  }`}
                                />
                              </div>
                            </button>

                            {/* Collapsible Sub-Items */}
                            {isOpen && (
                              <ul className="ml-4 pl-3 my-1 border-l border-border/80 flex flex-col gap-1">
                                {filteredCollapse.map((item) => {
                                  const translatedItemName =
                                    navNameMap[item.name] || item.name;

                                  return (
                                    <li key={item.name}>
                                      <NavLink
                                        to={`/${layout}${item.path}`}
                                        onClick={handleNavClick}
                                      >
                                        {({ isActive }) => (
                                          <div
                                            className={`
                                              group relative flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all duration-150
                                              ${
                                                isActive
                                                  ? "bg-primary-600 text-white font-semibold shadow-xs"
                                                  : "text-content-secondary hover:text-content-primary hover:bg-surface-elevated font-medium"
                                              }
                                            `}
                                          >
                                            <span
                                              className={`flex-shrink-0 transition-colors ${
                                                isActive
                                                  ? "text-white"
                                                  : "text-content-muted group-hover:text-primary-600 dark:group-hover:text-accent-300"
                                              }`}
                                            >
                                              {item.icon || (
                                                <span className="w-1.5 h-1.5 rounded-full bg-current block" />
                                              )}
                                            </span>
                                            <span className="truncate flex-1">
                                              {translatedItemName}
                                            </span>
                                            {isActive && (
                                              <span className="w-1.5 h-1.5 rounded-full bg-accent-200 flex-shrink-0 shadow-2xs" />
                                            )}
                                          </div>
                                        )}
                                      </NavLink>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </li>
                        );
                      }

                      // ===== MENU ĐƠN (VD: DASHBOARD) =====
                      return (
                        <li key={page.name}>
                          <NavLink
                            to={`/${layout}${page.path}`}
                            onClick={handleNavClick}
                          >
                            {({ isActive }) => {
                              const effectiveActive =
                                isActive ||
                                (page.path === "/home" &&
                                  (location.pathname === "/dashboard" ||
                                    location.pathname === "/dashboard/"));
                              return (
                                <div
                                  className={`
                                    group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-all duration-150
                                    ${
                                      effectiveActive
                                        ? "bg-primary-600 text-white font-semibold shadow-xs"
                                        : "text-content-secondary hover:text-content-primary hover:bg-surface-elevated font-medium"
                                    }
                                  `}
                                >
                                  <span
                                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors flex-shrink-0 ${
                                      effectiveActive
                                        ? "bg-white/15 text-white"
                                        : "bg-surface-elevated text-content-muted group-hover:text-primary-600 group-hover:bg-primary-50 dark:group-hover:text-accent-300 dark:group-hover:bg-white/10"
                                    }`}
                                  >
                                    {page.icon}
                                  </span>
                                  <span className="truncate flex-1 font-semibold">
                                    {translatedPageName}
                                  </span>
                                  {effectiveActive && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-accent-200 flex-shrink-0 shadow-2xs" />
                                  )}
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
        </div>

        {/* ===== FOOTER SHORTCUT & USER IDENTITY ===== */}
        <div className="p-3 border-t border-border bg-surface-elevated/40 flex flex-col gap-2.5">
          {/* Quick Access to POS Screen */}
          <Link
            to="/pos"
            onClick={handleNavClick}
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 active:scale-[0.98] text-white shadow-xs transition-all group"
            title={t("openPos")}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <ComputerDesktopIcon className="w-4 h-4 text-accent-300 flex-shrink-0" />
              <span className="text-xs font-bold tracking-wide truncate">
                {t("openPos")}
              </span>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <span className="text-[10px] font-semibold bg-white/20 px-1.5 py-0.5 rounded text-white/90">
                POS
              </span>
              <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 text-accent-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </Link>

          {/* Current User Card */}
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl border border-border bg-surface shadow-2xs">
            <div className="w-8 h-8 rounded-full bg-primary-600 text-white font-bold text-xs flex items-center justify-center ring-2 ring-surface flex-shrink-0">
              {(user?.fullName || user?.username || "A").charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-content-primary truncate">
                {user?.fullName || user?.username || "Administrator"}
              </div>
              <div className="text-[10px] text-content-muted truncate flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block flex-shrink-0" />
                <span className="truncate">
                  {userRoles.includes("ADMIN")
                    ? t("systemAdmin")
                    : userRoles.includes("MANAGE")
                    ? t("branchManager")
                    : t("posStaff")}
                </span>
              </div>
            </div>
          </div>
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

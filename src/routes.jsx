import { lazy } from "react";
import {
  HomeIcon,
  ArchiveBoxIcon,
  TagIcon,
  ArrowDownTrayIcon,
  ClipboardDocumentCheckIcon,
  UserGroupIcon,
  IdentificationIcon,
  UserIcon,
  BanknotesIcon,
  CreditCardIcon,
  ClipboardDocumentListIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  TicketIcon,
  Squares2X2Icon,
  BuildingStorefrontIcon,
  ServerStackIcon,
  RectangleStackIcon,
  SparklesIcon,
  ClockIcon,
  ScaleIcon,
} from "@heroicons/react/24/solid";

const Home = lazy(() => import("@/pages/dashboard/home").then((m) => ({ default: m.Home || m.default })));
const AiAssistant = lazy(() => import("@/pages/dashboard/AiAssistant").then((m) => ({ default: m.AiAssistant || m.default })));
const SignIn = lazy(() => import("@/pages/auth/sign-in").then((m) => ({ default: m.SignIn || m.default })));
const SignUp = lazy(() => import("@/pages/auth/sign-up").then((m) => ({ default: m.SignUp || m.default })));
const Products = lazy(() => import("./pages/dashboard/products"));
const ImportOrders = lazy(() => import("./pages/dashboard/ImportOrders"));
const ConfirmedImportOrders = lazy(() => import("./pages/dashboard/ConfirmedImportOrders").then((m) => ({ default: m.ConfirmedImportOrders || m.default })));
const Users = lazy(() => import("./pages/dashboard/users"));
const Customers = lazy(() => import("./pages/customers"));
const Payments = lazy(() => import("./pages/dashboard/payments"));
const Categorys = lazy(() => import("./pages/dashboard/categorys"));
const Suppliers = lazy(() => import("./pages/dashboard/suppliers"));
const Discounts = lazy(() => import("./pages/dashboard/discounts"));
const ChangePassword = lazy(() => import("./pages/auth/ChangePassword"));
const Orders = lazy(() => import("./pages/dashboard/orders"));
const ProductsHistory = lazy(() => import("./pages/dashboard/ProductsHistory"));
const AuditLogs = lazy(() => import("./pages/dashboard/AuditLogs"));
const ShiftHistory = lazy(() => import("./pages/dashboard/ShiftHistory"));

const icon = {
  className: "w-5 h-5 text-inherit",
};

const subIcon = {
  className: "w-4 h-4 text-inherit",
};

export const routes = [
  // ===== TỔNG QUAN =====
  {
    layout: "dashboard",
    title: "Tổng quan",
    pages: [
      {
        icon: <HomeIcon {...icon} />,
        name: "Dashboard",
        path: "/home",
        element: <Home />,
      },
      {
        icon: <SparklesIcon {...icon} />,
        name: "AI Assistant",
        path: "/ai-assistant",
        element: <AiAssistant />,
        roles: ["ADMIN", "MANAGE"],
      },
    ],
  },

  // ===== KHO & HÀNG HÓA =====
  {
    layout: "dashboard",
    title: "Kho & Hàng hóa",
    pages: [
      {
        icon: <ArchiveBoxIcon {...icon} />,
        name: "Commodity",
        badge: "Kho hàng",
        collapse: [
          {
            icon: <TagIcon {...subIcon} />,
            name: "Products",
            path: "/products",
            element: <Products />,
          },
          {
            icon: <ArrowDownTrayIcon {...subIcon} />,
            name: "Import Orders",
            path: "/import-orders",
            element: <ImportOrders />,
          },
          {
            icon: <ClipboardDocumentCheckIcon {...subIcon} />,
            name: "Confirmed Orders",
            path: "/confirmed-import-orders",
            element: <ConfirmedImportOrders />,
          },
        ],
      },
    ],
  },

  // ===== BÁN HÀNG & DOANH THU =====
  {
    layout: "dashboard",
    title: "Bán hàng & Doanh thu",
    pages: [
      {
        icon: <BanknotesIcon {...icon} />,
        name: "Sales",
        badge: "Giao dịch",
        collapse: [
          {
            icon: <CreditCardIcon {...subIcon} />,
            name: "Sales History",
            path: "/sales-history",
            element: <Payments />,
          },
          {
            icon: <ClipboardDocumentListIcon {...subIcon} />,
            name: "Orders History",
            path: "/orders-history",
            element: <Orders />,
          },
          {
            icon: <ChartBarIcon {...subIcon} />,
            name: "Products Sales",
            path: "/products-history",
            element: <ProductsHistory />,
          },
          {
            icon: <ScaleIcon {...subIcon} />,
            name: "Shift History",
            path: "/shift-history",
            element: <ShiftHistory />,
          },
        ],
      },
    ],
  },

  // ===== NHÂN SỰ & KHÁCH HÀNG =====
  {
    layout: "dashboard",
    title: "Nhân sự & Khách hàng",
    pages: [
      {
        icon: <UserGroupIcon {...icon} />,
        name: "Users",
        badge: "Nhân sự",
        collapse: [
          {
            icon: <IdentificationIcon {...subIcon} />,
            name: "Staff",
            path: "/users",
            element: <Users />,
          },
          {
            icon: <UserIcon {...subIcon} />,
            name: "Customers History",
            path: "/customers-history",
            element: <Customers />,
          },
        ],
      },
    ],
  },

  // ===== CẤU HÌNH & QUẢN TRỊ =====
  {
    layout: "dashboard",
    title: "Cấu hình & Quản trị",
    pages: [
      {
        icon: <ShieldCheckIcon {...icon} />,
        name: "Admin",
        roles: ["ADMIN"],
        badge: "Quản trị",
        collapse: [
          {
            icon: <TicketIcon {...subIcon} />,
            name: "Discounts",
            path: "/discounts",
            element: <Discounts />,
            roles: ["ADMIN"],
          },
          {
            icon: <Squares2X2Icon {...subIcon} />,
            name: "Categories",
            path: "/categories",
            element: <Categorys />,
            roles: ["ADMIN"],
          },
          {
            icon: <BuildingStorefrontIcon {...subIcon} />,
            name: "Suppliers",
            path: "/suppliers",
            element: <Suppliers />,
            roles: ["ADMIN"],
          },
          {
            icon: <ClockIcon {...subIcon} />,
            name: "Audit Logs",
            path: "/audit-logs",
            element: <AuditLogs />,
            roles: ["ADMIN"],
          },
        ],
      },
    ],
  },

  {
    layout: "auth",
    hidden: true,
    pages: [
      {
        icon: <ServerStackIcon {...icon} />,
        name: "sign in",
        path: "/sign-in",
        element: <SignIn />,
      },
      {
        icon: <RectangleStackIcon {...icon} />,
        name: "sign up",
        path: "/sign-up",
        element: <SignUp />,
      },
      {
        icon: <RectangleStackIcon {...icon} />,
        name: "change password",
        path: "/change-password",
        element: <ChangePassword />,
      },
    ],
  },
];

export default routes;

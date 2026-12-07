import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Cog6ToothIcon } from "@heroicons/react/24/solid";
import { IconButton } from "@material-tailwind/react";
import {
  Sidenav,
  DashboardNavbar,
  Configurator,
  Footer,
} from "@/widgets/layout";
import routes from "@/routes";
import { useMaterialTailwindController, setOpenConfigurator } from "@/context";
import RoleProtectedRoute from "@/components/RoleProtectedRoute";
import { Home } from "@/pages/dashboard";
import DashboardErrorBoundary from "@/components/DashboardErrorBoundary";

const AddProduct = lazy(() => import("@/pages/product/AddProduct"));
const ImportOrderCreate = lazy(() => import("@/pages/importOder/ImportOrderCreate"));
const UserDetail = lazy(() => import("@/pages/user/UserDetail"));
const AddUser = lazy(() => import("@/pages/user/AddUser"));
const OrderDetail = lazy(() => import("@/pages/order/OrderDetail"));
const AddCategory = lazy(() => import("@/pages/category/AddCategory"));
const AddDiscount = lazy(() => import("@/pages/discount/AddDiscount"));
const AddSupplier = lazy(() => import("@/pages/supplier/AddSupplier"));

const DashboardSuspenseFallback = () => (
  <div className="flex items-center justify-center py-20">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-600" />
  </div>
);

export function Dashboard() {
  const [controller, dispatch] = useMaterialTailwindController();
  const { darkMode } = controller;

  return (
    <div className="min-h-screen bg-canvas text-content-primary overflow-x-clip">
      <Sidenav routes={routes} />
      <Configurator />

      <div className="xl:pl-[260px] min-h-screen min-w-0 flex flex-col">
        <DashboardNavbar />
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex-1 min-w-0 flex flex-col">
          <div className="flex-1 min-w-0">
            <DashboardErrorBoundary>
              <Suspense fallback={<DashboardSuspenseFallback />}>
                <Routes>
                {/* Luôn hiển thị trực tiếp Dashboard Home cho index, /, /home, home */}
                <Route index element={<Home />} />
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                <Route path="home" element={<Home />} />

                {routes.map(
                  ({ layout, pages }) =>
                    layout === "dashboard" &&
                    pages.map((page) => {
                      const groupRoles = page.roles;
                      // Nếu có collapse
                      if (page.collapse) {
                        return page.collapse.map(
                          ({ path, element, roles: itemRoles }) => {
                            const effectiveRoles = itemRoles || groupRoles;
                            const routeElement = effectiveRoles ? (
                              <RoleProtectedRoute allowedRoles={effectiveRoles}>
                                {element}
                              </RoleProtectedRoute>
                            ) : (
                              element
                            );
                            return (
                              <Route
                                key={path}
                                path={path}
                                element={routeElement}
                              />
                            );
                          }
                        );
                      }

                      // Route bình thường
                      const routeElement = page.roles ? (
                        <RoleProtectedRoute allowedRoles={page.roles}>
                          {page.element}
                        </RoleProtectedRoute>
                      ) : (
                        page.element
                      );
                      return (
                        <Route
                          key={page.path}
                          path={page.path}
                          element={routeElement}
                        />
                      );
                    })
                )}

                <Route
                  path="/products/add"
                  element={
                    <RoleProtectedRoute allowedRoles={["ADMIN"]}>
                      <AddProduct />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path="/suppliers/add"
                  element={
                    <RoleProtectedRoute allowedRoles={["ADMIN"]}>
                      <AddSupplier />
                    </RoleProtectedRoute>
                  }
                />
                <Route path="/import-orders/create" element={<ImportOrderCreate />} />
                <Route path="/import-orders/edit/:id" element={<ImportOrderCreate />} />
                <Route path="/users/:id" element={<UserDetail />} />
                <Route
                  path="/users/create"
                  element={
                    <RoleProtectedRoute allowedRoles={["ADMIN", "MANAGE"]}>
                      <AddUser />
                    </RoleProtectedRoute>
                  }
                />
                <Route path="/customers-history/:id" element={<UserDetail />} />
                <Route path="/orders/:id" element={<OrderDetail />} />
                <Route
                  path="/categories/add"
                  element={
                    <RoleProtectedRoute allowedRoles={["ADMIN"]}>
                      <AddCategory />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path="/discounts/create"
                  element={
                    <RoleProtectedRoute allowedRoles={["ADMIN"]}>
                      <AddDiscount />
                    </RoleProtectedRoute>
                  }
                />

                {/* Fallback an toàn về trang chủ Dashboard nếu route không tồn tại */}
                <Route path="*" element={<Home />} />
                </Routes>
              </Suspense>
            </DashboardErrorBoundary>
          </div>

          <div className="mt-auto pt-6">
            <Footer />
          </div>
        </div>
      </div>
    </div>
  );
}

Dashboard.displayName = "/src/layout/dashboard.jsx";

export default Dashboard;

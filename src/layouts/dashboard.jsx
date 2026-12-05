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
import AddProduct from "@/pages/product/AddProduct";
import ImportOrderCreate from "@/pages/importOder/ImportOrderCreate";
import UserDetail from "@/pages/user/UserDetail";
import AddUser from "@/pages/user/AddUser";
import OrderDetail from "@/pages/order/OrderDetail";
import AddCategory from "@/pages/category/AddCategory";
import AddDiscount from "@/pages/discount/AddDiscount";
import AddSupplier from "@/pages/supplier/AddSupplier";
import RoleProtectedRoute from "@/components/RoleProtectedRoute";
import { Home } from "@/pages/dashboard";
import DashboardErrorBoundary from "@/components/DashboardErrorBoundary";

export function Dashboard() {
  const [controller, dispatch] = useMaterialTailwindController();
  const { darkMode } = controller;

  return (
    <div className="min-h-screen bg-canvas text-content-primary transition-colors duration-200 overflow-x-clip">
      <Sidenav routes={routes} />
      <Configurator />

      <div className="xl:pl-[300px] min-h-screen min-w-0 flex flex-col">
        <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-3.5 sm:py-5 flex-1 min-w-0 flex flex-col">
          <DashboardNavbar />
          <div className="flex-1 mt-3 min-w-0">
            <DashboardErrorBoundary>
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

                <Route path="/products/add" element={<AddProduct />} />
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
                <Route path="/users/create" element={<AddUser />} />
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

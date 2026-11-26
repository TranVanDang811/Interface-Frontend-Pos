import React, { useState, useEffect, useRef, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { fetchProducts } from "@/features/product/productThunks";
import { fetchCategories } from "@/features/category/categoryThunks";
import { fetchMyInfo } from "@/features/user/userThunks";
import { showAlert } from "@/features/alert/alertSlice";
import { fetchCurrentShift } from "@/features/shift/shiftThunks";
import AddCustomerPos from "@/pages/pos/AddCustomerPos";
import CurrentTimeBadge from "@/pages/pos/components/CurrentTimeBadge";
import ProductCard from "@/pages/pos/components/ProductCard";
import CategoryPills from "@/pages/pos/components/CategoryPills";
import HeldOrdersModal from "@/pages/pos/components/HeldOrdersModal";
import CartItemRow from "@/pages/pos/components/CartItemRow";
import ProductGridSkeleton from "@/pages/pos/components/ProductGridSkeleton";
import { ConfirmDialog } from "@/components/common";
import { usePosRealtime, usePosConnectionStatus } from "@/services/posRealtimeService";
import {
  addItem,
  changeQuantity,
  setQuantity,
  updateItemNote,
  removeItem,
  clearCart,
  setCart,
} from "@/features/posCart/posCartSlice";

import {
  MagnifyingGlassIcon,
  XMarkIcon,
  TrashIcon,
  ArrowsPointingOutIcon,
  ArrowsPointingInIcon,
  ShoppingBagIcon,
  DocumentMagnifyingGlassIcon,
  UserPlusIcon,
  ExclamationTriangleIcon,
  BookmarkIcon,
  ComputerDesktopIcon,
  BuildingStorefrontIcon,
  AdjustmentsHorizontalIcon,
} from "@heroicons/react/24/solid";

export default function POS() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const searchInputRef = useRef(null);
  const connectionStatus = usePosConnectionStatus();

  const { currentShift } = useSelector((state) => state.shift);
  const shiftCode =
    currentShift?.shiftCode ||
    sessionStorage.getItem("shiftCode") ||
    localStorage.getItem("shiftCode");

  const { currentUser } = useSelector((state) => state.user);
  const authUser = useSelector((state) => state.auth?.user);
  const user = currentUser || authUser;
  const userRoleNames =
    user?.roles?.map((r) => (typeof r === "string" ? r : r.name)?.toUpperCase()) || [];
  const hasDashboardAccess = userRoleNames.some(
    (r) => r === "ADMIN" || r === "MANAGE" || r === "ROLE_ADMIN" || r === "ROLE_MANAGE"
  );

  const { list: products = [], loading: productsLoading } = useSelector(
    (state) => state.product
  );
  const { list: categories = [], loading: categoriesLoading } = useSelector(
    (state) => state.category
  );
  const { items: order } = useSelector((state) => state.posCart);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileTab, setMobileTab] = useState("products"); // "products" | "cart"

  // Modal xác nhận xóa giỏ hàng
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Modal quản lý đơn tạm (Park / Hold orders)
  const [heldOrders, setHeldOrders] = useState(() => {
    try {
      const saved = localStorage.getItem("pos_held_orders");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showHeldModal, setShowHeldModal] = useState(false);

  // Modal thêm khách hàng mới trực tiếp tại quầy
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);

  // FULLSCREEN TOGGLE
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  // LOAD DATA
  useEffect(() => {
    dispatch(fetchProducts({ page: 1, size: 200 }));
    dispatch(fetchCategories({ page: 1, size: 50 }));
    dispatch(fetchMyInfo());
    dispatch(fetchCurrentShift());
  }, [dispatch]);

  // POS REAL-TIME LIVE SYNC (WebSocket / STOMP)
  usePosRealtime("PAYMENTS", () => {
    dispatch(fetchProducts({ page: 1, size: 200 }));
  });

  usePosRealtime("INVENTORY", () => {
    dispatch(fetchProducts({ page: 1, size: 200 }));
  });

  // HOTKEYS (F2: Search, F4: Checkout, F8: Clear, F9: Held orders)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "F2") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "F4") {
        e.preventDefault();
        handleCheckout();
      } else if (e.key === "F8" && order.length > 0) {
        e.preventDefault();
        setShowClearConfirm(true);
      } else if (e.key === "F9") {
        e.preventDefault();
        setShowHeldModal((prev) => !prev);
      } else if (e.key === "Escape") {
        setShowClearConfirm(false);
        setShowHeldModal(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [order, shiftCode]);

  // Lưu danh sách đơn tạm vào localStorage
  const saveHeldOrders = (newList) => {
    setHeldOrders(newList);
    localStorage.setItem("pos_held_orders", JSON.stringify(newList));
  };

  // Lọc sản phẩm
  const filteredProducts = useMemo(() => {
    return products
      ?.filter((p) => p.category?.name !== "INGREDIENT")
      ?.filter((p) => p.status !== "DISCONTINUED")
      ?.filter((p) => {
        const term = (search || "").trim().toLowerCase();
        if (!term) return true;
        const matchName = p.name && p.name.toLowerCase().includes(term);
        const matchCode =
          p.productCode && p.productCode.toLowerCase().includes(term);
        return matchName || matchCode;
      })
      ?.filter((p) =>
        selectedCategory ? p.category?.name === selectedCategory : true
      );
  }, [products, search, selectedCategory]);

  // Thêm món vào giỏ
  const handleAddItem = (product) => {
    if (product.stock <= 0 || product.status === "OUT_OF_STOCK") {
      dispatch(
        showAlert({
          message: `Sản phẩm "${product.name}" đã hết hàng!`,
          type: "orange",
        })
      );
      return;
    }
    dispatch(addItem(product));
  };

  // Đổi số lượng
  const handleQtyChange = (id, delta) => {
    dispatch(changeQuantity({ id, delta }));
  };

  // Nhập trực tiếp số lượng
  const handleDirectQty = (id, val) => {
    dispatch(setQuantity({ id, quantity: val }));
  };

  // Cập nhật ghi chú món pha chế (Ít đường, nhiều đá, nóng, mang đi...)
  const handleUpdateNote = (id, note) => {
    dispatch(updateItemNote({ id, note }));
  };

  // Xử lý quét mã vạch / gõ phím Enter trên ô tìm kiếm
  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const term = (search || "").trim().toLowerCase();
      if (!term) return;
      const exactMatch = products.find(
        (p) => p.productCode && p.productCode.toLowerCase() === term
      );
      if (exactMatch) {
        handleAddItem(exactMatch);
        setSearch("");
        return;
      }
      if (filteredProducts.length === 1) {
        handleAddItem(filteredProducts[0]);
        setSearch("");
      }
    }
  };

  // Xóa món khỏi giỏ
  const handleRemoveItem = (id) => {
    dispatch(removeItem(id));
  };

  // Tổng tiền
  const totalItemsCount = order.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = order.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // Xóa sạch giỏ hàng
  const handleConfirmClear = () => {
    dispatch(clearCart());
    setShowClearConfirm(false);
  };

  // Lưu đơn tạm (Hold bill)
  const handleHoldOrder = () => {
    if (order.length === 0) {
      dispatch(
        showAlert({
          message: "Giỏ hàng đang trống, không thể lưu đơn tạm!",
          type: "orange",
        })
      );
      return;
    }

    const newHold = {
      id: Date.now(),
      createdAt: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      items: order,
      subtotal,
    };

    saveHeldOrders([newHold, ...heldOrders]);
    dispatch(clearCart());
    dispatch(
      showAlert({
        message: `Đã lưu đơn tạm (${newHold.items.length} món)`,
        type: "green",
      })
    );
  };

  // Khôi phục đơn tạm
  const handleRestoreHeld = (held) => {
    if (order.length > 0) {
      const currentAsHold = {
        id: Date.now(),
        createdAt: new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        items: order,
        subtotal,
      };
      saveHeldOrders([
        currentAsHold,
        ...heldOrders.filter((h) => h.id !== held.id),
      ]);
    } else {
      saveHeldOrders(heldOrders.filter((h) => h.id !== held.id));
    }

    dispatch(setCart(held.items));
    setShowHeldModal(false);
    dispatch(
      showAlert({
        message: "Đã mở lại đơn tạm thành công!",
        type: "green",
      })
    );
  };

  // Xóa một đơn tạm
  const handleDeleteHeld = (heldId) => {
    saveHeldOrders(heldOrders.filter((h) => h.id !== heldId));
  };

  // Thanh toán
  const handleCheckout = () => {
    if (order.length === 0) {
      dispatch(
        showAlert({
          message: "Giỏ hàng đang trống. Vui lòng chọn món trước khi thanh toán!",
          type: "red",
        })
      );
      return;
    }

    if (!shiftCode) {
      dispatch(
        showAlert({
          message:
            "Chưa có ca làm việc đang mở. Vui lòng mở ca trước khi thanh toán!",
          type: "orange",
        })
      );
      navigate("/pos/open-shift");
      return;
    }

    navigate("/pos/payment", {
      state: {
        order,
        subtotal,
      },
    });
  };

  return (
    <div className="flex flex-col h-screen bg-canvas pb-11 select-none text-content-primary">
      {/* TOP BAR */}
      <header className="h-14 bg-brand-600 text-white flex items-center px-3 sm:px-6 gap-2 sm:gap-3.5 font-medium shadow-md flex-shrink-0 z-30 overflow-x-auto scrollbar-none">
        {/* Logo & Brand */}
        <div className="flex items-center gap-2.5 font-bold text-lg sm:text-xl tracking-tight mr-1 sm:mr-3 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-black flex items-center justify-center overflow-hidden border border-white/20 shadow-xs flex-shrink-0">
            <img
              src="/img/logo-ct.png"
              alt="DANGCAP POS"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="hidden sm:inline font-black tracking-wide">DANGCAP POS</span>
          <span className="sm:hidden font-black">POS</span>
        </div>

        {/* Nút quay lại Quản trị (Dành cho Admin/Quản lý) */}
        {hasDashboardAccess && (
          <button
            onClick={() => navigate("/dashboard/home")}
            className="hover:bg-brand-700 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 bg-brand-700/80 border border-brand-400/40 shadow-sm flex-shrink-0"
            title="Quay lại Bảng điều khiển Quản trị"
          >
            <ComputerDesktopIcon className="h-4 w-4 sm:h-5 sm:w-5 text-accent-300" />
            <span className="hidden md:inline">Quản trị</span>
          </button>
        )}

        {/* Trạng thái ca làm việc */}
        {shiftCode ? (
          <div
            onClick={() => navigate("/pos/settlement")}
            className="flex items-center gap-2 bg-brand-700 hover:bg-brand-800 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition border border-brand-400/40 shadow-sm flex-shrink-0"
            title="Nhấn để xem kết toán hoặc đóng ca"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="hidden sm:inline">Ca:</span> {shiftCode}
          </div>
        ) : (
          <div
            onClick={() => navigate("/pos/open-shift")}
            className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition shadow-sm flex-shrink-0"
            title="Chưa mở ca - Nhấn để mở ca ngay"
          >
            <ExclamationTriangleIcon className="h-4 w-4" />
            <span>Mở ca</span>
          </div>
        )}

        {/* Realtime Live Sync Status */}
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex-shrink-0 transition-colors ${
            connectionStatus?.connected
              ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/30"
              : "bg-amber-500/20 text-amber-200 border-amber-400/30"
          }`}
          title={connectionStatus?.connected ? "Hệ thống Realtime đang kết nối ổn định" : "Hệ thống Realtime đang tự động kết nối lại..."}
        >
          <span className={`w-2 h-2 rounded-full ${connectionStatus?.connected ? "bg-emerald-400" : "bg-amber-400 animate-pulse"}`} />
          <span className="hidden xl:inline">{connectionStatus?.connected ? "Realtime" : "Đang kết nối lại"}</span>
        </div>

        <div className="h-6 w-[1px] bg-brand-400/40 mx-1 hidden sm:block"></div>

        {/* Menu phím tắt nhanh */}
        <button
          onClick={() => navigate("/pos/manage")}
          className="hover:bg-brand-700/80 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-1.5"
          title="Quản lý ca & Hệ thống"
        >
          <AdjustmentsHorizontalIcon className="h-4 w-4 sm:h-5 sm:w-5" />
          <span className="hidden xl:inline">Quản lý ca</span>
        </button>

        <button
          onClick={() => setShowAddCustomerModal(true)}
          className="hover:bg-brand-700/80 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 cursor-pointer"
          title="Đăng ký nhanh khách hàng mới ngay tại quầy"
        >
          <UserPlusIcon className="h-4 w-4 sm:h-5 sm:w-5" />
          <span className="hidden lg:inline">Thêm khách</span>
        </button>

        <button
          onClick={() => navigate("/pos/reprint")}
          className="hover:bg-brand-700/80 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-1.5"
          title="Tra cứu danh sách đơn hàng đã bán & in lại hóa đơn"
        >
          <DocumentMagnifyingGlassIcon className="h-4 w-4 sm:h-5 sm:w-5" />
          <span className="hidden xl:inline">Tra cứu & In lại</span>
        </button>

        {/* Nút đơn tạm */}
        <button
          onClick={() => setShowHeldModal(true)}
          className="relative hover:bg-brand-700/80 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-1.5"
          title="Xem danh sách các đơn đang treo (F9)"
        >
          <BookmarkIcon className="h-4 w-4 sm:h-5 sm:w-5 text-amber-300" />
          <span className="hidden md:inline">Đơn tạm</span>
          {heldOrders.length > 0 && (
            <span className="bg-red-500 text-white text-[11px] font-black px-1.5 py-0.2 rounded-full">
              {heldOrders.length}
            </span>
          )}
        </button>

        {/* Fullscreen Toggle */}
        <button
          onClick={toggleFullscreen}
          className="ml-auto bg-brand-700 hover:bg-brand-800 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition border border-brand-500/40"
          title="Bật/Tắt toàn màn hình"
        >
          {isFullscreen ? (
            <>
              <ArrowsPointingInIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Thu nhỏ</span>
            </>
          ) : (
            <>
              <ArrowsPointingOutIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Toàn màn hình</span>
            </>
          )}
        </button>
      </header>

      {/* CẢNH BÁO CHƯA MỞ CA */}
      {!shiftCode && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-200 px-4 sm:px-6 py-2 text-xs sm:text-sm font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ExclamationTriangleIcon className="h-4 w-4 text-amber-600 flex-shrink-0" />
            <span>
              <strong>Cảnh báo:</strong> Bạn chưa mở ca làm việc. Doanh thu của đơn hàng này chưa được tính vào ca của bạn!
            </span>
          </div>
          <button
            onClick={() => navigate("/pos/open-shift")}
            className="bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-1 rounded-lg text-xs font-bold transition shadow-sm flex-shrink-0 ml-2"
          >
            Mở ca ngay
          </button>
        </div>
      )}

      {/* MOBILE / TABLET SWITCHER TABS (Chỉ xuất hiện khi màn hình < lg) */}
      <div className="lg:hidden flex border-b border-border bg-surface px-4 py-2 gap-2 flex-shrink-0">
        <button
          onClick={() => setMobileTab("products")}
          className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors flex items-center justify-center gap-2 ${mobileTab === "products"
              ? "bg-brand-600 text-white shadow-sm"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            }`}
        >
          <BuildingStorefrontIcon className="h-4 w-4" />
          <span>Sản phẩm ({filteredProducts.length})</span>
        </button>
        <button
          onClick={() => setMobileTab("cart")}
          className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors flex items-center justify-center gap-2 ${mobileTab === "cart"
              ? "bg-emerald-600 text-white shadow-sm"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            }`}
        >
          <ShoppingBagIcon className="h-4 w-4" />
          <span>
            Giỏ hàng ({totalItemsCount}) - {subtotal.toLocaleString()} đ
          </span>
        </button>
      </div>

      {/* MAIN LAYOUT */}
      <div className="flex flex-1 overflow-hidden">
        {/* PRODUCT AREA */}
        <div
          className={`flex-1 p-3 sm:p-5 flex flex-col overflow-hidden ${mobileTab === "cart" ? "hidden lg:flex" : "flex"
            }`}
        >
          {/* SEARCH BAR */}
          <div className="flex items-center gap-3 mb-3">
            <div className="relative flex-1">
              <MagnifyingGlassIcon className="h-5 w-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-content-muted" />
              <input
                ref={searchInputRef}
                placeholder="Tìm món theo tên hoặc mã SP... (Phím tắt F2, Enter chọn nhanh)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="w-full h-11 sm:h-12 pl-11 pr-24 bg-surface border border-border rounded-xl text-sm sm:text-base font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm transition-all text-content-primary placeholder:text-content-muted"
              />
              {search && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                  <span className="text-[11px] font-mono font-bold bg-canvas-subtle border border-border px-1.5 py-0.5 rounded text-content-muted">
                    {filteredProducts.length} món
                  </span>
                  <XMarkIcon
                    onClick={() => setSearch("")}
                    className="h-4 w-4 text-content-muted hover:text-red-500 cursor-pointer"
                  />
                </div>
              )}
            </div>
          </div>

          {/* CATEGORIES PILLS */}
          <CategoryPills
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            totalProductsCount={
              products.filter((p) => p.category?.name !== "INGREDIENT").length
            }
            loading={categoriesLoading}
          />

          {/* PRODUCT GRID */}
          <div className="flex-1 overflow-y-auto pr-1">
            {productsLoading && products.length === 0 ? (
              <ProductGridSkeleton count={10} />
            ) : filteredProducts.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-content-secondary">
                <ShoppingBagIcon className="h-16 w-16 mb-2 text-content-muted opacity-60" />
                <p className="text-base font-bold text-content-primary">
                  Không tìm thấy món phù hợp
                </p>
                <p className="text-xs sm:text-sm mt-1 text-content-secondary">
                  Thử tìm với từ khóa hoặc danh mục khác
                </p>
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="mt-3 px-3.5 py-1.5 bg-surface-elevated hover:bg-brand-50 border border-border text-brand-600 dark:text-accent-400 rounded-lg text-xs font-bold transition"
                  >
                    Xóa tìm kiếm
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3.5 sm:gap-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAdd={handleAddItem}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ORDER CART PANEL */}
        <div
          className={`w-full lg:w-[380px] xl:w-[420px] bg-surface shadow-xl flex flex-col border-l border-border flex-shrink-0 ${mobileTab === "products" ? "hidden lg:flex" : "flex"
            }`}
        >
          {/* CART HEADER */}
          <div className="p-4 border-b border-border flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40">
            <div>
              <div className="font-black text-base sm:text-lg text-content-primary flex items-center gap-2">
                <ShoppingBagIcon className="h-5 w-5 sm:h-6 sm:w-6 text-brand-600 dark:text-accent-400" />
                <span>Chi tiết đơn hàng</span>
              </div>
              <div className="text-xs sm:text-sm text-content-secondary mt-0.5">
                Tổng cộng: <strong className="text-content-primary font-bold">{totalItemsCount}</strong> món
              </div>
            </div>

            {/* Nút lưu đơn tạm */}
            <button
              onClick={handleHoldOrder}
              disabled={order.length === 0}
              className="px-3 py-1.5 text-xs sm:text-sm font-bold text-brand-600 dark:text-accent-400 border border-brand-300 dark:border-brand-500/40 rounded-lg hover:bg-brand-50 dark:hover:bg-brand-950/30 disabled:opacity-40 disabled:pointer-events-none transition flex items-center gap-1.5"
              title="Lưu đơn này để phục vụ khách khác trước (F9)"
            >
              <BookmarkIcon className="h-4 w-4" />
              <span>Treo đơn</span>
            </button>
          </div>

          {/* CART ITEMS LIST */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5 sm:space-y-3">
            {order.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-content-secondary text-center py-12">
                <ShoppingBagIcon className="h-16 w-16 mb-2.5 text-content-muted opacity-60" />
                <p className="text-base font-bold text-content-primary">
                  Giỏ hàng đang trống
                </p>
                <p className="text-xs sm:text-sm text-content-secondary mt-1 max-w-[240px]">
                  Bấm vào món bên trái hoặc gõ tìm kiếm để thêm vào đơn
                </p>
              </div>
            ) : (
              order.map((item) => (
                <CartItemRow
                  key={item.id}
                  item={item}
                  onQtyChange={handleQtyChange}
                  onDirectQty={handleDirectQty}
                  onRemove={handleRemoveItem}
                  onUpdateNote={handleUpdateNote}
                />
              ))
            )}
          </div>

          {/* CART FOOTER */}
          <div className="p-4 border-t border-border bg-surface">
            <div className="space-y-2 mb-3.5 text-xs sm:text-sm">
              <div className="flex justify-between text-content-secondary">
                <span>Số lượng món:</span>
                <span className="font-bold text-content-primary">
                  {totalItemsCount}
                </span>
              </div>
              <div className="flex justify-between text-content-secondary">
                <span>Tạm tính (Subtotal):</span>
                <span className="font-bold text-content-primary">
                  {subtotal.toLocaleString()} đ
                </span>
              </div>
              <div className="flex justify-between items-center pt-2.5 border-t border-dashed border-border">
                <span className="font-bold text-sm sm:text-base text-content-primary">
                  Tổng thanh toán:
                </span>
                <span className="text-xl sm:text-2xl font-black text-brand-600 dark:text-accent-400 tracking-tight">
                  {subtotal.toLocaleString()} đ
                </span>
              </div>
            </div>

            {/* Nút hành động */}
            <div className="space-y-2">
              <button
                onClick={handleCheckout}
                disabled={order.length === 0}
                style={{ backgroundColor: '#059669', color: '#ffffff' }}
                className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none text-white rounded-xl font-bold text-base shadow-lg shadow-emerald-700/20 transition flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span className="text-white font-bold">Thanh toán ngay (F4)</span>
                <span
                  style={{ backgroundColor: '#047857', color: '#ffffff' }}
                  className="text-sm bg-emerald-700/90 text-white px-2.5 py-1 rounded font-mono font-bold shadow-xs"
                >
                  {subtotal.toLocaleString()} đ
                </span>
              </button>

              <button
                onClick={() => setShowClearConfirm(true)}
                disabled={order.length === 0}
                className="w-full py-2 text-xs sm:text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 disabled:opacity-30 rounded-lg transition cursor-pointer"
              >
                Xóa sạch giỏ hàng (F8)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM STATUS BAR */}
      <footer
        style={{ backgroundColor: '#0f172a', color: '#cbd5e1' }}
        className="fixed bottom-0 left-0 w-full h-11 bg-slate-900 text-slate-300 flex items-center justify-between px-4 sm:px-6 text-xs sm:text-sm z-30 border-t border-slate-800 shadow-inner"
      >
        <CurrentTimeBadge />

        <div className="flex items-center gap-3 sm:gap-5">
          <div className="text-slate-400 text-xs hidden md:block">
            Phím tắt: <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 font-mono text-[11px] font-bold text-slate-300">F2</kbd> Tìm món |{" "}
            <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 font-mono text-[11px] font-bold text-slate-300">F4</kbd> Thanh toán |{" "}
            <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 font-mono text-[11px] font-bold text-slate-300">F8</kbd> Xóa giỏ |{" "}
            <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 font-mono text-[11px] font-bold text-slate-300">F9</kbd> Đơn tạm
          </div>

          <div className="h-4 w-[1px] bg-slate-700 hidden sm:block"></div>

          <div className="text-xs sm:text-sm">
            Thu ngân:{" "}
            <strong className="text-white font-semibold">
              {currentUser?.fullName || currentUser?.username || "Đang tải..."}
            </strong>{" "}
            <span className="hidden sm:inline">| Ca: </span>
            <strong className={shiftCode ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
              {shiftCode || "Chưa mở ca"}
            </strong>
          </div>
        </div>
      </footer>

      {/* MODAL XÁC NHẬN CLEAR GIỎ HÀNG */}
      <ConfirmDialog
        open={showClearConfirm}
        title="Xác nhận xóa giỏ hàng"
        message={`Bạn có chắc chắn muốn xóa tất cả ${totalItemsCount} món trong giỏ hàng hiện tại? Thao tác này không thể hoàn tác.`}
        confirmText="Đồng ý xóa"
        confirmColor="red"
        onConfirm={handleConfirmClear}
        onClose={() => setShowClearConfirm(false)}
      />

      {/* MODAL QUẢN LÝ ĐƠN TẠM (HOLD BILLS) */}
      <HeldOrdersModal
        open={showHeldModal}
        onClose={() => setShowHeldModal(false)}
        heldOrders={heldOrders}
        onRestore={handleRestoreHeld}
        onDelete={handleDeleteHeld}
      />

      {/* MODAL THÊM KHÁCH HÀNG NHANH TẠI QUẦY */}
      {showAddCustomerModal && (
        <AddCustomerPos
          isModal={true}
          onClose={() => setShowAddCustomerModal(false)}
          onSuccess={() => {
            setShowAddCustomerModal(false);
          }}
        />
      )}
    </div>
  );
}

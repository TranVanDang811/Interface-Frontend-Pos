import React, { useState, useEffect, useRef, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { fetchProducts } from "@/features/product/productThunks";
import { fetchCategories } from "@/features/category/categoryThunks";
import { fetchMyInfo } from "@/features/user/userThunks";
import { clearCustomer } from "@/features/user/userSlice";
import { showAlert } from "@/features/alert/alertSlice";
import { fetchCurrentShift } from "@/features/shift/shiftThunks";
import { clearShiftState } from "@/features/shift/shiftSlice";
import shiftAPI from "@/features/shift/shiftAPI";
import { logout } from "@/features/auth/authThunks";
import {
  getPosTerminalId,
  setPosTerminalId,
  getHeldOrdersStorageKey,
  KNOWN_POS_TERMINALS,
} from "@/utils/posTerminal";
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
    currentShift?.shiftCode || sessionStorage.getItem("shiftCode");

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
  const [terminalId, setTerminalId] = useState(() => getPosTerminalId());
  const [terminalConflict, setTerminalConflict] = useState("");
  const [acquiringTerminal, setAcquiringTerminal] = useState(true);

  // Modal xác nhận xóa giỏ hàng
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Modal quản lý đơn tạm (Park / Hold orders)
  const [heldOrders, setHeldOrders] = useState(() => {
    try {
      const activeTerm = getPosTerminalId();
      const key = getHeldOrdersStorageKey(activeTerm);
      const saved =
        localStorage.getItem(key) ||
        (activeTerm === "POS_1" ? localStorage.getItem("pos_held_orders") : null);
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
  }, [dispatch]);

  // CHIẾM QUYỀN QUẦY POS & DUY TRÌ HEARTBEAT
  useEffect(() => {
    let active = true;
    let heartbeatTimer = null;

    const acquireAndWatch = async () => {
      setAcquiringTerminal(true);
      try {
        await shiftAPI.acquireTerminal(terminalId);
        if (!active) return;
        setTerminalConflict("");
        setAcquiringTerminal(false);
        dispatch(fetchCurrentShift(terminalId));

        heartbeatTimer = setInterval(async () => {
          try {
            await shiftAPI.heartbeatTerminal(terminalId);
          } catch (hbErr) {
            if (!active) return;
            const hbMsg =
              hbErr?.response?.data?.message ||
              hbErr?.message ||
              "Phiên quầy POS đã bị thay thế hoặc hết hạn.";
            if (hbErr?.response?.status === 409 || hbErr?.response?.data?.code === 5019) {
              setTerminalConflict(hbMsg);
            }
          }
        }, 45000);
      } catch (err) {
        if (!active) return;
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          `Quầy ${terminalId} đang được tài khoản khác sử dụng.`;
        setTerminalConflict(msg);
        setAcquiringTerminal(false);
      }
    };

    acquireAndWatch();

    return () => {
      active = false;
      if (heartbeatTimer) clearInterval(heartbeatTimer);
    };
  }, [dispatch, terminalId]);

  const handleSwitchTerminal = async (nextTerminalId) => {
    if (!nextTerminalId || nextTerminalId === terminalId) return;
    if (shiftCode) {
      dispatch(
        showAlert({
          type: "orange",
          message: "Vui lòng kết toán đóng ca hiện tại trước khi chuyển sang quầy POS khác.",
        })
      );
      return;
    }
    try {
      await shiftAPI.releaseTerminal(terminalId);
    } catch {
      // Ignore release errors when switching away from an unowned terminal
    }
    const normalized = setPosTerminalId(nextTerminalId);
    dispatch(clearShiftState());
    setTerminalId(normalized);
  };

  const handleForceUnlockTerminal = async () => {
    try {
      await shiftAPI.forceUnlockTerminal(terminalId);
      dispatch(
        showAlert({
          type: "green",
          message: `Đã mở khóa ${terminalId}. Đang kết nối lại...`,
        })
      );
      setTerminalConflict("");
      await shiftAPI.acquireTerminal(terminalId);
      dispatch(fetchCurrentShift(terminalId));
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Không thể mở khóa quầy khi đang có ca làm việc mở.";
      dispatch(showAlert({ type: "red", message: msg }));
    }
  };

  // POS REAL-TIME LIVE SYNC (WebSocket / STOMP) — gộp burst nhiều sự kiện (PAYMENTS + N INVENTORY_UPDATED) thành 1 lượt fetch
  const productSyncTimerRef = useRef(null);
  const scheduleProductsSync = () => {
    if (productSyncTimerRef.current) {
      clearTimeout(productSyncTimerRef.current);
    }
    productSyncTimerRef.current = setTimeout(() => {
      productSyncTimerRef.current = null;
      dispatch(fetchProducts({ page: 1, size: 200 }));
    }, 600);
  };

  useEffect(() => {
    return () => {
      if (productSyncTimerRef.current) {
        clearTimeout(productSyncTimerRef.current);
      }
    };
  }, []);

  usePosRealtime("PAYMENTS", scheduleProductsSync);
  usePosRealtime("INVENTORY", scheduleProductsSync);

  // HOTKEYS (F2: Search, F4: Checkout, F8: Clear, F9: Held orders)
  const hotkeyActionsRef = useRef({ handleCheckout: null, orderLength: 0 });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowClearConfirm(false);
        setShowHeldModal(false);
        setShowAddCustomerModal(false);
        return;
      }
      if (showClearConfirm || showHeldModal || showAddCustomerModal) {
        return;
      }
      if (e.key === "F2") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "F4") {
        e.preventDefault();
        hotkeyActionsRef.current.handleCheckout?.();
      } else if (e.key === "F8" && hotkeyActionsRef.current.orderLength > 0) {
        e.preventDefault();
        setShowClearConfirm(true);
      } else if (e.key === "F9") {
        e.preventDefault();
        setShowHeldModal((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showClearConfirm, showHeldModal, showAddCustomerModal]);

  // Lưu danh sách đơn tạm theo quầy POS vào localStorage
  const saveHeldOrders = (newList) => {
    setHeldOrders(newList);
    localStorage.setItem(getHeldOrdersStorageKey(terminalId), JSON.stringify(newList));
  };

  useEffect(() => {
    try {
      const key = getHeldOrdersStorageKey(terminalId);
      const saved =
        localStorage.getItem(key) ||
        (terminalId === "POS_1" ? localStorage.getItem("pos_held_orders") : null);
      setHeldOrders(saved ? JSON.parse(saved) : []);
    } catch {
      setHeldOrders([]);
    }
  }, [terminalId]);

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
    const effectiveStock =
      product.productType === "PREPARED" && product.availableServings != null
        ? product.availableServings
        : product.stock;
    if ((effectiveStock ?? 0) <= 0 || product.status === "OUT_OF_STOCK") {
      dispatch(
        showAlert({
          message:
            product.productType === "PREPARED"
              ? `Món "${product.name}" hiện tạm hết nguyên liệu pha chế!`
              : `Sản phẩm "${product.name}" đã hết hàng!`,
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
    dispatch(clearCustomer());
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
    dispatch(clearCustomer());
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

  hotkeyActionsRef.current = { handleCheckout, orderLength: order.length };

  if (terminalConflict) {
    const alternateTerminal = KNOWN_POS_TERMINALS.find((t) => t.id !== terminalId) || {
      id: terminalId === "POS_1" ? "POS_2" : "POS_1",
      label: terminalId === "POS_1" ? "Quầy POS 2" : "Quầy POS 1",
    };

    return (
      <div className="min-h-screen min-h-[100dvh] bg-canvas text-content-primary flex items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-2xl bg-surface border border-rose-200 dark:border-rose-900/50 shadow-pos-modal p-6 sm:p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-red-600 flex items-center justify-center mx-auto">
            <ExclamationTriangleIcon className="w-9 h-9" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-content-primary">
              Quầy {terminalId === "POS_2" ? "POS 2" : "POS 1"} đang có người sử dụng
            </h2>
            <p className="text-sm text-content-secondary leading-relaxed">{terminalConflict}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => handleSwitchTerminal(alternateTerminal.id)}
              className="flex-1 px-4 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm transition cursor-pointer"
            >
              Chuyển sang {alternateTerminal.label}
            </button>
            {hasDashboardAccess && (
              <button
                type="button"
                onClick={handleForceUnlockTerminal}
                className="px-4 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm transition cursor-pointer"
              >
                Mở khóa quầy
              </button>
            )}
          </div>
          <div className="flex items-center justify-center gap-4 pt-1 text-xs font-semibold">
            {hasDashboardAccess && (
              <button
                type="button"
                onClick={() => navigate("/dashboard/home")}
                className="text-brand-600 hover:underline cursor-pointer"
              >
                Quay về Quản trị
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                await dispatch(logout());
                dispatch(clearShiftState());
                navigate("/auth/sign-in");
              }}
              className="text-red-600 hover:underline cursor-pointer"
            >
              Đăng xuất tài khoản
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen h-[100dvh] bg-canvas pb-11 select-none text-content-primary overflow-hidden">
      {/* TOP BAR */}
      <header className="min-h-[64px] py-2 bg-brand-600 text-white flex items-center px-3 sm:px-6 gap-2 sm:gap-2.5 font-medium border-b border-brand-700/80 flex-shrink-0 z-30 overflow-x-auto scrollbar-none">
        {/* Logo & Brand */}
        <div className="flex items-center gap-2.5 font-bold text-lg sm:text-xl tracking-tight mr-1 sm:mr-2 flex-shrink-0">
          <div className="w-9 h-9 rounded-xl bg-black flex items-center justify-center overflow-hidden border border-white/25 flex-shrink-0">
            <img
              src="/img/logo-ct.png"
              alt="DANGCAP POS"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="hidden sm:inline font-bold tracking-wide">DANGCAP POS</span>
          <span className="sm:hidden font-bold">POS</span>
        </div>

        {/* Nút quay lại Quản trị (Dành cho Admin/Quản lý) */}
        {hasDashboardAccess && (
          <button
            onClick={() => {
              if (!shiftCode) {
                shiftAPI.releaseTerminal(terminalId).catch(() => { });
              }
              navigate("/dashboard/home");
            }}
            className="h-11 px-3.5 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 bg-brand-700 hover:bg-brand-800 border border-white/15 flex-shrink-0 cursor-pointer"
            title="Quay lại Bảng điều khiển Quản trị"
          >
            <ComputerDesktopIcon className="h-5 w-5 text-accent-300" />
            <span className="hidden md:inline">Quản trị</span>
          </button>
        )}

        {/* Quầy POS hiện tại */}
        <button
          type="button"
          onClick={() => {
            if (!shiftCode) {
              handleSwitchTerminal(terminalId === "POS_1" ? "POS_2" : "POS_1");
            }
          }}
          className={`h-11 px-3.5 rounded-xl text-sm font-semibold border flex-shrink-0 transition-colors ${terminalId === "POS_2"
            ? "bg-accent-500/25 border-accent-300/60 text-white"
            : "bg-white/15 border-white/25 text-white"
            } ${!shiftCode ? "hover:bg-brand-700 cursor-pointer" : "cursor-default"}`}
          title={
            shiftCode
              ? `Đang khóa trên ${terminalId}`
              : "Nhấn để đổi nhanh giữa POS 1 và POS 2"
          }
        >
          {acquiringTerminal ? "..." : terminalId === "POS_2" ? "POS 2" : "POS 1"}
        </button>

        {/* Trạng thái ca làm việc */}
        {shiftCode ? (
          <button
            type="button"
            onClick={() => navigate("/pos/settlement")}
            className="h-11 flex items-center gap-2 bg-brand-700 hover:bg-brand-800 px-3.5 rounded-xl text-sm font-semibold cursor-pointer transition-colors border border-white/15 flex-shrink-0"
            title="Nhấn để xem kết toán hoặc đóng ca"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="hidden sm:inline">Ca:</span> {shiftCode}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate("/pos/open-shift")}
            className="h-11 flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 rounded-xl text-sm font-semibold cursor-pointer transition-colors flex-shrink-0 border border-amber-300/40"
            title="Chưa mở ca - Nhấn để mở ca ngay"
          >
            <ExclamationTriangleIcon className="h-5 w-5" />
            <span>Mở ca ({terminalId === "POS_2" ? "POS 2" : "POS 1"})</span>
          </button>
        )}

        {/* Realtime Live Sync Status */}
        <div
          className={`h-11 flex items-center gap-1.5 px-3 rounded-xl text-xs sm:text-sm font-medium border flex-shrink-0 transition-colors ${connectionStatus?.connected
            ? "bg-white/10 text-emerald-100 border-emerald-300/35"
            : "bg-amber-500/20 text-amber-100 border-amber-300/35"
            }`}
          title={connectionStatus?.connected ? "Hệ thống Realtime đang kết nối ổn định" : "Hệ thống Realtime đang tự động kết nối lại..."}
        >
          <span className={`w-2 h-2 rounded-full ${connectionStatus?.connected ? "bg-emerald-400" : "bg-amber-400"}`} />
          <span className="hidden xl:inline">{connectionStatus?.connected ? "Realtime" : "Đang kết nối lại"}</span>
        </div>

        <div className="h-6 w-[1px] bg-white/20 mx-0.5 hidden sm:block"></div>

        {/* Menu phím tắt nhanh */}
        <button
          onClick={() => navigate("/pos/manage")}
          className="h-11 bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 flex-shrink-0 whitespace-nowrap cursor-pointer"
          title="Quản lý ca & Hệ thống"
        >
          <AdjustmentsHorizontalIcon className="h-5 w-5" />
          <span className="hidden xl:inline">Quản lý ca</span>
        </button>

        <button
          onClick={() => setShowAddCustomerModal(true)}
          className="h-11 bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer flex-shrink-0 whitespace-nowrap"
          title="Đăng ký nhanh khách hàng mới ngay tại quầy"
        >
          <UserPlusIcon className="h-5 w-5" />
          <span className="hidden lg:inline">Thêm khách</span>
        </button>

        <button
          onClick={() => navigate("/pos/reprint")}
          className="h-11 bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 flex-shrink-0 whitespace-nowrap cursor-pointer"
          title="Tra cứu danh sách đơn hàng đã bán & in lại hóa đơn"
        >
          <DocumentMagnifyingGlassIcon className="h-5 w-5" />
          <span className="hidden xl:inline">Tra cứu & In lại</span>
        </button>

        {/* Nút đơn tạm */}
        <button
          onClick={() => setShowHeldModal(true)}
          className="h-11 relative bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 flex-shrink-0 whitespace-nowrap cursor-pointer"
          title="Xem danh sách các đơn đang treo (F9)"
        >
          <BookmarkIcon className="h-5 w-5 text-accent-300" />
          <span className="hidden md:inline">Đơn tạm</span>
          {heldOrders.length > 0 && (
            <span className="bg-rose-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
              {heldOrders.length}
            </span>
          )}
        </button>

        {/* Fullscreen Toggle + Đăng xuất nhanh */}
        <div className="ml-auto flex items-center gap-2 flex-shrink-0">
          <button
            onClick={toggleFullscreen}
            className="h-11 bg-brand-700 hover:bg-brand-800 px-3.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors border border-white/15 flex-shrink-0 whitespace-nowrap cursor-pointer"
            title="Bật/Tắt toàn màn hình"
          >
            {isFullscreen ? (
              <>
                <ArrowsPointingInIcon className="h-5 w-5" />
                <span className="hidden sm:inline">Thu nhỏ</span>
              </>
            ) : (
              <>
                <ArrowsPointingOutIcon className="h-5 w-5" />
                <span className="hidden sm:inline">Toàn màn hình</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={async () => {
              await dispatch(logout());
              dispatch(clearShiftState());
              navigate("/auth/sign-in");
            }}
            className="h-11 bg-rose-600 hover:bg-rose-700 text-white px-4 rounded-xl text-sm font-semibold transition-colors border border-rose-400/30 flex-shrink-0 whitespace-nowrap cursor-pointer"
            title="Đăng xuất tài khoản khỏi quầy POS (giữ ca đang mở cho nhân viên tiếp theo)"
          >
            Đăng xuất
          </button>
        </div>
      </header>

      {/* CẢNH BÁO CHƯA MỞ CA */}
      {!shiftCode && (
        <div className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 px-3 sm:px-6 py-2.5 text-sm font-bold flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <ExclamationTriangleIcon className="h-5 w-5 text-amber-600 flex-shrink-0" />
            <span className="leading-snug">
              <strong>Cảnh báo:</strong> Bạn chưa mở ca làm việc. Doanh thu của đơn hàng này chưa được tính vào ca của bạn!
            </span>
          </div>
          <button
            onClick={() => navigate("/pos/open-shift")}
            className="h-10 bg-amber-600 hover:bg-amber-700 text-white px-5 rounded-xl text-sm font-extrabold transition shadow-sm flex-shrink-0 cursor-pointer"
          >
            Mở ca ngay
          </button>
        </div>
      )}

      {/* MOBILE / TABLET SWITCHER TABS (Chỉ xuất hiện khi màn hình < lg) */}
      <div className="lg:hidden flex border-b border-border bg-surface px-2.5 sm:px-4 py-2.5 gap-2.5 flex-shrink-0">
        <button
          onClick={() => setMobileTab("products")}
          className={`flex-1 min-w-0 h-12 px-3 text-sm font-extrabold rounded-xl transition-colors flex items-center justify-center gap-2 ${mobileTab === "products"
            ? "bg-brand-600 text-white shadow-sm"
            : "bg-canvas-subtle dark:bg-surface-elevated text-content-secondary hover:text-content-primary border border-border"
            }`}
        >
          <BuildingStorefrontIcon className="h-5 w-5 flex-shrink-0" />
          <span className="truncate">Sản phẩm ({filteredProducts.length})</span>
        </button>
        <button
          onClick={() => setMobileTab("cart")}
          className={`flex-1 min-w-0 h-12 px-3 text-sm font-extrabold rounded-xl transition-colors flex items-center justify-center gap-2 ${mobileTab === "cart"
            ? "bg-emerald-600 text-white shadow-sm"
            : "bg-canvas-subtle dark:bg-surface-elevated text-content-secondary hover:text-content-primary border border-border"
            }`}
        >
          <ShoppingBagIcon className="h-5 w-5 flex-shrink-0" />
          <span className="truncate">
            Giỏ ({totalItemsCount}) • {subtotal.toLocaleString()}đ
          </span>
        </button>
      </div>

      {/* MAIN LAYOUT */}
      <div className="flex flex-1 min-h-0 min-w-0 overflow-hidden">
        {/* PRODUCT AREA */}
        <div
          className={`flex-1 min-w-0 min-h-0 p-3 sm:p-5 flex flex-col overflow-hidden ${mobileTab === "cart" ? "hidden lg:flex" : "flex"
            }`}
        >
          {/* SEARCH BAR */}
          <div className="flex items-center gap-3 mb-3.5">
            <div className="relative flex-1 min-w-0">
              <MagnifyingGlassIcon className="h-5 w-5 sm:h-6 sm:w-6 absolute left-4 top-1/2 -translate-y-1/2 text-content-muted" />
              <input
                ref={searchInputRef}
                placeholder="Tìm món theo tên hoặc mã SP... (F2)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className={`w-full h-12 sm:h-14 pl-12 ${search ? "pr-28" : "pr-4"} bg-surface border-2 border-border-strong rounded-2xl text-base font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 shadow-sm transition-all text-content-primary placeholder:text-content-muted`}
              />
              {search && (
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-canvas-subtle border border-border px-2 py-1 rounded-lg text-content-secondary">
                    {filteredProducts.length} món
                  </span>
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="w-9 h-9 flex items-center justify-center rounded-xl bg-canvas-subtle hover:bg-red-50 dark:hover:bg-red-950/40 text-content-muted hover:text-red-500 transition cursor-pointer"
                    title="Xóa tìm kiếm"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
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
          className={`w-full lg:w-[350px] xl:w-[410px] 2xl:w-[450px] min-h-0 bg-surface shadow-xl flex flex-col lg:border-l border-border flex-shrink-0 ${mobileTab === "products" ? "hidden lg:flex" : "flex"
            }`}
        >
          {/* CART HEADER */}
          <div className="p-3 sm:p-4 border-b border-border flex items-center justify-between gap-2 bg-canvas-subtle/70">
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
              className="h-11 px-4 text-sm font-extrabold text-brand-700 dark:text-accent-300 bg-surface dark:bg-[#382D25] border-2 border-brand-400/60 dark:border-brand-500/50 rounded-xl hover:bg-brand-50 dark:hover:bg-[#46382E] disabled:opacity-40 disabled:pointer-events-none transition flex items-center gap-2 cursor-pointer shadow-xs"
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
            <div className="space-y-2.5">
              <button
                onClick={handleCheckout}
                disabled={order.length === 0}
                className="w-full h-14 sm:h-[60px] bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] disabled:opacity-45 disabled:pointer-events-none text-white rounded-2xl font-extrabold text-base sm:text-lg shadow-lg shadow-emerald-700/25 transition flex items-center justify-center gap-3 cursor-pointer"
              >
                <span className="text-white font-extrabold">Thanh toán ngay (F4)</span>
                <span className="text-sm sm:text-base bg-emerald-800/80 text-white px-3 py-1 rounded-xl font-mono font-extrabold shadow-xs">
                  {subtotal.toLocaleString()} đ
                </span>
              </button>

              <button
                onClick={() => setShowClearConfirm(true)}
                disabled={order.length === 0}
                className="w-full h-11 text-sm font-bold text-red-600 dark:text-red-400 bg-red-50/60 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-950/40 border border-red-200 dark:border-red-900/50 disabled:opacity-35 disabled:pointer-events-none rounded-xl transition cursor-pointer"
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
        className="fixed bottom-0 left-0 w-full h-11 bg-slate-900 text-slate-300 flex items-center justify-between gap-2 px-3 sm:px-6 text-xs sm:text-sm z-30 border-t border-slate-800 shadow-inner"
      >
        <div className="flex-shrink-0">
          <CurrentTimeBadge />
        </div>

        <div className="flex items-center gap-2 sm:gap-5 min-w-0">
          <div className="text-slate-400 text-xs hidden lg:block whitespace-nowrap">
            Phím tắt: <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 font-mono text-xs font-semibold text-slate-300">F2</kbd> Tìm món |{" "}
            <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 font-mono text-xs font-semibold text-slate-300">F4</kbd> Thanh toán |{" "}
            <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 font-mono text-xs font-semibold text-slate-300">F8</kbd> Xóa giỏ |{" "}
            <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 font-mono text-xs font-semibold text-slate-300">F9</kbd> Đơn tạm
          </div>

          <div className="h-4 w-[1px] bg-slate-700 hidden lg:block"></div>

          <div className="text-xs md:text-sm truncate min-w-0">
            <span className="hidden sm:inline">Thu ngân: </span>
            <strong className="text-white font-semibold">
              {currentUser?.fullName || currentUser?.username || "Đang tải..."}
            </strong>{" "}
            <span>| </span>
            <span className="hidden sm:inline">Ca: </span>
            <strong className={shiftCode ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
              {shiftCode || "Chưa mở ca"}
            </strong>
            {currentShift?.openedByName &&
              currentUser?.fullName &&
              currentShift.openedByName !== currentUser.fullName && (
                <span className="hidden md:inline text-slate-400 text-xs">
                  {" "}(Mở ca: {currentShift.openedByName})
                </span>
              )}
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

import {
  Card,
  CardBody,
  Typography,
  Chip,
  Button,
} from "@material-tailwind/react";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { fetchUserById, changePassword } from "@/features/user/userThunks";
import { showAlert } from "@/features/alert/alertSlice";
import paymentAPI from "@/features/payment/paymentAPI";
import { formatDateTime } from "@/utils/dateFormat";
import {
  ShoppingBagIcon,
  CurrencyDollarIcon,
  SparklesIcon,
  CalendarDaysIcon,
  ArrowLeftIcon,
  EyeIcon,
  KeyIcon,
} from "@heroicons/react/24/solid";

export default function UserDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { selectedUser, loading } = useSelector((state) => state.user);
  const currentUser = useSelector((state) => state.auth.user);

  const isAdmin = currentUser?.roles?.some(
    (r) =>
      (typeof r === "string" ? r : r.name)?.toUpperCase() === "ADMIN" ||
      (typeof r === "string" ? r : r.name)?.toUpperCase() === "ROLE_ADMIN"
  );

  const isAdminOrManager = currentUser?.roles?.some((r) => {
    const roleName = (typeof r === "string" ? r : r.name)?.toUpperCase();
    return (
      roleName === "ADMIN" ||
      roleName === "ROLE_ADMIN" ||
      roleName === "MANAGE" ||
      roleName === "ROLE_MANAGE"
    );
  });

  const isTargetManageOrEmployee = selectedUser?.roles?.some((r) => {
    const rName = (typeof r === "string" ? r : r.name)?.toUpperCase();
    return (
      rName === "MANAGE" ||
      rName === "EMPLOYEE" ||
      rName === "ROLE_MANAGE" ||
      rName === "ROLE_EMPLOYEE"
    );
  });

  // State đổi mật khẩu nhân sự bởi Admin
  const [resetModal, setResetModal] = useState({
    open: false,
    newPassword: "",
    confirmPassword: "",
    loading: false,
    error: "",
  });

  const handleConfirmResetPassword = async (e) => {
    e?.preventDefault();
    const { newPassword, confirmPassword } = resetModal;

    if (!newPassword || newPassword.trim().length < 6) {
      setResetModal((prev) => ({
        ...prev,
        error: "Mật khẩu mới phải có tối thiểu 6 ký tự",
      }));
      return;
    }

    if (newPassword !== confirmPassword) {
      setResetModal((prev) => ({
        ...prev,
        error: "Mật khẩu xác nhận không trùng khớp",
      }));
      return;
    }

    setResetModal((prev) => ({ ...prev, loading: true, error: "" }));

    try {
      const result = await dispatch(
        changePassword({
          id: selectedUser.id,
          data: {
            newPassword: newPassword.trim(),
          },
        })
      );

      if (changePassword.fulfilled.match(result)) {
        dispatch(
          showAlert({
            type: "green",
            message: `Đã đổi mật khẩu thành công cho nhân sự ${selectedUser.fullName || selectedUser.username}!`,
          })
        );
        setResetModal({
          open: false,
          newPassword: "",
          confirmPassword: "",
          loading: false,
          error: "",
        });
      } else {
        const errorMsg =
          result.payload?.message ||
          result.error?.message ||
          "Không thể đổi mật khẩu cho nhân sự này";
        setResetModal((prev) => ({
          ...prev,
          loading: false,
          error: errorMsg,
        }));
      }
    } catch (err) {
      setResetModal((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Đã xảy ra lỗi khi đổi mật khẩu",
      }));
    }
  };

  // Customer stats & purchase history state
  const [customerStats, setCustomerStats] = useState(null);
  const [customerPayments, setCustomerPayments] = useState([]);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Loyalty transaction history & manual point adjustment (Admin/Manager)
  const [loyaltyTxList, setLoyaltyTxList] = useState([]);
  const [loyaltyPage, setLoyaltyPage] = useState(1);
  const [loyaltyTotalPages, setLoyaltyTotalPages] = useState(1);
  const [loyaltyLoading, setLoyaltyLoading] = useState(false);
  const [adjustModal, setAdjustModal] = useState({
    open: false,
    mode: "REVOKE", // REVOKE | ADD
    points: "",
    reason: "",
    loading: false,
    error: "",
  });

  useEffect(() => {
    dispatch(fetchUserById(id));
  }, [id, dispatch]);

  const isCustomer = selectedUser?.roles?.some(
    (r) => r.name === "CUSTOMER"
  );

  // Load customer stats, payments and loyalty transactions
  useEffect(() => {
    if (isCustomer && id) {
      loadCustomerStats();
      loadCustomerPayments(1);
      loadLoyaltyTransactions(1);
    }
  }, [isCustomer, id]);

  const loadCustomerStats = async () => {
    try {
      const res = await paymentAPI.getCustomerStats(id);
      setCustomerStats(res.result || res);
    } catch (e) {
      console.error("Failed to load customer stats:", e);
    }
  };

  const loadCustomerPayments = async (page = 1) => {
    try {
      setHistoryLoading(true);
      const res = await paymentAPI.getCustomerPayments(id, page, 5);
      const data = res.result || res;
      setCustomerPayments(data.content || []);
      setHistoryPage(page);
      setHistoryTotalPages(data.totalPages || 1);
    } catch (e) {
      console.error("Failed to load customer payments:", e);
    } finally {
      setHistoryLoading(false);
    }
  };

  const loadLoyaltyTransactions = async (page = 1) => {
    try {
      setLoyaltyLoading(true);
      const res = await paymentAPI.getLoyaltyTransactions(id, page, 5);
      const data = res.result || res;
      setLoyaltyTxList(data.content || []);
      setLoyaltyPage(page);
      setLoyaltyTotalPages(data.totalPages || 1);
    } catch (e) {
      console.error("Failed to load loyalty transactions:", e);
    } finally {
      setLoyaltyLoading(false);
    }
  };

  const handleConfirmAdjustPoints = async (e) => {
    e?.preventDefault();
    const rawPts = parseInt(adjustModal.points, 10);
    if (!rawPts || rawPts <= 0) {
      setAdjustModal((prev) => ({
        ...prev,
        error: "Vui lòng nhập số điểm lớn hơn 0",
      }));
      return;
    }
    if (!adjustModal.reason.trim()) {
      setAdjustModal((prev) => ({
        ...prev,
        error: "Vui lòng nhập lý do điều chỉnh hoặc thu hồi điểm",
      }));
      return;
    }

    const currentBalance =
      customerStats?.loyaltyPoints ?? selectedUser?.customerProfile?.loyaltyPoints ?? 0;
    const pointsChange = adjustModal.mode === "REVOKE" ? -rawPts : rawPts;
    if (currentBalance + pointsChange < 0) {
      setAdjustModal((prev) => ({
        ...prev,
        error: `Số điểm thu hồi không thể vượt quá số dư hiện tại (${currentBalance.toLocaleString()} điểm)`,
      }));
      return;
    }

    setAdjustModal((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const res = await paymentAPI.adjustLoyaltyPoints(id, {
        pointsChange,
        reason: adjustModal.reason.trim(),
      });
      const updatedStats = res.result || res;
      if (updatedStats) {
        setCustomerStats(updatedStats);
      }
      dispatch(fetchUserById(id));
      loadLoyaltyTransactions(1);
      dispatch(
        showAlert({
          type: "green",
          message:
            pointsChange < 0
              ? `Đã thu hồi ${Math.abs(pointsChange).toLocaleString()} điểm thành công!`
              : `Đã cộng bù ${pointsChange.toLocaleString()} điểm thành công!`,
        })
      );
      setAdjustModal({
        open: false,
        mode: "REVOKE",
        points: "",
        reason: "",
        loading: false,
        error: "",
      });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Điều chỉnh điểm thất bại, vui lòng thử lại";
      setAdjustModal((prev) => ({
        ...prev,
        loading: false,
        error: msg,
      }));
    }
  };

  if (loading || !selectedUser) {
    return (
      <div className="p-16 text-center text-gray-500 flex flex-col items-center gap-3">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent"></div>
        <Typography variant="h6">Đang tải thông tin người dùng...</Typography>
      </div>
    );
  }

  const isActive = String(selectedUser.status || "").toUpperCase() === "ACTIVE";

  const getMethodBadge = (method) => {
    switch (method) {
      case "CASH":
        return <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">Tiền mặt</span>;
      case "CREDIT_CARD":
        return <span className="text-xs font-semibold px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">Thẻ</span>;
      case "MOMO":
        return <span className="text-xs font-semibold px-2 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-200">MoMo</span>;
      case "BANK_TRANSFER":
        return <span className="text-xs font-semibold px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">Chuyển khoản</span>;
      default:
        return <span className="text-xs font-semibold px-2 py-0.5 rounded bg-gray-100 text-gray-700">{method || "Khác"}</span>;
    }
  };

  return (
    <div className="mt-4 sm:mt-8 mb-8 flex justify-center sm:px-4">
      <Card className="w-full max-w-5xl rounded-xl border border-border bg-surface shadow-none">
        <CardBody className="p-4 sm:p-6 md:p-8">
          {/* Header */}
          <div className="flex flex-wrap justify-between items-center pb-5 sm:pb-6 border-b border-border gap-4">
            <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
              <button
                onClick={() => navigate(-1)}
                className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 transition shrink-0"
                title="Quay lại"
              >
                <ArrowLeftIcon className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <Typography variant="h4" className="font-bold text-gray-900 text-lg sm:text-2xl break-words">
                  {selectedUser.fullName || selectedUser.username}
                </Typography>
                <Typography variant="small" className="text-gray-500 text-xs mt-0.5 break-all">
                  ID: {selectedUser.id} • Ngày tạo: {new Date(selectedUser.createdAt).toLocaleDateString("vi-VN")}
                </Typography>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Chip
                value={isActive ? "Đang hoạt động" : "Tạm khóa"}
                color={isActive ? "green" : "blue-gray"}
                size="sm"
                className="font-semibold"
              />
              {selectedUser.roles?.map((r) => (
                <span
                  key={r.name}
                  className={`px-3 py-1 rounded-full text-xs font-medium border ${r.name === "ADMIN"
                    ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800/40"
                    : r.name === "MANAGE"
                      ? "bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-950/30 dark:text-accent-300 dark:border-brand-700/40"
                      : "bg-canvas-subtle text-content-primary border-border"
                    }`}
                >
                  {r.name === "CUSTOMER" ? "KHÁCH HÀNG" : r.name}
                </span>
              ))}
            </div>
          </div>

          {/* ================= NẾU LÀ KHÁCH HÀNG ================= */}
          {isCustomer && (
            <div className="mt-6 space-y-6">
              {/* THẺ TÓM TẮT CHI TIÊU & HOẠT ĐỘNG */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-surface border border-border p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <Typography variant="small" className="text-xs text-content-muted font-medium">
                      Tổng Đơn Đã Mua
                    </Typography>
                    <Typography variant="h4" className="font-bold text-content-heading mt-1">
                      {customerStats?.totalOrders ?? 0}
                    </Typography>
                    <Typography variant="small" className="text-xs text-content-secondary mt-0.5">
                      Đơn hàng hoàn tất
                    </Typography>
                  </div>
                  <div className="w-9 h-9 bg-canvas-subtle border border-border text-brand-700 dark:text-accent-300 rounded-lg flex items-center justify-center shrink-0">
                    <ShoppingBagIcon className="h-5 w-5" />
                  </div>
                </div>

                <div className="bg-surface border border-border p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <Typography variant="small" className="text-xs text-content-muted font-medium">
                      Tổng Chi Tiêu
                    </Typography>
                    <Typography variant="h5" className="font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                      {(customerStats?.totalSpent ?? 0).toLocaleString("vi-VN")} đ
                    </Typography>
                    <Typography variant="small" className="text-xs text-content-secondary mt-0.5">
                      Doanh thu từ khách
                    </Typography>
                  </div>
                  <div className="w-9 h-9 bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400 rounded-lg flex items-center justify-center shrink-0">
                    <CurrencyDollarIcon className="h-5 w-5" />
                  </div>
                </div>

                <div className="bg-surface border border-border p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <Typography variant="small" className="text-xs text-content-muted font-medium">
                      Điểm Tích Lũy
                    </Typography>
                    <Typography variant="h4" className="font-bold text-content-heading mt-1">
                      {(customerStats?.loyaltyPoints ?? selectedUser.customerProfile?.loyaltyPoints ?? 0).toLocaleString()}
                    </Typography>
                    <Typography variant="small" className="text-xs text-amber-600 dark:text-amber-400 mt-0.5 font-medium">
                      Hạng: {customerStats?.membershipLevel ?? selectedUser.customerProfile?.membershipLevel ?? "NONE"}
                    </Typography>
                  </div>
                  <div className="w-9 h-9 bg-amber-50 border border-amber-200 dark:bg-amber-950/30 dark:border-amber-800/40 text-amber-600 dark:text-amber-400 rounded-lg flex items-center justify-center shrink-0">
                    <SparklesIcon className="h-5 w-5" />
                  </div>
                </div>

                {isAdminOrManager && (
                  <div className="sm:col-span-2 lg:col-span-4 flex items-center justify-between flex-wrap gap-2 bg-canvas-subtle/60 border border-border rounded-xl px-4 py-2.5">
                    <span className="text-xs text-content-secondary">
                      Quản trị viên / Quản lý có thể thu hồi điểm tích nhầm, gian lận hoặc cộng bù điểm cho tài khoản này.
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAdjustModal({
                          open: true,
                          mode: "REVOKE",
                          points: "",
                          reason: "",
                          loading: false,
                          error: "",
                        })
                      }
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition cursor-pointer"
                    >
                      Thu hồi / Điều chỉnh điểm
                    </button>
                  </div>
                )}

                <div className="bg-surface border border-border p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <Typography variant="small" className="text-xs text-content-muted font-medium">
                      Lần Mua Gần Nhất
                    </Typography>
                    <Typography variant="small" className="font-semibold text-content-heading mt-1 line-clamp-1">
                      {customerStats?.lastPurchaseDate ? formatDateTime(customerStats.lastPurchaseDate) : "Chưa có đơn"}
                    </Typography>
                    <Typography variant="small" className="text-xs text-content-secondary mt-0.5">
                      SĐT: {selectedUser.phone || "—"}
                    </Typography>
                  </div>
                  <div className="w-9 h-9 bg-canvas-subtle border border-border text-content-secondary rounded-lg flex items-center justify-center shrink-0">
                    <CalendarDaysIcon className="h-5 w-5" />
                  </div>
                </div>
              </div>

              {/* BẢNG LỊCH SỬ MUA HÀNG CHI TIẾT */}
              <div className="border border-border rounded-xl overflow-hidden bg-surface">
                <div className="bg-canvas-subtle/60 p-4 border-b border-border flex justify-between items-center">
                  <div>
                    <Typography variant="h6" className="font-bold text-gray-800">
                      Lịch Sử Đơn Hàng & Mua Sắm
                    </Typography>
                    <Typography variant="small" className="text-gray-500 text-xs">
                      Toàn bộ hóa đơn thanh toán của khách hàng tại quầy thu ngân POS
                    </Typography>
                  </div>
                  <Button
                    size="sm"
                    variant="text"
                    onClick={() => loadCustomerPayments(historyPage)}
                    className="text-xs text-brand-600 hover:text-brand-700"
                  >
                    Làm mới
                  </Button>
                </div>

                <div className="overflow-x-auto">
                  {historyLoading ? (
                    <div className="p-8 text-center text-gray-500">
                      <Typography variant="small">Đang tải lịch sử giao dịch...</Typography>
                    </div>
                  ) : customerPayments.length === 0 ? (
                    <div className="p-10 text-center text-content-secondary">
                      <ShoppingBagIcon className="h-10 w-10 mx-auto text-content-muted mb-2 opacity-60" />
                      <Typography variant="small" className="font-medium text-content-secondary">
                        Khách hàng này chưa phát sinh đơn hàng nào
                      </Typography>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[700px]">
                        <thead className="bg-canvas-subtle/80 border-b border-border">
                          <tr>
                            <th className="py-3 px-4 font-semibold text-content-secondary text-xs">Mã đơn / Mã GD</th>
                            <th className="py-3 px-4 font-semibold text-content-secondary text-xs">Thời gian</th>
                            <th className="py-3 px-4 font-semibold text-content-secondary text-xs">Phương thức</th>
                            <th className="py-3 px-4 font-semibold text-content-secondary text-xs text-right">Tổng tiền</th>
                            <th className="py-3 px-4 font-semibold text-content-secondary text-xs text-center">Điểm tích / Dùng</th>
                            <th className="py-3 px-4 font-semibold text-content-secondary text-xs text-center">Trạng thái</th>
                            <th className="py-3 px-4 font-semibold text-content-secondary text-xs text-center">Chi tiết</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {customerPayments.map((p) => (
                            <tr key={p.id} className="hover:bg-blue-gray-50/50 transition">
                              <td className="py-3 px-4 font-bold text-brand-700 font-mono">
                                {p.transactionId || (p.orderId ? p.orderId.substring(0, 8) + "..." : "—")}
                              </td>

                              <td className="py-3 px-4 text-gray-600">
                                {formatDateTime(p.paymentDate)}
                              </td>

                              <td className="py-3 px-4">
                                {getMethodBadge(p.method)}
                              </td>

                              <td className="py-3 px-4 font-bold text-emerald-600 text-right">
                                {Number(p.amount || 0).toLocaleString("vi-VN")} đ
                              </td>

                              <td className="py-3 px-4 text-center">
                                <span className="text-emerald-600 font-semibold">+{p.earnedPoints || 0}</span>
                                {p.usedPoints > 0 && (
                                  <span className="text-amber-600 font-semibold ml-1.5">(-{p.usedPoints})</span>
                                )}
                              </td>

                              <td className="py-3 px-4 text-center">
                                <Chip
                                  value={p.status === "SUCCESS" ? "Thành công" : p.status === "REFUNDED" ? "Đã hoàn" : p.status}
                                  color={p.status === "SUCCESS" ? "green" : "red"}
                                  size="sm"
                                  className="font-semibold text-[10px] w-fit mx-auto"
                                />
                              </td>

                              <td className="py-3 px-4 text-center">
                                {p.orderId ? (
                                  <Button
                                    size="sm"
                                    variant="text"
                                    className="p-1 text-brand-600 hover:bg-brand-50"
                                    onClick={() => navigate(`/dashboard/orders/${p.orderId}`)}
                                    title="Xem hóa đơn chi tiết"
                                  >
                                    <EyeIcon className="h-4 w-4" />
                                  </Button>
                                ) : (
                                  "—"
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Phân trang lịch sử đơn */}
                {historyTotalPages > 1 && (
                  <div className="flex justify-end gap-2 p-3 bg-gray-50 border-t border-gray-100">
                    <Button
                      size="sm"
                      variant="outlined"
                      disabled={historyPage <= 1}
                      onClick={() => loadCustomerPayments(historyPage - 1)}
                      className="px-3 py-1 text-xs"
                    >
                      Trước
                    </Button>
                    <span className="text-xs text-gray-600 flex items-center px-2">
                      Trang {historyPage} / {historyTotalPages}
                    </span>
                    <Button
                      size="sm"
                      variant="outlined"
                      disabled={historyPage >= historyTotalPages}
                      onClick={() => loadCustomerPayments(historyPage + 1)}
                      className="px-3 py-1 text-xs"
                    >
                      Sau
                    </Button>
                  </div>
                )}
              </div>

              {/* BẢNG BIẾN ĐỘNG ĐIỂM TÍCH LŨY */}
              <div className="border border-border rounded-xl overflow-hidden bg-surface">
                <div className="bg-canvas-subtle/60 p-4 border-b border-border flex justify-between items-center">
                  <div>
                    <Typography variant="h6" className="font-bold text-gray-800">
                      Lịch Sử Biến Động Điểm
                    </Typography>
                    <Typography variant="small" className="text-gray-500 text-xs">
                      Theo dõi tích điểm (EARN), đổi điểm (REDEEM), hoàn điểm (REFUND) và thu hồi/điều chỉnh (ADJUSTMENT)
                    </Typography>
                  </div>
                  <Button
                    size="sm"
                    variant="text"
                    onClick={() => loadLoyaltyTransactions(loyaltyPage)}
                    className="text-xs text-brand-600 hover:text-brand-700"
                  >
                    Làm mới
                  </Button>
                </div>

                <div className="overflow-x-auto">
                  {loyaltyLoading ? (
                    <div className="p-6 text-center text-gray-500">
                      <Typography variant="small">Đang tải lịch sử điểm...</Typography>
                    </div>
                  ) : loyaltyTxList.length === 0 ? (
                    <div className="p-8 text-center text-content-secondary">
                      <Typography variant="small">Chưa có giao dịch điểm tích lũy nào</Typography>
                    </div>
                  ) : (
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-border bg-canvas-subtle/40 text-xs text-content-muted uppercase">
                          <th className="py-2.5 px-4">Thời gian</th>
                          <th className="py-2.5 px-4">Loại</th>
                          <th className="py-2.5 px-4">Biến động</th>
                          <th className="py-2.5 px-4">Số dư sau</th>
                          <th className="py-2.5 px-4">Ghi chú / Lý do</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border text-xs">
                        {loyaltyTxList.map((tx) => (
                          <tr key={tx.id} className="hover:bg-canvas-subtle/40">
                            <td className="py-2.5 px-4 text-content-secondary whitespace-nowrap">
                              {tx.createdAt ? formatDateTime(tx.createdAt) : "—"}
                            </td>
                            <td className="py-2.5 px-4">
                              <span
                                className={`px-2 py-0.5 rounded font-semibold ${
                                  tx.transactionType === "ADJUSTMENT"
                                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                                    : tx.transactionType === "REDEEM"
                                    ? "bg-sky-50 text-sky-700 border border-sky-200"
                                    : tx.transactionType === "REFUND"
                                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                }`}
                              >
                                {tx.transactionType}
                              </span>
                            </td>
                            <td
                              className={`py-2.5 px-4 font-mono font-bold ${
                                tx.pointsChange >= 0 ? "text-emerald-600" : "text-rose-600"
                              }`}
                            >
                              {tx.pointsChange > 0 ? `+${tx.pointsChange.toLocaleString()}` : tx.pointsChange.toLocaleString()} điểm
                            </td>
                            <td className="py-2.5 px-4 font-mono text-content-primary">
                              {(tx.balanceAfter ?? 0).toLocaleString()} điểm
                            </td>
                            <td className="py-2.5 px-4 text-content-secondary">
                              {tx.note || "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {loyaltyTotalPages > 1 && (
                  <div className="p-3 bg-canvas-subtle/60 border-t border-border flex justify-center gap-2">
                    <Button
                      size="sm"
                      variant="outlined"
                      disabled={loyaltyPage <= 1}
                      onClick={() => loadLoyaltyTransactions(loyaltyPage - 1)}
                      className="px-3 py-1 text-xs"
                    >
                      Trước
                    </Button>
                    <span className="text-xs text-gray-600 flex items-center px-2">
                      Trang {loyaltyPage} / {loyaltyTotalPages}
                    </span>
                    <Button
                      size="sm"
                      variant="outlined"
                      disabled={loyaltyPage >= loyaltyTotalPages}
                      onClick={() => loadLoyaltyTransactions(loyaltyPage + 1)}
                      className="px-3 py-1 text-xs"
                    >
                      Sau
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= NẾU LÀ NHÂN VIÊN (STAFF) ================= */}
          {(!isCustomer || selectedUser.employeeProfile || isTargetManageOrEmployee) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <InfoItem label="Tên đăng nhập (Username)" value={selectedUser.username} />
              <InfoItem label="Email" value={selectedUser.email || "—"} />
              <InfoItem label="Số điện thoại" value={selectedUser.phone || "—"} />
              <InfoItem label="Ngày tạo" value={formatDateTime(selectedUser.createdAt)} />

              {selectedUser.employeeProfile && (
                <>
                  <InfoItem label="Chức vụ (Position)" value={selectedUser.employeeProfile.position || "—"} />
                  <InfoItem
                    label="Lương cơ bản (Salary)"
                    value={
                      selectedUser.employeeProfile.salary
                        ? Number(selectedUser.employeeProfile.salary).toLocaleString("vi-VN") + " đ"
                        : "—"
                    }
                  />
                  <InfoItem label="Ca làm việc (Shift)" value={selectedUser.employeeProfile.shift || "—"} />
                  <InfoItem label="Ngày vào làm (Hire Date)" value={selectedUser.employeeProfile.hireDate || "—"} />
                </>
              )}
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex justify-end items-center gap-3 mt-8 pt-4 border-t border-gray-100">
            <Button variant="outlined" color="gray" onClick={() => navigate(-1)}>
              Quay lại
            </Button>

            {isAdmin && isTargetManageOrEmployee && (
              <Button
                color="amber"
                className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
                onClick={() =>
                  setResetModal({
                    open: true,
                    newPassword: "",
                    confirmPassword: "",
                    loading: false,
                    error: "",
                  })
                }
              >
                <KeyIcon className="h-4 w-4" />
                <span>Đổi mật khẩu nhân sự</span>
              </Button>
            )}
          </div>
        </CardBody>
      </Card>

      {/* MODAL THU HỒI / ĐIỀU CHỈNH ĐIỂM TÍCH LŨY */}
      {adjustModal.open && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md shadow-2xl border border-gray-200 dark:border-slate-700 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between bg-amber-50 dark:bg-amber-950/30">
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  Thu hồi / Điều chỉnh điểm thành viên
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {selectedUser.fullName || selectedUser.username} • Hiện có{" "}
                  <strong>
                    {(customerStats?.loyaltyPoints ?? selectedUser.customerProfile?.loyaltyPoints ?? 0).toLocaleString()}
                  </strong>{" "}
                  điểm
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAdjustModal((prev) => ({ ...prev, open: false }))}
                className="text-gray-500 hover:text-gray-800 text-xs font-bold px-2 py-1"
              >
                Đóng
              </button>
            </div>

            <form onSubmit={handleConfirmAdjustPoints} className="p-5 space-y-4">
              {adjustModal.error && (
                <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium">
                  {adjustModal.error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustModal((prev) => ({ ...prev, mode: "REVOKE", error: "" }))}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    adjustModal.mode === "REVOKE"
                      ? "bg-rose-600 text-white border-rose-600"
                      : "bg-gray-50 text-gray-700 border-gray-200"
                  }`}
                >
                  Thu hồi điểm (Trừ)
                </button>
                <button
                  type="button"
                  onClick={() => setAdjustModal((prev) => ({ ...prev, mode: "ADD", error: "" }))}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    adjustModal.mode === "ADD"
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-gray-50 text-gray-700 border-gray-200"
                  }`}
                >
                  Cộng bù điểm
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Số điểm {adjustModal.mode === "REVOKE" ? "thu hồi" : "cộng bù"} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  placeholder="Ví dụ: 500"
                  value={adjustModal.points}
                  onChange={(e) =>
                    setAdjustModal((prev) => ({
                      ...prev,
                      points: e.target.value.replace(/\D/g, ""),
                      error: "",
                    }))
                  }
                  disabled={adjustModal.loading}
                  className="w-full h-10 px-3.5 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Lý do (lưu nhật ký kiểm toán) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  maxLength={200}
                  placeholder="VD: Thu hồi điểm tích hộ khách vãng lai ca tối..."
                  value={adjustModal.reason}
                  onChange={(e) =>
                    setAdjustModal((prev) => ({ ...prev, reason: e.target.value, error: "" }))
                  }
                  disabled={adjustModal.loading}
                  className="w-full p-3 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outlined"
                  color="gray"
                  size="sm"
                  className="flex-1 rounded-xl text-xs normal-case font-semibold"
                  onClick={() => setAdjustModal((prev) => ({ ...prev, open: false }))}
                  disabled={adjustModal.loading}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className={`flex-1 text-white rounded-xl text-xs normal-case font-bold ${
                    adjustModal.mode === "REVOKE"
                      ? "bg-rose-600 hover:bg-rose-700"
                      : "bg-emerald-600 hover:bg-emerald-700"
                  }`}
                  disabled={adjustModal.loading}
                >
                  {adjustModal.loading ? "Đang lưu..." : "Xác nhận điều chỉnh"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ADMIN ĐỔI MẬT KHẨU NHÂN SỰ TRONG DETAIL */}
      {resetModal.open && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-2xl shadow-pos-modal border border-border max-w-md w-full p-6 animate-fade-in text-content-primary">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-lg">
                  <KeyIcon className="w-5 h-5" />
                </div>
                <div>
                  <Typography variant="h6" className="font-semibold text-content-heading">
                    Đổi Mật Khẩu Nhân Sự
                  </Typography>
                  <p className="text-xs text-content-muted">
                    Quyền Admin: Cấp mật khẩu mới cho @{selectedUser.username}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setResetModal({
                    open: false,
                    newPassword: "",
                    confirmPassword: "",
                    loading: false,
                    error: "",
                  })
                }
                className="text-gray-400 hover:text-gray-700 text-xl leading-none"
              >
                ✕
              </button>
            </div>

            <div className="mb-4 text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-3 rounded-xl border border-amber-200 dark:border-amber-800/60 leading-relaxed">
              ⚠️ <strong>Lưu ý:</strong> Sau khi đổi mật khẩu, nhân sự này sẽ bị đăng xuất khỏi tất cả phiên làm việc hiện tại và phải dùng mật khẩu mới để đăng nhập.
            </div>

            {resetModal.error && (
              <div className="mb-4 text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200 dark:border-rose-900/60">
                {resetModal.error}
              </div>
            )}

            <form onSubmit={handleConfirmResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Mật khẩu mới (Tối thiểu 6 ký tự) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  autoFocus
                  placeholder="Nhập mật khẩu mới..."
                  value={resetModal.newPassword}
                  onChange={(e) =>
                    setResetModal((prev) => ({
                      ...prev,
                      newPassword: e.target.value,
                      error: "",
                    }))
                  }
                  disabled={resetModal.loading}
                  className="w-full h-10 px-3.5 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Xác nhận lại mật khẩu mới <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  placeholder="Nhập lại mật khẩu mới..."
                  value={resetModal.confirmPassword}
                  onChange={(e) =>
                    setResetModal((prev) => ({
                      ...prev,
                      confirmPassword: e.target.value,
                      error: "",
                    }))
                  }
                  disabled={resetModal.loading}
                  className="w-full h-10 px-3.5 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500 transition"
                />
              </div>

              <div className="flex gap-2.5 pt-3 border-t border-gray-100 dark:border-slate-800">
                <Button
                  type="button"
                  variant="outlined"
                  color="gray"
                  size="sm"
                  className="flex-1 rounded-xl text-xs normal-case font-semibold"
                  onClick={() =>
                    setResetModal({
                      open: false,
                      newPassword: "",
                      confirmPassword: "",
                      loading: false,
                      error: "",
                    })
                  }
                  disabled={resetModal.loading}
                >
                  Hủy bỏ
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="flex-1 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs normal-case font-bold shadow-sm transition"
                  disabled={resetModal.loading}
                >
                  {resetModal.loading ? "Đang xử lý..." : "Đổi mật khẩu"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* Reusable Component */
function InfoItem({ label, value }) {
  return (
    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
      <Typography variant="small" className="text-gray-500 text-xs mb-1 font-medium">
        {label}
      </Typography>
      <div className="text-sm font-semibold text-gray-800">
        {value}
      </div>
    </div>
  );
}

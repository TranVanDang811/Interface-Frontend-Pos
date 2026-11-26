import {
  Card,
  CardBody,
  Typography,
  Chip,
  Button,
} from "@material-tailwind/react";

import { useDispatch, useSelector } from "react-redux";
import { fetchUsers, searchUsers, createUser } from "@/features/user/userThunks";
import { showAlert } from "@/features/alert/alertSlice";
import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  XMarkIcon,
  UserPlusIcon,
  FunnelIcon,
  ArrowPathIcon,
  ShoppingBagIcon,
  SparklesIcon,
  UserGroupIcon,
  MagnifyingGlassIcon,
  StarIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/solid";
import { formatDate } from "@/utils/dateUtils";
import Pagination from "@/utils/Pagination";
import { PageHeader, StatusBadge, EmptyState, TableSkeleton, StatCard } from "@/components/common";

export function Customers() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [keyword, setKeyword] = useState("");
  const [membershipFilter, setMembershipFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const pageSize = 10;

  // Add customer modal state
  const [openAddModal, setOpenAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    loyaltyPoints: "0",
    membershipLevel: "NONE",
  });
  const [submittingAdd, setSubmittingAdd] = useState(false);

  const { list, loading, page, totalPages, totalElements } = useSelector(
    (state) => state.user
  );

  // ================= LOAD FIRST =================
  useEffect(() => {
    loadCustomers(1);
  }, [dispatch]);

  const loadCustomers = (pageIndex = 1) => {
    const key = keyword.trim();
    if (key) {
      dispatch(
        searchUsers({
          keyword: key,
          page: pageIndex,
          size: pageSize,
          roleName: "CUSTOMER",
          roles: ["CUSTOMER"],
        })
      );
    } else {
      dispatch(
        fetchUsers({
          page: pageIndex,
          size: pageSize,
          roles: ["CUSTOMER"],
        })
      );
    }
  };

  const handlePageChange = (newPage) => {
    loadCustomers(newPage);
  };

  const handleSearch = (e) => {
    e?.preventDefault();
    loadCustomers(1);
  };

  const handleClearSearch = () => {
    setKeyword("");
    setMembershipFilter("");
    setStatusFilter("");
    dispatch(
      fetchUsers({
        page: 1,
        size: pageSize,
        roles: ["CUSTOMER"],
      })
    );
  };

  // ================= HANDLE ADD CUSTOMER =================
  const handleAddCustomerSubmit = async () => {
    if (!addForm.fullName.trim()) {
      dispatch(showAlert({ message: "Vui lòng nhập họ và tên khách hàng", type: "amber" }));
      return;
    }
    if (!addForm.phone.trim()) {
      dispatch(showAlert({ message: "Vui lòng nhập số điện thoại", type: "amber" }));
      return;
    }

    setSubmittingAdd(true);

    const payload = {
      username: addForm.phone.trim(),
      password: "Customer@" + addForm.phone.trim().slice(-4),
      email: addForm.email?.trim() || null,
      fullName: addForm.fullName.trim(),
      phone: addForm.phone.trim(),
      status: "ACTIVE",
      roles: ["CUSTOMER"],
      customerProfile: {
        loyaltyPoints: Number(addForm.loyaltyPoints) || 0,
        membershipLevel: addForm.membershipLevel || "NONE",
      },
    };

    try {
      const res = await dispatch(createUser(payload));
      if (createUser.fulfilled.match(res)) {
        dispatch(
          showAlert({
            message: "Tạo khách hàng mới thành công!",
            type: "green",
          })
        );
        setOpenAddModal(false);
        setAddForm({
          fullName: "",
          phone: "",
          email: "",
          loyaltyPoints: "0",
          membershipLevel: "NONE",
        });
        loadCustomers(1);
      } else {
        dispatch(showAlert({ message: res.payload?.message || "Số điện thoại đã tồn tại trong hệ thống", type: "red" }));
      }
    } catch (e) {
      dispatch(showAlert({ message: "Có lỗi xảy ra khi tạo khách hàng", type: "red" }));
    } finally {
      setSubmittingAdd(false);
    }
  };

  // Lọc client-side cho membership hoặc status
  const filteredList = useMemo(() => {
    return (list || []).filter((user) => {
      if (membershipFilter) {
        const level = (user.customerProfile?.membershipLevel || "NONE").toUpperCase();
        if (level !== membershipFilter.toUpperCase()) return false;
      }
      if (statusFilter) {
        const s = String(user.status || "").toUpperCase();
        if (s !== statusFilter.toUpperCase()) return false;
      }
      return true;
    });
  }, [list, membershipFilter, statusFilter]);

  // Quick Stats
  const customerStats = useMemo(() => {
    const rawList = list || [];
    const vipCount = rawList.filter((u) => {
      const l = (u.customerProfile?.membershipLevel || "NONE").toUpperCase();
      return l !== "NONE";
    }).length;

    const totalPoints = rawList.reduce((sum, u) => sum + (u.customerProfile?.loyaltyPoints || 0), 0);
    const activeCount = rawList.filter((u) => (u.status || "ACTIVE") === "ACTIVE").length;

    return {
      total: totalElements || rawList.length,
      active: activeCount,
      vip: vipCount,
      points: totalPoints,
    };
  }, [list, totalElements]);

  const getMembershipBadge = (level) => {
    const l = (level || "NONE").toUpperCase();
    switch (l) {
      case "PLATINUM":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 border border-purple-300 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800">
            <SparklesIcon className="h-3 w-3 text-purple-600" /> Platinum
          </span>
        );
      case "GOLD":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800">
            <StarIcon className="h-3 w-3 text-amber-600" /> Gold
          </span>
        );
      case "SILVER":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 border border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
            Silver
          </span>
        );
      case "BRONZE":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-900 border border-orange-300 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800">
            Bronze
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-surface-elevated text-content-secondary border border-border">
            Thường
          </span>
        );
    }
  };

  return (
    <div className="mt-4 mb-8 flex flex-col gap-6 select-none">
      {/* PAGE HEADER */}
      <PageHeader
        icon={UserGroupIcon}
        title="Lịch Sử & Quản Lý Khách Hàng (Customers History)"
        subtitle="Theo dõi danh sách hội viên, tích lũy điểm thưởng, phân hạng VIP và tra cứu lịch sử mua sắm"
        breadcrumbs={[{ label: "Khách hàng" }]}
        action={
          <Button
            size="sm"
            className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 active:scale-95 text-white shadow-sm font-bold rounded-xl text-xs py-2.5 px-4 transition"
            onClick={() => setOpenAddModal(true)}
          >
            <UserPlusIcon className="h-4 w-4" />
            <span>+ Thêm Khách Hàng Mới</span>
          </Button>
        }
      />

      {/* QUICK STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Tổng Số Khách Hàng"
          value={customerStats.total.toLocaleString()}
          subtitle="Hội viên đăng ký tài khoản"
          icon={UserGroupIcon}
          iconColor="brand"
          badge="Tổng hội viên"
          badgeColor="brand"
        />

        <StatCard
          title="Đang Hoạt Động"
          value={customerStats.active.toLocaleString()}
          subtitle="Hội viên có thể mua sắm"
          icon={CheckCircleIcon}
          iconColor="emerald"
          badge="Hoạt động"
          badgeColor="emerald"
        />

        <StatCard
          title="Thành Viên VIP"
          value={customerStats.vip.toLocaleString()}
          subtitle="Hạng Bạc / Vàng / Bạch Kim"
          icon={SparklesIcon}
          iconColor="amber"
          badge="VIP Club"
          badgeColor="amber"
        />

        <StatCard
          title="Điểm Thưởng Tích Lũy"
          value={`${customerStats.points.toLocaleString()} điểm`}
          subtitle="Sẵn sàng quy đổi tại quầy POS"
          icon={ShieldCheckIcon}
          iconColor="purple"
          badge="Loyalty"
          badgeColor="purple"
        />
      </div>

      {/* FILTER & TABLE CARD */}
      <Card className="border border-border bg-surface shadow-pos-card rounded-2xl overflow-hidden">
        {/* BỘ LỌC TÌM KIẾM */}
        <div className="p-4 sm:p-5 border-b border-border bg-canvas-subtle/70 flex flex-wrap items-end gap-3">
          <div className="flex flex-col flex-1 min-w-[220px]">
            <label className="text-xs font-bold text-content-secondary mb-1">
              Tìm kiếm khách hàng
            </label>
            <div className="relative">
              <MagnifyingGlassIcon className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-content-muted" />
              <input
                type="text"
                placeholder="Nhập tên hoặc số điện thoại..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                }}
                className="w-full h-10 pl-10 pr-9 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary transition"
              />
              {keyword && (
                <XMarkIcon
                  onClick={handleClearSearch}
                  className="h-4 w-4 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-content-muted hover:text-red-500"
                />
              )}
            </div>
          </div>

          {/* Lọc theo hạng thành viên */}
          <div className="flex flex-col min-w-[160px]">
            <label className="text-xs font-bold text-content-secondary mb-1">
              Hạng thành viên
            </label>
            <select
              value={membershipFilter}
              onChange={(e) => setMembershipFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
            >
              <option value="">Tất cả hạng</option>
              <option value="NONE">Khách thường</option>
              <option value="BRONZE">Bronze (Đồng)</option>
              <option value="SILVER">Silver (Bạc)</option>
              <option value="GOLD">Gold (Vàng)</option>
              <option value="PLATINUM">Platinum (Bạch Kim)</option>
            </select>
          </div>

          {/* Lọc theo trạng thái */}
          <div className="flex flex-col min-w-[150px]">
            <label className="text-xs font-bold text-content-secondary mb-1">
              Trạng thái
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="ACTIVE">Đang hoạt động</option>
              <option value="INACTIVE">Tạm khóa</option>
            </select>
          </div>

          <Button
            size="sm"
            className="h-10 px-4 flex items-center gap-1.5 font-bold text-xs bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-sm"
            onClick={handleSearch}
          >
            <MagnifyingGlassIcon className="h-4 w-4" />
            <span>Tìm kiếm</span>
          </Button>

          <Button
            size="sm"
            variant="outlined"
            className="h-10 px-3.5 flex items-center gap-1 text-xs font-semibold border-border rounded-xl text-content-secondary hover:text-content-primary"
            onClick={handleClearSearch}
          >
            <ArrowPathIcon className="h-3.5 w-3.5" />
            <span>Làm mới</span>
          </Button>
        </div>

        {/* TABLE */}
        <CardBody className="overflow-x-auto px-0 pt-0 pb-2">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] table-auto text-left">
              <thead>
                <tr className="bg-canvas-subtle/80 border-b border-border">
                  {[
                    "Khách hàng",
                    "Trạng thái",
                    "Điểm tích lũy",
                    "Hạng thành viên",
                    "Ngày đăng ký",
                    "Thao tác",
                  ].map((el) => (
                    <th
                      key={el}
                      className="py-3.5 px-5 text-[11px] font-bold uppercase text-content-secondary tracking-wider"
                    >
                      {el}
                    </th>
                  ))}
                </tr>
              </thead>

              {loading ? (
                <TableSkeleton rows={pageSize} cols={6} />
              ) : !filteredList || filteredList.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={6} className="p-8">
                      <EmptyState
                        icon={UserGroupIcon}
                        title="Không tìm thấy khách hàng nào"
                        description="Hãy thử thay đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc phân hạng thành viên."
                        actionText="Đặt lại bộ lọc"
                        onAction={handleClearSearch}
                      />
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody className="divide-y divide-border">
                  {filteredList.map((user) => {
                    const isActive = String(user.status || "").toUpperCase() === "ACTIVE";

                    return (
                      <tr
                        key={user.id}
                        className="hover:bg-brand-50/30 dark:hover:bg-surface-elevated transition-colors"
                      >
                        {/* KHÁCH HÀNG */}
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-accent-400 flex items-center justify-center font-black text-sm border border-brand-200/50 dark:border-brand-900/40">
                              {(user.fullName || "K").charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-content-primary">
                                {user.fullName || "Chưa đặt tên"}
                              </p>
                              <p className="text-xs font-mono text-brand-600 dark:text-accent-400 font-semibold">
                                {user.phone || "—"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* STATUS */}
                        <td className="py-3.5 px-5">
                          <StatusBadge status={isActive ? "ACTIVE" : "INACTIVE"} />
                        </td>

                        {/* POINT */}
                        <td className="py-3.5 px-5">
                          <span className="font-mono font-black text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900/60 px-2.5 py-1 rounded-lg">
                            {(user.customerProfile?.loyaltyPoints || 0).toLocaleString()} điểm
                          </span>
                        </td>

                        {/* MEMBERSHIP */}
                        <td className="py-3.5 px-5">
                          {getMembershipBadge(user.customerProfile?.membershipLevel)}
                        </td>

                        {/* CREATED */}
                        <td className="py-3.5 px-5">
                          <p className="text-xs text-content-secondary font-medium">
                            {formatDate(user.createdAt)}
                          </p>
                        </td>

                        {/* ACTION */}
                        <td className="py-3.5 px-5">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/dashboard/customers-history/${user.id}`)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-brand-600 dark:text-accent-400 bg-brand-50 dark:bg-brand-950/40 hover:bg-brand-100 dark:hover:bg-brand-900/50 border border-brand-200/50 dark:border-brand-900/40 rounded-xl transition"
                            title="Xem hồ sơ và lịch sử đơn hàng của khách"
                          >
                            <ShoppingBagIcon className="h-3.5 w-3.5" />
                            <span>Lịch sử mua hàng</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              )}
            </table>
          </div>

          {/* PAGINATION */}
          {!loading && filteredList && filteredList.length > 0 && (
            <div className="border-t border-border py-3.5 px-5 flex items-center justify-between flex-wrap gap-3">
              <div className="text-xs text-content-secondary">
                Trang <span className="font-bold text-content-primary">{page + 1}</span> / {totalPages || 1}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </CardBody>
      </Card>

      {/* ================= MODAL THÊM KHÁCH HÀNG MỚI ================= */}
      {openAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4">
          <div className="bg-surface rounded-2xl sm:rounded-3xl shadow-pos-modal max-w-md w-full max-h-[92vh] flex flex-col p-4 sm:p-6 border border-border animate-fadeIn">
            <div className="flex justify-between items-center pb-3 border-b border-border">
              <div>
                <Typography variant="h6" className="font-black text-content-primary">
                  Thêm Khách Hàng Mới
                </Typography>
                <Typography variant="small" className="text-content-secondary text-xs">
                  Tạo tài khoản hội viên để tích điểm và áp dụng ưu đãi tại quầy
                </Typography>
              </div>
              <button
                onClick={() => setOpenAddModal(false)}
                className="text-content-muted hover:text-content-primary p-1 rounded-lg transition"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3.5 py-4 text-xs sm:text-sm overflow-y-auto flex-1 pr-1">
              <div>
                <label className="block text-xs font-bold text-content-secondary mb-1">
                  Họ và tên *
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Nguyễn Văn A"
                  value={addForm.fullName}
                  onChange={(e) => setAddForm({ ...addForm, fullName: e.target.value })}
                  className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-content-secondary mb-1">
                  Số điện thoại *
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: 0987654321"
                  value={addForm.phone}
                  onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                  className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-content-secondary mb-1">
                  Email (tùy chọn)
                </label>
                <input
                  type="email"
                  placeholder="khachhang@example.com"
                  value={addForm.email}
                  onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                  className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-content-secondary mb-1">
                    Điểm ban đầu
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={addForm.loyaltyPoints}
                    onChange={(e) => setAddForm({ ...addForm, loyaltyPoints: e.target.value })}
                    className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-content-secondary mb-1">
                    Hạng thành viên
                  </label>
                  <select
                    value={addForm.membershipLevel}
                    onChange={(e) => setAddForm({ ...addForm, membershipLevel: e.target.value })}
                    className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary"
                  >
                    <option value="NONE">Thường</option>
                    <option value="BRONZE">Bronze</option>
                    <option value="SILVER">Silver</option>
                    <option value="GOLD">Gold</option>
                    <option value="PLATINUM">Platinum</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-border shrink-0">
              <Button
                variant="outlined"
                color="blue-gray"
                size="sm"
                onClick={() => setOpenAddModal(false)}
                disabled={submittingAdd}
                className="rounded-xl border-border text-xs normal-case font-semibold"
              >
                Hủy bỏ
              </Button>
              <Button
                size="sm"
                onClick={handleAddCustomerSubmit}
                disabled={submittingAdd}
                className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs normal-case font-bold shadow-pos-action"
              >
                {submittingAdd ? "Đang tạo..." : "+ Tạo Khách Hàng"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Customers;

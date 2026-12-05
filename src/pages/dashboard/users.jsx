import React, { useEffect, useState, useMemo } from "react";
import {
  Card,
  CardBody,
  Typography,
  Button,
} from "@material-tailwind/react";
import { useDispatch, useSelector } from "react-redux";
import {
  changePassword,
  changeUserStatus,
  deleteUser,
  fetchUsers,
  searchUsers,
} from "@/features/user/userThunks";
import { showAlert } from "@/features/alert/alertSlice";
import { useNavigate } from "react-router-dom";
import {
  TrashIcon,
  XMarkIcon,
  UserGroupIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  ShieldCheckIcon,
  UserCircleIcon,
  ClockIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  EyeIcon,
  KeyIcon,
} from "@heroicons/react/24/solid";
import Pagination from "@/utils/Pagination";
import { formatDateTime } from "@/utils/dateFormat";
import {
  ConfirmDialog,
  StatusBadge,
  EmptyState,
  PageHeader,
  StatCard,
  TableSkeleton,
} from "@/components/common";

export function Users() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [keyword, setKeyword] = useState("");
  const [selectedRole, setSelectedRole] = useState("ALL");
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: "",
    message: "",
    confirmColor: "red",
    confirmText: "Xác nhận",
    onConfirm: null,
  });

  const isAdmin = user?.roles?.some(
    (r) =>
      (typeof r === "string" ? r : r.name)?.toUpperCase() === "ADMIN" ||
      (typeof r === "string" ? r : r.name)?.toUpperCase() === "ROLE_ADMIN"
  );

  const isAdminOrManager = user?.roles?.some(
    (role) =>
      (typeof role === "string" ? role : role.name)?.toUpperCase() === "ADMIN" ||
      (typeof role === "string" ? role : role.name)?.toUpperCase() === "MANAGE" ||
      (typeof role === "string" ? role : role.name)?.toUpperCase() === "ROLE_ADMIN" ||
      (typeof role === "string" ? role : role.name)?.toUpperCase() === "ROLE_MANAGE"
  );

  // State cho Modal Admin Đổi Mật Khẩu
  const [resetPasswordModal, setResetPasswordModal] = useState({
    open: false,
    user: null,
    newPassword: "",
    confirmPassword: "",
    loading: false,
    error: "",
  });

  const handleOpenResetPassword = (targetUser) => {
    setResetPasswordModal({
      open: true,
      user: targetUser,
      newPassword: "",
      confirmPassword: "",
      loading: false,
      error: "",
    });
  };

  const handleCloseResetPassword = () => {
    setResetPasswordModal({
      open: false,
      user: null,
      newPassword: "",
      confirmPassword: "",
      loading: false,
      error: "",
    });
  };

  const handleConfirmResetPassword = async (e) => {
    e?.preventDefault();
    const { user: targetUser, newPassword, confirmPassword } = resetPasswordModal;

    if (!newPassword || newPassword.trim().length < 6) {
      setResetPasswordModal((prev) => ({
        ...prev,
        error: "Mật khẩu mới phải có tối thiểu 6 ký tự",
      }));
      return;
    }

    if (newPassword !== confirmPassword) {
      setResetPasswordModal((prev) => ({
        ...prev,
        error: "Mật khẩu xác nhận không trùng khớp",
      }));
      return;
    }

    setResetPasswordModal((prev) => ({ ...prev, loading: true, error: "" }));

    try {
      const result = await dispatch(
        changePassword({
          id: targetUser.id,
          data: {
            newPassword: newPassword.trim(),
          },
        })
      );

      if (changePassword.fulfilled.match(result)) {
        dispatch(
          showAlert({
            type: "green",
            message: `Đã đổi mật khẩu thành công cho nhân sự ${targetUser.fullName || targetUser.username}!`,
          })
        );
        handleCloseResetPassword();
      } else {
        const errorMsg =
          result.payload?.message ||
          result.error?.message ||
          "Không thể đổi mật khẩu cho nhân sự này";
        setResetPasswordModal((prev) => ({
          ...prev,
          loading: false,
          error: errorMsg,
        }));
      }
    } catch (err) {
      setResetPasswordModal((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Đã xảy ra lỗi khi đổi mật khẩu",
      }));
    }
  };

  const { list, loading, page, totalPages, totalElements } = useSelector(
    (state) => state.user
  );

  const getRolesFilter = (role) => {
    if (role === "ALL") return ["ADMIN", "MANAGE", "EMPLOYEE"];
    return [role];
  };

  // Load danh sách staff lần đầu hoặc khi đổi role filter
  useEffect(() => {
    if (keyword.trim()) {
      dispatch(
        searchUsers({
          keyword: keyword.trim(),
          roleName: selectedRole === "ALL" ? null : selectedRole,
          roles: getRolesFilter(selectedRole),
          page: 1,
          size: 10,
        })
      );
    } else {
      dispatch(
        fetchUsers({
          page: 1,
          size: 10,
          roles: getRolesFilter(selectedRole),
        })
      );
    }
  }, [dispatch, selectedRole]);

  // Quick stats calculation
  const stats = useMemo(() => {
    const userList = Array.isArray(list) ? list : [];
    let admins = 0;
    let managers = 0;
    let employees = 0;
    let active = 0;

    userList.forEach((u) => {
      const isAct = u.status === "ACTIVE" || u.status === "active";
      if (isAct) active++;
      const hasAdmin = u.roles?.some((r) => r.name === "ADMIN");
      const hasManage = u.roles?.some((r) => r.name === "MANAGE");
      if (hasAdmin) admins++;
      else if (hasManage) managers++;
      else employees++;
    });

    return {
      total: totalElements || userList.length,
      active,
      admins,
      managers,
      employees,
    };
  }, [list, totalElements]);

  // Pagination
  const handlePageChange = (newPage) => {
    if (keyword.trim()) {
      dispatch(
        searchUsers({
          keyword: keyword.trim(),
          roleName: selectedRole === "ALL" ? null : selectedRole,
          roles: getRolesFilter(selectedRole),
          page: newPage,
          size: 10,
        })
      );
    } else {
      dispatch(
        fetchUsers({
          page: newPage,
          size: 10,
          roles: getRolesFilter(selectedRole),
        })
      );
    }
  };

  // Search
  const handleSearch = () => {
    const key = keyword.trim();
    if (!key) {
      dispatch(
        fetchUsers({
          page: 1,
          size: 10,
          roles: getRolesFilter(selectedRole),
        })
      );
      return;
    }

    dispatch(
      searchUsers({
        keyword: key,
        roleName: selectedRole === "ALL" ? null : selectedRole,
        roles: getRolesFilter(selectedRole),
        page: 1,
        size: 10,
      })
    );
  };

  // Clear search
  const handleClearSearch = () => {
    setKeyword("");
    dispatch(
      fetchUsers({
        page: 1,
        size: 10,
        roles: getRolesFilter(selectedRole),
      })
    );
  };

  const handleDeleteUser = (id) => {
    setConfirmDialog({
      open: true,
      title: "Xác nhận xóa tài khoản",
      message: "Bạn có chắc chắn muốn xóa tài khoản người dùng này khỏi hệ thống?",
      confirmColor: "red",
      confirmText: "Xóa tài khoản",
      onConfirm: () => {
        setConfirmDialog((prev) => ({ ...prev, open: false }));
        dispatch(deleteUser(id));
      },
    });
  };

  const handleChangeStatus = (id, currentStatus) => {
    const isCurrentlyActive = currentStatus === "active" || currentStatus === "ACTIVE";
    const newStatus = isCurrentlyActive ? "INACTIVE" : "ACTIVE";
    const actionLabel = isCurrentlyActive ? "khóa" : "kích hoạt";

    setConfirmDialog({
      open: true,
      title: isCurrentlyActive ? "Khóa tài khoản" : "Kích hoạt tài khoản",
      message: `Bạn có chắc muốn ${actionLabel} tài khoản này không? Người dùng ${isCurrentlyActive ? "sẽ bị chặn truy cập ngay lập tức" : "sẽ có thể đăng nhập bình thường"}.`,
      confirmColor: isCurrentlyActive ? "amber" : "blue",
      confirmText: isCurrentlyActive ? "Khóa tài khoản" : "Kích hoạt",
      onConfirm: () => {
        setConfirmDialog((prev) => ({ ...prev, open: false }));
        dispatch(changeUserStatus({ id, status: newStatus }));
      },
    });
  };

  return (
    <div className="mt-4 mb-8 flex flex-col gap-6">
      {/* PAGE HEADER */}
      <PageHeader
        icon={UserGroupIcon}
        title="Quản Lý Nhân Sự & Phân Quyền"
        subtitle="Quản trị tài khoản Quản lý (MANAGE), Thu ngân và Nhân viên bán hàng (EMPLOYEE)"
        breadcrumbs={[
          { label: "Cài đặt", path: "/dashboard/profile" },
          { label: "Nhân sự" },
        ]}
        action={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outlined"
              onClick={() => handleSearch()}
              className="flex items-center gap-2 normal-case py-2.5 px-3.5 font-semibold border-border text-content-secondary hover:text-content-primary bg-surface hover:bg-surface-elevated rounded-xl transition text-xs"
            >
              <ArrowPathIcon className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Làm mới
            </Button>
            {isAdminOrManager && (
              <Button
                size="sm"
                onClick={() => navigate("/dashboard/users/create")}
                className="flex items-center gap-1.5 font-semibold text-xs py-2.5 px-4 bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-sm transition"
              >
                <PlusIcon className="h-4 w-4" />
                + Thêm Nhân Viên
              </Button>
            )}
          </div>
        }
      />

      {/* 4 KPI STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Tổng Số Nhân Sự"
          value={`${stats.total} tài khoản`}
          subtitle="Nhân viên ghi nhận trong hệ thống"
          icon={UserGroupIcon}
          iconColor="brand"
        />

        <StatCard
          title="Đang Hoạt Động"
          value={`${stats.active} tài khoản`}
          subtitle="Đang có quyền đăng nhập"
          icon={CheckCircleIcon}
          iconColor="emerald"
        />

        <StatCard
          title="Cấp Quản Lý"
          value={`${stats.admins + stats.managers} nhân sự`}
          subtitle={`Admin: ${stats.admins} • Manage: ${stats.managers}`}
          icon={ShieldCheckIcon}
          iconColor="purple"
        />

        <StatCard
          title="Nhân Viên Bán Hàng"
          value={`${stats.employees} nhân sự`}
          subtitle="Thu ngân & trực ca POS"
          icon={UserCircleIcon}
          iconColor="amber"
        />
      </div>

      <Card className="border border-border bg-surface shadow-pos-card rounded-2xl overflow-hidden">
        {/* FILTER & SEARCH BAR */}
        <div className="p-4 sm:p-5 border-b border-border flex flex-wrap items-center justify-between gap-3 bg-canvas-subtle/70">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            {/* ROLE FILTER */}
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="h-10 px-3.5 rounded-xl bg-surface text-content-primary border border-border focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs font-medium cursor-pointer transition"
            >
              <option value="ALL">Tất cả vai trò</option>
              <option value="MANAGE">Quản lý (MANAGE)</option>
              <option value="EMPLOYEE">Nhân viên (EMPLOYEE)</option>
              <option value="ADMIN">Quản trị viên (ADMIN)</option>
            </select>

            {/* SEARCH */}
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <MagnifyingGlassIcon className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-content-muted pointer-events-none" />
              <input
                type="text"
                placeholder="Tìm username / họ tên / số điện thoại..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                }}
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-surface text-content-primary placeholder:text-content-muted border border-border focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs font-medium transition"
              />

              {keyword && (
                <XMarkIcon
                  onClick={handleClearSearch}
                  className="h-4 w-4 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-content-muted hover:text-rose-500 transition"
                />
              )}
            </div>

            <Button
              size="sm"
              onClick={handleSearch}
              className="h-10 px-4 flex items-center gap-1.5 text-xs font-bold rounded-xl normal-case bg-brand-600 hover:bg-brand-700 text-white shadow-xs transition"
            >
              <MagnifyingGlassIcon className="h-3.5 w-3.5" />
              Tìm kiếm
            </Button>
          </div>
        </div>

        {/* TABLE */}
        <CardBody className="p-0 overflow-x-auto">
          {loading ? (
            <TableSkeleton rows={6} cols={6} />
          ) : !list || list.length === 0 ? (
            <div className="p-12">
              <EmptyState
                icon={UserGroupIcon}
                title="Không tìm thấy nhân viên nào phù hợp"
                description="Hãy thử thay đổi từ khóa tìm kiếm hoặc vai trò lọc để xem kết quả."
                action={
                  <Button
                    size="sm"
                    variant="outlined"
                    onClick={handleClearSearch}
                    className="border-border text-content-secondary hover:text-content-primary bg-surface hover:bg-surface-elevated normal-case font-semibold text-xs rounded-xl"
                  >
                    Xóa bộ lọc
                  </Button>
                }
              />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] table-auto text-left">
                <thead>
                  <tr className="bg-canvas-subtle/80 border-b border-border text-content-secondary text-[11px] font-bold uppercase tracking-wider">
                    {["Tài Khoản & Nhân Viên", "Vai Trò (Role)", "Vị Trí / Ca Làm", "Trạng Thái", "Ngày Tạo", "Thao Tác"].map(
                      (el) => (
                        <th
                          key={el}
                          className="py-3.5 px-5"
                        >
                          {el}
                        </th>
                      )
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-border">
                  {list.map((u) => {
                    const initials = (u.fullName || u.username || "U")
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase();

                    return (
                      <tr
                        key={u.id}
                        className="hover:bg-brand-50/30 dark:hover:bg-surface-elevated transition-colors"
                      >
                        {/* USER INFO */}
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 font-bold text-xs flex items-center justify-center border border-brand-100 dark:border-brand-900/40 shrink-0">
                              {initials}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-content-primary">
                                {u.fullName || u.username}
                              </p>
                              <p className="text-[11px] text-content-secondary">
                                @{u.username} {u.phone ? `• ${u.phone}` : ""}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* ROLES */}
                        <td className="py-3.5 px-5">
                          <div className="flex flex-wrap gap-1.5">
                            {u.roles?.map((r) => (
                              <StatusBadge
                                key={r.name}
                                status={r.name}
                                label={r.name}
                              />
                            ))}
                          </div>
                        </td>

                        {/* POSITION / SHIFT */}
                        <td className="py-3.5 px-5">
                          <p className="text-xs font-semibold text-content-primary">
                            {u.employeeProfile?.position || "—"}
                          </p>
                          {u.employeeProfile?.shift && (
                            <p className="text-[11px] text-content-secondary flex items-center gap-1 mt-0.5">
                              <ClockIcon className="w-3 h-3 text-content-muted" />
                              {u.employeeProfile.shift}
                            </p>
                          )}
                        </td>

                        {/* STATUS */}
                        <td className="py-3.5 px-5">
                          <button
                            type="button"
                            onClick={() => handleChangeStatus(u.id, u.status)}
                            title="Bấm để kích hoạt / khóa tài khoản"
                            className="cursor-pointer hover:opacity-80 transition inline-flex"
                          >
                            <StatusBadge status={u.status} />
                          </button>
                        </td>

                        {/* CREATED AT */}
                        <td className="py-3.5 px-5">
                          <p className="text-xs text-content-secondary">
                            {formatDateTime(u.createdAt)}
                          </p>
                        </td>

                        {/* ACTIONS */}
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => navigate(`/dashboard/users/${u.id}`)}
                              className="p-1.5 text-content-secondary hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/30 rounded-lg transition"
                              title="Xem chi tiết tài khoản"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </button>

                            {/* Đổi mật khẩu: chỉ role ADMIN có quyền đổi cho MANAGE và EMPLOYEE */}
                            {isAdmin &&
                              u.roles?.some((r) => {
                                const rName = (typeof r === "string" ? r : r.name)?.toUpperCase();
                                return (
                                  rName === "MANAGE" ||
                                  rName === "EMPLOYEE" ||
                                  rName === "ROLE_MANAGE" ||
                                  rName === "ROLE_EMPLOYEE"
                                );
                              }) && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenResetPassword(u)}
                                  className="p-1.5 text-content-secondary hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-lg transition"
                                  title="Đổi mật khẩu cho nhân sự này (Chỉ dành cho Admin)"
                                >
                                  <KeyIcon className="h-4 w-4" />
                                </button>
                              )}

                            {isAdminOrManager && (
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u.id)}
                                className="p-1.5 text-content-secondary hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition"
                                title="Xóa tài khoản"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>

              {/* PAGINATION */}
              <div className="p-4 border-t border-border">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            </>
          )}
        </CardBody>
      </Card>

      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmColor={confirmDialog.confirmColor}
        confirmText={confirmDialog.confirmText}
        onConfirm={confirmDialog.onConfirm}
        onClose={() => setConfirmDialog((prev) => ({ ...prev, open: false }))}
      />

      {/* MODAL ADMIN ĐỔI MẬT KHẨU CHO MANAGE VÀ EMPLOYEE */}
      {resetPasswordModal.open && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-2xl shadow-pos-modal border border-border max-w-md w-full p-6 animate-fade-in text-content-primary">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl">
                  <KeyIcon className="w-5 h-5" />
                </div>
                <div>
                  <Typography variant="h6" className="font-bold text-content-primary">
                    Đổi Mật Khẩu Nhân Sự
                  </Typography>
                  <p className="text-[11px] text-content-secondary">
                    Quyền Admin: Cấp mật khẩu mới cho Quản lý / Nhân viên
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseResetPassword}
                className="text-content-muted hover:text-content-primary text-xl leading-none"
              >
                ✕
              </button>
            </div>

            {/* Target user info card */}
            <div className="mb-4 bg-canvas-subtle p-3.5 rounded-xl border border-border flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-content-primary">
                  {resetPasswordModal.user?.fullName || resetPasswordModal.user?.username}
                </p>
                <p className="text-[11px] text-content-secondary font-mono mt-0.5">
                  @{resetPasswordModal.user?.username} {resetPasswordModal.user?.phone ? `• ${resetPasswordModal.user.phone}` : ""}
                </p>
              </div>
              <div className="flex gap-1">
                {resetPasswordModal.user?.roles?.map((r) => (
                  <StatusBadge
                    key={r.name || r}
                    status={r.name || r}
                    label={r.name || r}
                  />
                ))}
              </div>
            </div>

            <div className="mb-4 text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-3 rounded-xl border border-amber-200 dark:border-amber-800/60 leading-relaxed">
              ⚠️ <strong>Lưu ý:</strong> Sau khi đổi mật khẩu, nhân sự này sẽ bị đăng xuất khỏi tất cả phiên làm việc hiện tại và phải dùng mật khẩu mới để đăng nhập.
            </div>

            {resetPasswordModal.error && (
              <div className="mb-4 text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200 dark:border-rose-900/60">
                {resetPasswordModal.error}
              </div>
            )}

            <form onSubmit={handleConfirmResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-content-secondary mb-1">
                  Mật khẩu mới (Tối thiểu 6 ký tự) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  autoFocus
                  placeholder="Nhập mật khẩu mới..."
                  value={resetPasswordModal.newPassword}
                  onChange={(e) =>
                    setResetPasswordModal((prev) => ({
                      ...prev,
                      newPassword: e.target.value,
                      error: "",
                    }))
                  }
                  disabled={resetPasswordModal.loading}
                  className="w-full h-10 px-3.5 rounded-xl bg-surface text-content-primary placeholder:text-content-muted border border-border focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs font-medium transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-content-secondary mb-1">
                  Xác nhận lại mật khẩu mới <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  placeholder="Nhập lại mật khẩu mới..."
                  value={resetPasswordModal.confirmPassword}
                  onChange={(e) =>
                    setResetPasswordModal((prev) => ({
                      ...prev,
                      confirmPassword: e.target.value,
                      error: "",
                    }))
                  }
                  disabled={resetPasswordModal.loading}
                  className="w-full h-10 px-3.5 rounded-xl bg-surface text-content-primary placeholder:text-content-muted border border-border focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs font-medium transition"
                />
              </div>

              <div className="flex gap-2.5 pt-3 border-t border-border">
                <Button
                  type="button"
                  variant="outlined"
                  color="gray"
                  size="sm"
                  className="flex-1 rounded-xl text-xs normal-case font-semibold"
                  onClick={handleCloseResetPassword}
                  disabled={resetPasswordModal.loading}
                >
                  Hủy bỏ
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="flex-1 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs normal-case font-bold shadow-sm transition"
                  disabled={resetPasswordModal.loading}
                >
                  {resetPasswordModal.loading ? "Đang xử lý..." : "Đổi mật khẩu"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
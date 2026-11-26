import React, { useEffect, useState, useMemo } from "react";
import {
  Card,
  CardBody,
  Typography,
  Button,
} from "@material-tailwind/react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchDiscounts,
  createDiscount,
  updateDiscount,
  deleteDiscount,
} from "@/features/discount/discountThunks";
import { showAlert } from "@/features/alert/alertSlice";
import {
  ConfirmDialog,
  PageHeader,
  StatCard,
  TableSkeleton,
  EmptyState,
} from "@/components/common";
import Pagination from "@/utils/Pagination";
import { formatDateTime } from "@/utils/dateFormat";
import {
  TicketIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ClockIcon,
  PauseCircleIcon,
  XCircleIcon,
  ClipboardDocumentCheckIcon,
  CalendarDaysIcon,
  CheckIcon,
} from "@heroicons/react/24/solid";

export function Discounts() {
  const dispatch = useDispatch();

  const { list, loading } = useSelector((state) => state.discount);

  // Filter States
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Copy alert state
  const [copiedCode, setCopiedCode] = useState(null);

  // Modal States
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create"); // "create" | "edit"
  const [editingId, setEditingId] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, discount: null });

  const [form, setForm] = useState({
    code: "",
    name: "",
    value: "",
    startDate: "",
    endDate: "",
    active: true,
  });

  // Initial load
  useEffect(() => {
    dispatch(fetchDiscounts());
  }, [dispatch]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (modalOpen) {
      document.body.style.overflow = "hidden";
      document.body.style.width = "100%";
    } else {
      document.body.style.overflow = "";
      document.body.style.width = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.body.style.width = "";
    };
  }, [modalOpen]);

  // Helper to get status of a discount
  const getDiscountStatus = (d) => {
    if (!d.active) {
      return {
        code: "INACTIVE",
        label: "Tạm dừng",
        badgeClass: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700",
        dotClass: "bg-slate-400",
      };
    }
    const now = new Date();
    const start = d.startDate ? new Date(d.startDate) : null;
    const end = d.endDate ? new Date(d.endDate) : null;

    if (end && now > end) {
      return {
        code: "EXPIRED",
        label: "Đã hết hạn",
        badgeClass: "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/40",
        dotClass: "bg-rose-500",
      };
    }
    if (start && now < start) {
      return {
        code: "UPCOMING",
        label: "Sắp diễn ra",
        badgeClass: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/40",
        dotClass: "bg-amber-500",
      };
    }
    return {
      code: "ACTIVE_VALID",
      label: "Đang hiệu lực",
      badgeClass: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40",
      dotClass: "bg-emerald-500",
    };
  };

  // KPI Metrics Calculation
  const discountList = useMemo(() => {
    return Array.isArray(list) ? list : [];
  }, [list]);

  const kpis = useMemo(() => {
    let activeValid = 0;
    let upcoming = 0;
    let expired = 0;
    let inactive = 0;

    discountList.forEach((d) => {
      const st = getDiscountStatus(d);
      if (st.code === "ACTIVE_VALID") activeValid++;
      else if (st.code === "UPCOMING") upcoming++;
      else if (st.code === "EXPIRED") expired++;
      else if (st.code === "INACTIVE") inactive++;
    });

    return {
      total: discountList.length,
      activeValid,
      upcoming,
      expired,
      inactive,
    };
  }, [discountList]);

  // Filtered List
  const filteredList = useMemo(() => {
    return discountList.filter((d) => {
      // Keyword filter
      if (keyword.trim()) {
        const kw = keyword.trim().toLowerCase();
        const codeMatch = (d.code || "").toLowerCase().includes(kw);
        const nameMatch = (d.name || "").toLowerCase().includes(kw);
        if (!codeMatch && !nameMatch) return false;
      }

      // Status filter
      if (statusFilter !== "ALL") {
        const st = getDiscountStatus(d);
        if (st.code !== statusFilter) return false;
      }

      return true;
    });
  }, [discountList, keyword, statusFilter]);

  // Pagination on filtered list
  const totalPages = Math.ceil(filteredList.length / pageSize) || 1;
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredList.slice(start, start + pageSize);
  }, [filteredList, currentPage]);

  // Currency Formatter
  const formatMoney = (val) => {
    return `${Number(val || 0).toLocaleString("vi-VN")} đ`;
  };

  // Convert Date to Local Input value YYYY-MM-DDTHH:mm
  const toLocalInputValue = (dateInput) => {
    if (!dateInput) return "";
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    const now = new Date();
    const nextMonth = new Date();
    nextMonth.setDate(now.getDate() + 30);

    setForm({
      code: "",
      name: "",
      value: "",
      startDate: toLocalInputValue(now),
      endDate: toLocalInputValue(nextMonth),
      active: true,
    });
    setEditingId(null);
    setModalMode("create");
    setModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (discount) => {
    setForm({
      code: discount.code || "",
      name: discount.name || "",
      value: discount.value ?? "",
      startDate: toLocalInputValue(discount.startDate),
      endDate: toLocalInputValue(discount.endDate),
      active: discount.active ?? true,
    });
    setEditingId(discount.id);
    setModalMode("edit");
    setModalOpen(true);
  };

  // Handle Form Change
  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : name === "code"
          ? value.toUpperCase().replace(/\s+/g, "")
          : value,
    }));
  };

  // Handle Save (Create or Update)
  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.code.trim()) {
      dispatch(showAlert({ message: "Vui lòng nhập Mã khuyến mãi (Voucher Code)!", type: "amber" }));
      return;
    }
    if (!form.name.trim()) {
      dispatch(showAlert({ message: "Vui lòng nhập Tên chương trình khuyến mãi!", type: "amber" }));
      return;
    }
    const valNum = Number(form.value);
    if (isNaN(valNum) || valNum <= 0) {
      dispatch(showAlert({ message: "Vui lòng nhập Số tiền giảm giá hợp lệ (> 0 VNĐ)!", type: "amber" }));
      return;
    }
    if (!form.startDate || !form.endDate) {
      dispatch(showAlert({ message: "Vui lòng chọn đầy đủ Ngày bắt đầu và Ngày kết thúc!", type: "amber" }));
      return;
    }
    if (new Date(form.startDate) > new Date(form.endDate)) {
      dispatch(showAlert({ message: "Ngày kết thúc phải diễn ra sau Ngày bắt đầu!", type: "amber" }));
      return;
    }

    setFormLoading(true);

    const payload = {
      code: form.code.trim(),
      name: form.name.trim(),
      value: valNum,
      startDate: form.startDate.length === 16 ? `${form.startDate}:00` : form.startDate,
      endDate: form.endDate.length === 16 ? `${form.endDate}:00` : form.endDate,
      active: Boolean(form.active),
    };

    try {
      if (modalMode === "create") {
        const res = await dispatch(createDiscount(payload));
        if (createDiscount.fulfilled.match(res)) {
          setModalOpen(false);
          dispatch(fetchDiscounts());
          dispatch(showAlert({ message: "Tạo mã khuyến mãi thành công!", type: "green" }));
        } else {
          dispatch(showAlert({ message: "Lỗi tạo mã: " + (res.payload?.message || res.payload || "Mã code đã tồn tại"), type: "red" }));
        }
      } else {
        const res = await dispatch(updateDiscount({ id: editingId, data: payload }));
        if (updateDiscount.fulfilled.match(res)) {
          setModalOpen(false);
          dispatch(fetchDiscounts());
          dispatch(showAlert({ message: "Cập nhật mã khuyến mãi thành công!", type: "green" }));
        } else {
          dispatch(showAlert({ message: "Lỗi cập nhật mã: " + (res.payload?.message || res.payload || "Thao tác thất bại"), type: "red" }));
        }
      }
    } catch (err) {
      console.error("Save discount error:", err);
      dispatch(showAlert({ message: "Đã xảy ra lỗi khi lưu mã khuyến mãi!", type: "red" }));
    } finally {
      setFormLoading(false);
    }
  };

  // Handle Delete
  const handleDelete = (discount) => {
    setDeleteConfirm({ open: true, discount });
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirm.discount) return;
    try {
      const res = await dispatch(deleteDiscount(deleteConfirm.discount.id));
      if (deleteDiscount.fulfilled.match(res)) {
        dispatch(showAlert({ message: "Xóa mã voucher thành công!", type: "green" }));
      } else {
        dispatch(showAlert({ message: res.payload?.message || "Xóa voucher thất bại!", type: "red" }));
      }
    } catch (e) {
      console.error("Delete discount error:", e);
      dispatch(showAlert({ message: "Xóa voucher thất bại!", type: "red" }));
    } finally {
      setDeleteConfirm({ open: false, discount: null });
    }
  };

  // Quick Toggle Active
  const handleToggleActive = async (discount) => {
    try {
      const payload = {
        code: discount.code,
        name: discount.name,
        value: discount.value,
        startDate: discount.startDate,
        endDate: discount.endDate,
        active: !discount.active,
      };
      await dispatch(updateDiscount({ id: discount.id, data: payload }));
      dispatch(fetchDiscounts());
    } catch (e) {
      console.error("Toggle active error:", e);
    }
  };

  // Copy Code to Clipboard
  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode(null), 2000;
    }, 2000);
  };

  return (
    <div className="mt-4 mb-8 flex flex-col gap-6">
      {/* ===== HEADER & TITLE ===== */}
      <PageHeader
        icon={TicketIcon}
        title="Quản Lý Khuyến Mãi & Voucher"
        subtitle="Quản lý danh sách mã giảm giá, mức giảm trừ tiền mặt, thời hạn áp dụng tại quầy thu ngân POS"
        breadcrumbs={[
          { label: "Bán hàng", path: "/dashboard/pos" },
          { label: "Khuyến mãi" },
        ]}
        action={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outlined"
              onClick={() => dispatch(fetchDiscounts())}
              className="flex items-center gap-2 normal-case py-2.5 px-3.5 font-semibold text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition text-xs"
            >
              <ArrowPathIcon className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Làm mới
            </Button>

            <Button
              size="sm"
              onClick={handleOpenCreate}
              className="flex items-center gap-2 normal-case py-2.5 px-4 font-semibold bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-sm transition text-xs"
            >
              <PlusIcon className="w-4 h-4" />
              Thêm Mã Khuyến Mãi
            </Button>
          </div>
        }
      />

      {/* ===== 4 THẺ KPI TỔNG QUAN ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Tổng Số Mã Voucher"
          value={`${kpis.total} mã`}
          subtitle="Chương trình ưu đãi trong hệ thống"
          icon={TicketIcon}
          iconColor="brand"
        />

        <StatCard
          title="Đang Hiệu Lực"
          value={`${kpis.activeValid} mã`}
          subtitle="POS sẵn sàng áp dụng"
          icon={CheckCircleIcon}
          iconColor="emerald"
        />

        <StatCard
          title="Sắp Diễn Ra"
          value={`${kpis.upcoming} mã`}
          subtitle="Chưa tới hạn áp dụng"
          icon={ClockIcon}
          iconColor="amber"
        />

        <StatCard
          title="Hết Hạn / Tạm Dừng"
          value={`${kpis.expired + kpis.inactive} mã`}
          subtitle={`Hết hạn: ${kpis.expired} • Tạm dừng: ${kpis.inactive}`}
          icon={XCircleIcon}
          iconColor="rose"
        />
      </div>

      {/* ===== BỘ LỌC & TÌM KIẾM ===== */}
      <Card className="border border-border bg-surface shadow-pos-card p-4 sm:p-5 rounded-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-1 flex-col sm:flex-row items-center gap-3">
            {/* Search Input */}
            <div className="w-full sm:w-80 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-content-muted">
                <MagnifyingGlassIcon className="w-4 h-4" />
              </div>
              <input
                type="text"
                placeholder="Tìm Mã code, Tên chương trình..."
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-9 pr-8 py-2.5 text-xs bg-canvas dark:bg-surface-elevated border border-border rounded-xl text-content-primary placeholder:text-content-muted focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              />
              {keyword && (
                <button
                  type="button"
                  onClick={() => {
                    setKeyword("");
                    setCurrentPage(1);
                  }}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-content-muted hover:text-content-primary"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Trạng thái Dropdown */}
            <div className="w-full sm:w-64">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2.5 text-xs bg-canvas dark:bg-surface-elevated border border-border rounded-xl text-content-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              >
                <option value="ALL">-- Tất cả trạng thái --</option>
                <option value="ACTIVE_VALID">Đang hiệu lực (Dùng được)</option>
                <option value="UPCOMING">Sắp diễn ra</option>
                <option value="EXPIRED">Đã hết hạn</option>
                <option value="INACTIVE">Đang tạm dừng</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {(keyword || statusFilter !== "ALL") && (
              <Button
                size="sm"
                variant="text"
                color="gray"
                className="normal-case text-xs font-semibold text-content-secondary hover:bg-canvas-subtle rounded-xl"
                onClick={() => {
                  setKeyword("");
                  setStatusFilter("ALL");
                  setCurrentPage(1);
                }}
              >
                Đặt lại
              </Button>
            )}
            <div className="text-xs text-content-secondary">
              Tìm thấy <span className="font-semibold text-content-primary">{filteredList.length}</span> mã voucher
            </div>
          </div>
        </div>
      </Card>

      {/* ===== BẢNG DANH SÁCH MÃ GIẢM GIÁ ===== */}
      <Card className="border border-border bg-surface shadow-pos-card rounded-2xl overflow-hidden">
        <CardBody className="p-0">
          {loading ? (
            <TableSkeleton rows={8} cols={7} />
          ) : paginatedList.length === 0 ? (
            <div className="p-12">
              <EmptyState
                icon={TicketIcon}
                title="Không tìm thấy mã khuyến mãi nào"
                description="Hãy thử thay đổi từ khóa tìm kiếm hoặc nhấn '+ Thêm Mã Khuyến Mãi' để tạo mới chương trình ưu đãi."
                action={
                  <Button
                    size="sm"
                    onClick={handleOpenCreate}
                    className="bg-brand-600 hover:bg-brand-700 text-white normal-case text-xs font-semibold rounded-xl shadow-xs"
                  >
                    + Thêm Mã Khuyến Mãi
                  </Button>
                }
              />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] table-auto text-left">
                  <thead>
                    <tr className="bg-canvas-subtle/80 border-b border-border text-content-secondary text-[11px] font-bold uppercase tracking-wider">
                      {[
                        "Mã Voucher (Code)",
                        "Tên Chương Trình",
                        "Mức Giảm Giá (VNĐ)",
                        "Ngày Bắt Đầu",
                        "Ngày Kết Thúc",
                        "Trạng Thái",
                        "Thao Tác",
                      ].map((el) => (
                        <th key={el} className="py-3.5 px-5">
                          {el}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {paginatedList.map((discount) => {
                      const st = getDiscountStatus(discount);

                      return (
                        <tr
                          key={discount.id}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          {/* Mã Code */}
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopyCode(discount.code)}
                                className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/40 hover:bg-brand-100 dark:hover:bg-brand-900/50 transition-colors flex items-center gap-1.5"
                                title="Click để sao chép mã"
                              >
                                <TicketIcon className="w-3.5 h-3.5 text-brand-500" />
                                {discount.code}
                              </button>
                              {copiedCode === discount.code && (
                                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                                  <CheckIcon className="w-3 h-3" /> Đã chép!
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Tên Chương Trình */}
                          <td className="py-3.5 px-5">
                            <Typography className="text-xs font-bold text-content-primary">
                              {discount.name}
                            </Typography>
                          </td>

                          {/* Mức Giảm Giá */}
                          <td className="py-3.5 px-5">
                            <Typography className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                              {formatMoney(discount.value)}
                            </Typography>
                          </td>

                          {/* Ngày Bắt Đầu */}
                          <td className="py-3.5 px-5">
                            <Typography className="text-xs text-content-secondary font-medium">
                              {formatDateTime(discount.startDate)}
                            </Typography>
                          </td>

                          {/* Ngày Kết Thúc */}
                          <td className="py-3.5 px-5">
                            <Typography className="text-xs text-content-secondary font-medium">
                              {formatDateTime(discount.endDate)}
                            </Typography>
                          </td>

                          {/* Trạng Thái */}
                          <td className="py-3.5 px-5">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${st.badgeClass}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${st.dotClass}`}
                              ></span>
                              {st.label}
                            </span>
                          </td>

                          {/* Thao Tác */}
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-1.5">
                              {/* Nút Sửa */}
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(discount)}
                                className="p-1.5 text-slate-500 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/30 rounded-lg transition-colors"
                                title="Chỉnh sửa voucher"
                              >
                                <PencilSquareIcon className="w-4 h-4" />
                              </button>

                              {/* Nút Bật / Tắt kích hoạt nhanh */}
                              <button
                                type="button"
                                onClick={() => handleToggleActive(discount)}
                                className={`p-1.5 rounded-lg transition-colors ${
                                  discount.active
                                    ? "text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                                    : "text-content-muted hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                                }`}
                                title={
                                  discount.active
                                    ? "Đang bật - Bấm để tạm dừng"
                                    : "Đang tắt - Bấm để kích hoạt"
                                }
                              >
                                {discount.active ? (
                                  <PauseCircleIcon className="w-4 h-4 text-amber-600" />
                                ) : (
                                  <CheckCircleIcon className="w-4 h-4 text-content-muted" />
                                )}
                              </button>

                              {/* Nút Xóa */}
                              <button
                                type="button"
                                onClick={() => handleDelete(discount)}
                                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors"
                                title="Xóa voucher"
                              >
                                <TrashIcon className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Phân trang Client-side */}
              {totalPages > 1 && (
                <div className="border-t border-slate-100 dark:border-slate-800 p-4">
                  <Pagination
                    page={currentPage - 1}
                    totalPages={totalPages}
                    onPageChange={(p) => setCurrentPage(p)}
                  />
                </div>
              )}
            </>
          )}
        </CardBody>
      </Card>

      {/* ===== MODAL THÊM / SỬA KHUYẾN MÃI (IN-PLACE MODAL) ===== */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-scale-up"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-850/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 rounded-xl border border-brand-100 dark:border-brand-900/40">
                  <TicketIcon className="w-5 h-5" />
                </div>
                <div>
                  <Typography variant="h6" className="font-bold text-slate-900 dark:text-white text-base">
                    {modalMode === "create"
                      ? "Tạo Mã Khuyến Mãi Mới"
                      : "Chỉnh Sửa Mã Khuyến Mãi"}
                  </Typography>
                  <Typography className="text-xs text-content-secondary">
                    Cấu hình mã voucher giảm giá tiền mặt tại quầy POS
                  </Typography>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-content-muted hover:text-content-primary p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSave} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="p-4 sm:p-6 flex flex-col gap-4 overflow-y-auto flex-1">
              {/* Mã Voucher */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Mã Voucher / Khuyến Mãi <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="code"
                  placeholder="VD: GIAM20K, CHAOHEXIN..."
                  value={form.code}
                  onChange={handleFormChange}
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-bold uppercase bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder:text-content-muted focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                  required
                />
                <span className="text-[11px] text-content-secondary mt-1 block font-medium">
                  Mã khách hàng hoặc thu ngân nhập tại POS để áp dụng giảm giá.
                </span>
              </div>

              {/* Tên chương trình */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Tên Chương Trình <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  placeholder="VD: Giảm giá mừng khai trương, Tri ân khách VIP..."
                  value={form.name}
                  onChange={handleFormChange}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                  required
                />
              </div>

              {/* Mức giảm giá (VNĐ) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Giá Trị Giảm Trừ Tiền Mặt (VNĐ) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  name="value"
                  placeholder="VD: 20000, 50000..."
                  value={form.value}
                  onChange={handleFormChange}
                  min="1"
                  step="1000"
                  className="w-full px-3.5 py-2.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                  required
                />
                <div className="flex items-center justify-between mt-1 text-[11px]">
                  <span className="text-content-secondary">
                    Số tiền cố định trừ trực tiếp vào đơn hàng.
                  </span>
                  {form.value > 0 && (
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                      Gợi ý: {formatMoney(form.value)}
                    </span>
                  )}
                </div>
              </div>

              {/* Thời gian: Bắt đầu & Kết thúc */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Ngày Giờ Bắt Đầu <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2.5 text-xs bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Ngày Giờ Kết Thúc <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="endDate"
                    value={form.endDate}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2.5 text-xs bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                    required
                  />
                </div>
              </div>

              {/* Checkbox Active */}
              <div className="pt-2">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="active"
                    checked={form.active}
                    onChange={handleFormChange}
                    className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
                  />
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Kích hoạt chương trình ngay lập tức
                  </span>
                </label>
              </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-2.5 px-4 sm:px-6 py-3.5 sm:py-4 border-t border-slate-100 dark:border-slate-800 shrink-0 bg-slate-50/50 dark:bg-slate-850/50">
                <Button
                  type="button"
                  variant="outlined"
                  size="sm"
                  className="normal-case text-xs font-semibold border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl"
                  onClick={() => setModalOpen(false)}
                >
                  Hủy
                </Button>

                <Button
                  type="submit"
                  size="sm"
                  disabled={formLoading}
                  className="normal-case text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-xs px-5 flex items-center gap-2"
                >
                  {formLoading && <ArrowPathIcon className="w-3.5 h-3.5 animate-spin" />}
                  {modalMode === "create" ? "Tạo Mã Mới" : "Lưu Thay Đổi"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={deleteConfirm.open}
        title="Xác nhận xóa mã khuyến mãi"
        message={`Bạn có chắc chắn muốn xóa mã voucher "${deleteConfirm.discount?.code}" (${deleteConfirm.discount?.name}) không? Hành động này không thể hoàn tác.`}
        confirmText="Xác nhận xóa"
        confirmColor="red"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteConfirm({ open: false, discount: null })}
      />
    </div>
  );
}

export default Discounts;
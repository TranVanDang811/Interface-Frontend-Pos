import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  Card,
  CardBody,
  Typography,
  Button,
} from "@material-tailwind/react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchSuppliers,
  fetchSupplierSummary,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from "@/features/supplier/supplierThunks";
import { showAlert } from "@/features/alert/alertSlice";
import Pagination from "@/utils/Pagination";
import {
  PageHeader,
  StatCard,
  TableSkeleton,
  EmptyState,
} from "@/components/common";
import {
  BuildingOffice2Icon,
  TruckIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  DocumentTextIcon,
  CubeIcon,
  PencilSquareIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClipboardDocumentCheckIcon,
  PlusIcon,
  ClockIcon,
  CheckIcon,
} from "@heroicons/react/24/solid";

export function Suppliers() {
  const dispatch = useDispatch();

  // Redux state
  const { list, loading, page, totalPages, totalElements, summary } = useSelector(
    (state) => state.supplier
  );

  // Local filter states
  const [keyword, setKeyword] = useState("");
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL, ACTIVE, IDLE
  const [pageSize, setPageSize] = useState(10);

  // Modal Add / Edit state
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
  });

  // Safe delete confirmation modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Load data & summary
  const loadData = useCallback(
    (pageNumber = 1) => {
      dispatch(
        fetchSuppliers({
          page: pageNumber,
          size: pageSize,
          keyword: appliedKeyword.trim(),
        })
      );
      dispatch(fetchSupplierSummary());
    },
    [dispatch, pageSize, appliedKeyword]
  );

  useEffect(() => {
    loadData(1);
  }, [loadData]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (modalOpen || deleteModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [modalOpen, deleteModalOpen]);

  // Handle search
  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    setAppliedKeyword(keyword);
  };

  const handleClearSearch = () => {
    setKeyword("");
    setAppliedKeyword("");
  };

  // Handle page change (1-based from Pagination component)
  const handlePageChange = (newPage) => {
    dispatch(
      fetchSuppliers({
        page: newPage,
        size: pageSize,
        keyword: appliedKeyword.trim(),
      })
    );
  };

  // Filter list by active status
  const filteredList = useMemo(() => {
    if (!Array.isArray(list)) return [];
    if (statusFilter === "ACTIVE") {
      return list.filter(
        (s) => (s.productCount || 0) > 0 || (s.importOrderCount || 0) > 0
      );
    }
    if (statusFilter === "IDLE") {
      return list.filter(
        (s) => (s.productCount || 0) === 0 && (s.importOrderCount || 0) === 0
      );
    }
    return list;
  }, [list, statusFilter]);

  // KPI Data
  const kpiData = useMemo(() => {
    const totalSups = summary?.totalSuppliers ?? totalElements ?? 0;
    const activeSups = summary?.activeSuppliers ?? 0;
    const idleSups = summary?.idleSuppliers ?? 0;
    const totalProds = summary?.totalProductsSupplied ?? 0;
    const totalOrders = summary?.totalImportOrders ?? 0;

    return {
      totalSuppliers: totalSups,
      activeSuppliers: activeSups,
      idleSuppliers: idleSups,
      totalProductsSupplied: totalProds,
      totalImportOrders: totalOrders,
    };
  }, [summary, totalElements]);

  // Copy ID
  const handleCopyId = (id) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Open Add Modal
  const handleOpenAddModal = () => {
    setIsEditMode(false);
    setEditingId(null);
    setFormData({ name: "", phone: "", email: "", address: "" });
    setFormError(null);
    setModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (sup) => {
    setIsEditMode(true);
    setEditingId(sup.id);
    setFormData({
      name: sup.name || "",
      phone: sup.phone || "",
      email: sup.email || "",
      address: sup.address || "",
    });
    setFormError(null);
    setModalOpen(true);
  };

  // Submit Form
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError("Vui lòng nhập tên nhà cung cấp");
      return;
    }

    setFormLoading(true);
    setFormError(null);

    try {
      if (isEditMode) {
        const action = await dispatch(
          updateSupplier({
            id: editingId,
            name: formData.name.trim(),
            phone: formData.phone.trim(),
            email: formData.email.trim(),
            address: formData.address.trim(),
          })
        );
        if (updateSupplier.fulfilled.match(action)) {
          setModalOpen(false);
          loadData(page + 1);
          dispatch(showAlert({ message: "Cập nhật nhà cung cấp thành công!", type: "green" }));
        } else {
          setFormError(
            action.payload?.message ||
              "Không thể cập nhật nhà cung cấp. Vui lòng kiểm tra lại."
          );
        }
      } else {
        const action = await dispatch(
          createSupplier({
            name: formData.name.trim(),
            phone: formData.phone.trim(),
            email: formData.email.trim(),
            address: formData.address.trim(),
          })
        );
        if (createSupplier.fulfilled.match(action)) {
          setModalOpen(false);
          loadData(1);
          dispatch(showAlert({ message: "Tạo mới nhà cung cấp thành công!", type: "green" }));
        } else {
          setFormError(
            action.payload?.message ||
              "Không thể thêm nhà cung cấp. Tên nhà cung cấp có thể đã tồn tại."
          );
        }
      }
    } catch (err) {
      setFormError("Đã xảy ra lỗi kết nối máy chủ!");
    } finally {
      setFormLoading(false);
    }
  };

  // Prompt delete
  const handleDeleteClick = (sup) => {
    setSelectedSupplier(sup);
    setDeleteModalOpen(true);
  };

  // Execute safe delete
  const handleConfirmDelete = async () => {
    if (!selectedSupplier) return;
    try {
      const action = await dispatch(deleteSupplier(selectedSupplier.id));
      if (deleteSupplier.fulfilled.match(action)) {
        setDeleteModalOpen(false);
        setSelectedSupplier(null);
        loadData(page + 1);
        dispatch(showAlert({ message: "Xóa nhà cung cấp thành công!", type: "green" }));
      } else {
        dispatch(showAlert({ message: action.payload?.message || "Lỗi khi xóa nhà cung cấp!", type: "red" }));
      }
    } catch (err) {
      dispatch(showAlert({ message: "Lỗi kết nối khi xóa nhà cung cấp!", type: "red" }));
    }
  };

  return (
    <div className="mt-4 mb-8 flex flex-col gap-6">
      {/* HEADER SECTION */}
      <PageHeader
        icon={TruckIcon}
        title="Quản Lý Nhà Cung Cấp"
        subtitle="Quản lý thông tin đối tác cung ứng, liên hệ, kiểm soát danh mục sản phẩm và đơn nhập hàng"
        breadcrumbs={[
          { label: "Kho hàng", path: "/dashboard/import-orders" },
          { label: "Nhà cung cấp" },
        ]}
        action={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outlined"
              onClick={() => loadData(page)}
              className="flex items-center gap-2 normal-case py-2.5 px-3.5 font-semibold text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition text-xs"
            >
              <ArrowPathIcon className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Làm mới
            </Button>

            <Button
              size="sm"
              onClick={handleOpenAddModal}
              className="flex items-center gap-2 normal-case py-2.5 px-4 font-semibold bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-sm transition text-xs"
            >
              <PlusIcon className="h-4 w-4" />
              + Thêm Nhà Cung Cấp
            </Button>
          </div>
        }
      />

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Tổng Số Đối Tác NCC"
          value={kpiData.totalSuppliers.toLocaleString()}
          subtitle="Đơn vị đối tác cung ứng"
          icon={BuildingOffice2Icon}
          iconColor="brand"
        />

        <StatCard
          title="Đang Hợp Tác Tích Cực"
          value={kpiData.activeSuppliers.toLocaleString()}
          subtitle="Có sản phẩm hoặc đơn nhập"
          icon={CheckCircleIcon}
          iconColor="emerald"
        />

        <StatCard
          title="Chưa Có Giao Dịch"
          value={kpiData.idleSuppliers.toLocaleString()}
          subtitle="Đối tác mới / chưa gán hàng"
          icon={ClockIcon}
          iconColor="amber"
        />

        <StatCard
          title="Sản Phẩm & Đơn Nhập"
          value={kpiData.totalProductsSupplied.toLocaleString()}
          subtitle={`${kpiData.totalImportOrders.toLocaleString()} đơn nhập hàng`}
          icon={CubeIcon}
          iconColor="purple"
        />
      </div>

      {/* FILTER & SEARCH BAR */}
      <Card className="border border-border bg-surface shadow-pos-card p-4 sm:p-5 rounded-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search input */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Tìm theo tên NCC, SĐT, email, địa chỉ..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full pl-9 pr-9 py-2.5 bg-canvas dark:bg-surface-elevated border border-border rounded-xl text-xs text-content-primary placeholder:text-content-muted focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              />
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-content-muted" />
              {keyword && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-content-muted hover:text-content-primary p-0.5 rounded-full"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button
              type="submit"
              size="sm"
              className="bg-brand-600 hover:bg-brand-700 text-white normal-case py-2.5 px-4 font-semibold text-xs rounded-xl shadow-xs shrink-0 transition"
            >
              Tìm kiếm
            </Button>
          </form>

          {/* Filter pills & page size */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl border border-border p-0.5 bg-canvas-subtle text-xs font-semibold text-content-secondary">
              <button
                type="button"
                onClick={() => setStatusFilter("ALL")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  statusFilter === "ALL"
                    ? "bg-surface text-brand-600 dark:text-accent-400 shadow-xs font-semibold"
                    : "text-content-secondary hover:text-content-primary"
                }`}
              >
                Tất cả ({totalElements || 0})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("ACTIVE")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  statusFilter === "ACTIVE"
                    ? "bg-surface text-emerald-600 dark:text-emerald-400 shadow-xs font-semibold"
                    : "text-content-secondary hover:text-content-primary"
                }`}
              >
                Đang hợp tác
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("IDLE")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  statusFilter === "IDLE"
                    ? "bg-surface text-amber-600 dark:text-amber-400 shadow-xs font-semibold"
                    : "text-content-secondary hover:text-content-primary"
                }`}
              >
                Chưa có dữ liệu
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-content-secondary">
              <span>Hiển thị:</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="border border-border rounded-xl px-2.5 py-1.5 text-xs text-content-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              >
                <option value={5}>5 dòng</option>
                <option value={10}>10 dòng</option>
                <option value={20}>20 dòng</option>
                <option value={50}>50 dòng</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* SUPPLIERS TABLE */}
      <Card className="border border-border bg-surface shadow-pos-card rounded-2xl overflow-hidden">
        <CardBody className="overflow-x-auto p-0">
          {loading ? (
            <TableSkeleton rows={8} cols={7} />
          ) : filteredList.length === 0 ? (
            <div className="p-12">
              <EmptyState
                icon={TruckIcon}
                title="Không tìm thấy nhà cung cấp nào"
                description={
                  appliedKeyword
                    ? `Không có kết quả khớp với từ khóa "${appliedKeyword}". Hãy thử tìm kiếm bằng từ khóa khác.`
                    : "Hệ thống chưa có đối tác cung ứng nào. Hãy bấm '+ Thêm Nhà Cung Cấp' để tạo mới."
                }
                action={
                  appliedKeyword ? (
                    <Button
                      size="sm"
                      variant="outlined"
                      onClick={handleClearSearch}
                      className="border-slate-200 dark:border-slate-700 normal-case font-semibold text-xs rounded-xl"
                    >
                      Xóa bộ lọc tìm kiếm
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={handleOpenAddModal}
                      className="bg-brand-600 hover:bg-brand-700 text-white normal-case font-semibold text-xs rounded-xl shadow-xs"
                    >
                      + Thêm Nhà Cung Cấp
                    </Button>
                  )
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] table-auto text-left">
              <thead>
                <tr className="bg-canvas-subtle/80 border-b border-border text-content-secondary text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-5">Mã NCC</th>
                  <th className="py-3.5 px-5">Tên Nhà Cung Cấp</th>
                  <th className="py-3.5 px-5">Liên Hệ</th>
                  <th className="py-3.5 px-5">Địa Chỉ</th>
                  <th className="py-3.5 px-5 text-center">Quy Mô Hợp Tác</th>
                  <th className="py-3.5 px-5 text-center">Trạng Thái</th>
                  <th className="py-3.5 px-5 text-right">Thao Tác</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredList.map((supplier) => {
                  const productCount = supplier.productCount || 0;
                  const orderCount = supplier.importOrderCount || 0;
                  const isActive = productCount > 0 || orderCount > 0;

                  return (
                    <tr
                      key={supplier.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      {/* ID with Copy */}
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => handleCopyId(supplier.id)}
                          title="Bấm để sao chép ID"
                          className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-950/40 border border-slate-200 dark:border-slate-700 text-xs font-mono font-medium text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 transition"
                        >
                          <span className="max-w-[120px] truncate">{supplier.id}</span>
                          {copiedId === supplier.id ? (
                            <CheckIcon className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <span className="text-[10px] text-content-muted group-hover:text-brand-600 font-sans font-semibold">
                              copy
                            </span>
                          )}
                        </button>
                      </td>

                      {/* Name with icon */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 rounded-lg shrink-0 border border-brand-100 dark:border-brand-900/40">
                            <BuildingOffice2Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <Typography className="text-xs font-bold text-content-primary">
                              {supplier.name}
                            </Typography>
                          </div>
                        </div>
                      </td>

                      {/* Contact Info (Phone & Email) */}
                      <td className="py-3.5 px-5">
                        <div className="flex flex-col gap-1 text-xs">
                          {supplier.phone ? (
                            <a
                              href={`tel:${supplier.phone}`}
                              className="inline-flex items-center gap-1.5 text-content-primary hover:text-brand-600 dark:hover:text-brand-400 transition"
                            >
                              <PhoneIcon className="h-3.5 w-3.5 text-content-muted shrink-0" />
                              <span>{supplier.phone}</span>
                            </a>
                          ) : (
                            <span className="text-content-muted italic text-[11px]">
                              Chưa có SĐT
                            </span>
                          )}

                          {supplier.email ? (
                            <a
                              href={`mailto:${supplier.email}`}
                              className="inline-flex items-center gap-1.5 text-content-secondary hover:text-brand-600 dark:hover:text-brand-400 transition"
                            >
                              <EnvelopeIcon className="h-3.5 w-3.5 text-content-muted shrink-0" />
                              <span className="max-w-[180px] truncate">
                                {supplier.email}
                              </span>
                            </a>
                          ) : (
                            <span className="text-content-muted italic text-[11px]">
                              Chưa có Email
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Address */}
                      <td className="py-3.5 px-5 max-w-xs">
                        <div className="flex items-start gap-1.5 text-xs text-content-secondary">
                          {supplier.address ? (
                            <>
                              <MapPinIcon className="h-3.5 w-3.5 text-content-muted shrink-0 mt-0.5" />
                              <span className="line-clamp-2">{supplier.address}</span>
                            </>
                          ) : (
                            <span className="italic text-content-muted">
                              Chưa có địa chỉ
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Collaboration scale (Products & Orders) */}
                      <td className="py-3.5 px-5 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              productCount > 0
                                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40"
                                : "bg-canvas-subtle text-content-muted border border-border"
                            }`}
                          >
                            <CubeIcon className="h-3 w-3" />
                            {productCount.toLocaleString()} SP
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              orderCount > 0
                                ? "bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/40"
                                : "bg-canvas-subtle text-content-muted border border-border"
                            }`}
                          >
                            <DocumentTextIcon className="h-3 w-3" />
                            {orderCount.toLocaleString()} đơn nhập
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-5 text-center">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                            Đang hợp tác
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                            Chưa có dữ liệu
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Edit button */}
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(supplier)}
                            title="Chỉnh sửa thông tin NCC"
                            className="p-1.5 rounded-lg text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/30 transition"
                          >
                            <PencilSquareIcon className="h-4 w-4" />
                          </button>

                          {/* Delete button */}
                          <button
                            type="button"
                            onClick={() => handleDeleteClick(supplier)}
                            title="Xóa nhà cung cấp"
                            className="p-1.5 rounded-lg text-rose-500 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          )}

          {/* PAGINATION */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <Typography variant="small" className="text-content-secondary text-xs font-medium">
              Hiển thị {filteredList.length} trên tổng số {totalElements || 0} đối tác nhà cung cấp
            </Typography>
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        </CardBody>
      </Card>

      {/* ======================================================== */}
      {/* IN-PLACE MODAL: ADD / EDIT SUPPLIER */}
      {/* ======================================================== */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800 animate-scale-up">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 rounded-xl border border-brand-100 dark:border-brand-900/40">
                  {isEditMode ? (
                    <PencilSquareIcon className="h-5 w-5" />
                  ) : (
                    <TruckIcon className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <Typography variant="h6" className="font-bold text-slate-900 dark:text-white text-base">
                    {isEditMode
                      ? "Cập nhật Nhà Cung Cấp"
                      : "Thêm Nhà Cung Cấp Mới"}
                  </Typography>
                  <Typography className="text-xs text-content-secondary">
                    {isEditMode
                      ? "Chỉnh sửa thông tin đối tác cung ứng hàng hóa"
                      : "Đăng ký thông tin nhà phân phối đối tác mới"}
                  </Typography>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-content-muted hover:text-content-primary p-1.5 rounded-xl hover:bg-canvas-subtle transition"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleFormSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="p-4 sm:p-6 flex flex-col gap-4 overflow-y-auto flex-1">
                {formError && (
                  <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/40 text-rose-700 dark:text-rose-400 text-xs">
                    <ExclamationTriangleIcon className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Supplier Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-1.5">
                    Tên Nhà Cung Cấp <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Công ty TNHH Thực Phẩm ABC, Vinamilk..."
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                  />
                </div>

                {/* Phone & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-1.5">
                      Số điện thoại
                    </label>
                    <input
                      type="text"
                      placeholder="0912 345 678"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-1.5">
                      Email liên hệ
                    </label>
                    <input
                      type="email"
                      placeholder="lienhe@doitac.vn"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                    />
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-1.5">
                    Địa chỉ trụ sở / kho bãi
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố..."
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-2.5 px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-50/70 dark:bg-slate-850/70 border-t border-slate-100 dark:border-slate-800 shrink-0">
                <Button
                  type="button"
                  variant="outlined"
                  size="sm"
                  onClick={() => setModalOpen(false)}
                  disabled={formLoading}
                  className="normal-case font-semibold text-xs border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl"
                >
                  Hủy bỏ
                </Button>

                <Button
                  type="submit"
                  size="sm"
                  disabled={formLoading}
                  className="normal-case font-semibold text-xs bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-xs flex items-center gap-2"
                >
                  {formLoading && <ArrowPathIcon className="h-4 w-4 animate-spin" />}
                  {isEditMode ? "Lưu thay đổi" : "Tạo nhà cung cấp"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SAFE DELETE CONFIRMATION / BLOCKED MODAL */}
      {/* ======================================================== */}
      {deleteModalOpen && selectedSupplier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-800 animate-scale-up">
            <div className="p-6 text-center">
              {(selectedSupplier.productCount || 0) > 0 ||
              (selectedSupplier.importOrderCount || 0) > 0 ? (
                /* BLOCKED CASE: Supplier has linked products or import orders */
                <>
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
                    <ExclamationTriangleIcon className="h-7 w-7" />
                  </div>
                  <Typography variant="h5" className="font-bold text-slate-900 dark:text-white text-lg">
                    Không thể xóa nhà cung cấp!
                  </Typography>
                  <Typography className="text-xs text-content-secondary mt-2">
                    Đối tác{" "}
                    <span className="font-bold text-content-primary">
                      "{selectedSupplier.name}"
                    </span>{" "}
                    đang có ràng buộc với dữ liệu kho hàng:
                  </Typography>

                  <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800/40 text-left text-xs text-amber-900 dark:text-amber-300 leading-relaxed">
                    <ul className="list-disc ml-4 space-y-1">
                      <li>
                        Đang liên kết với{" "}
                        <strong className="text-amber-800 dark:text-amber-200">
                          {selectedSupplier.productCount || 0} sản phẩm
                        </strong>
                      </li>
                      <li>
                        Có{" "}
                        <strong className="text-amber-800 dark:text-amber-200">
                          {selectedSupplier.importOrderCount || 0} đơn nhập hàng
                        </strong>{" "}
                        trong lịch sử
                      </li>
                    </ul>
                    <div className="mt-2 text-[11px] text-amber-800 dark:text-amber-300">
                      💡 Để đảm bảo tính toàn vẹn chứng từ kế toán và kho, bạn không thể xóa nhà cung cấp đã có giao dịch. Hãy chuyển liên kết sản phẩm trước nếu muốn dọn dẹp.
                    </div>
                  </div>

                  <div className="mt-6 flex justify-center">
                    <Button
                      size="sm"
                      onClick={() => setDeleteModalOpen(false)}
                      className="normal-case font-semibold text-xs px-6 bg-slate-800 hover:bg-slate-700 text-white rounded-xl shadow-xs"
                    >
                      Đã hiểu
                    </Button>
                  </div>
                </>
              ) : (
                /* SAFE CASE: 0 products & 0 import orders */
                <>
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40">
                    <TrashIcon className="h-7 w-7" />
                  </div>
                  <Typography variant="h5" className="font-bold text-slate-900 dark:text-white text-lg">
                    Xác nhận xóa nhà cung cấp?
                  </Typography>
                  <Typography className="text-xs text-content-secondary mt-2">
                    Bạn có chắc chắn muốn xóa đối tác{" "}
                    <span className="font-bold text-content-primary">
                      "{selectedSupplier.name}"
                    </span>
                    ? Thao tác này sẽ xóa hoàn toàn khỏi danh bạ đối tác.
                  </Typography>

                  <div className="mt-6 flex items-center justify-center gap-3">
                    <Button
                      variant="outlined"
                      size="sm"
                      onClick={() => setDeleteModalOpen(false)}
                      className="normal-case font-semibold text-xs border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl"
                    >
                      Hủy bỏ
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleConfirmDelete}
                      className="normal-case font-semibold text-xs bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-xs"
                    >
                      Xác nhận xóa
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Suppliers;
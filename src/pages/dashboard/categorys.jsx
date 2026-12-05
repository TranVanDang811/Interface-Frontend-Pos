import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  Card,
  CardBody,
  Typography,
  Button,
} from "@material-tailwind/react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCategories,
  fetchCategorySummary,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/features/category/categoryThunks";
import { showAlert } from "@/features/alert/alertSlice";
import Pagination from "@/utils/Pagination";
import {
  PageHeader,
  StatCard,
  TableSkeleton,
  EmptyState,
} from "@/components/common";
import {
  TagIcon,
  ArchiveBoxIcon,
  FolderMinusIcon,
  CubeIcon,
  FolderIcon,
  FolderPlusIcon,
  PencilSquareIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClipboardDocumentCheckIcon,
  CheckIcon,
} from "@heroicons/react/24/solid";

export function Categories() {
  const dispatch = useDispatch();

  // Redux state
  const { list, loading, page, totalPages, totalElements, summary } = useSelector(
    (state) => state.category
  );

  // Local filter states
  const [keyword, setKeyword] = useState("");
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL, HAS_PRODUCTS, EMPTY
  const [pageSize, setPageSize] = useState(10);

  // Modal Add / Edit state
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  // Warning / Confirmation Modal for Safe Delete
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Load data & summary
  const loadData = useCallback(
    (pageNumber = 1) => {
      dispatch(
        fetchCategories({
          page: pageNumber,
          size: pageSize,
          keyword: appliedKeyword.trim(),
        })
      );
      dispatch(fetchCategorySummary());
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

  // Handle Search submit & clear
  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    setAppliedKeyword(keyword);
  };

  const handleClearSearch = () => {
    setKeyword("");
    setAppliedKeyword("");
  };

  // Handle Page Change (1-based from Pagination component)
  const handlePageChange = (newPage) => {
    dispatch(
      fetchCategories({
        page: newPage,
        size: pageSize,
        keyword: appliedKeyword.trim(),
      })
    );
  };

  // Client-side status filter applied to current page list (or for display)
  const filteredList = useMemo(() => {
    if (!Array.isArray(list)) return [];
    if (statusFilter === "HAS_PRODUCTS") {
      return list.filter((c) => (c.productCount || 0) > 0);
    }
    if (statusFilter === "EMPTY") {
      return list.filter((c) => (c.productCount || 0) === 0);
    }
    return list;
  }, [list, statusFilter]);

  // KPI counts
  const kpiData = useMemo(() => {
    const totalCats = summary?.totalCategories ?? totalElements ?? 0;
    const withProds = summary?.categoriesWithProducts ?? 0;
    const emptyCats = summary?.emptyCategories ?? 0;
    const totalProds = summary?.totalProducts ?? 0;

    return {
      totalCategories: totalCats,
      categoriesWithProducts: withProds,
      emptyCategories: emptyCats,
      totalProducts: totalProds,
    };
  }, [summary, totalElements]);

  // Copy ID to clipboard
  const handleCopyId = (id) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Open Add Modal
  const handleOpenAddModal = () => {
    setIsEditMode(false);
    setEditingId(null);
    setFormData({ name: "", description: "", prefixCode: "" });
    setFormError(null);
    setModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (cat) => {
    setIsEditMode(true);
    setEditingId(cat.id);
    setFormData({
      name: cat.name || "",
      description: cat.description || "",
      prefixCode: cat.prefixCode || "",
    });
    setFormError(null);
    setModalOpen(true);
  };

  // Submit Add / Edit Form
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError("Vui lòng nhập tên danh mục");
      return;
    }

    setFormLoading(true);
    setFormError(null);

    try {
      if (isEditMode) {
        const action = await dispatch(
          updateCategory({
            id: editingId,
            name: formData.name.trim(),
            description: formData.description.trim(),
            prefixCode: formData.prefixCode?.trim() || undefined,
          })
        );
        if (updateCategory.fulfilled.match(action)) {
          setModalOpen(false);
          loadData(page + 1);
          dispatch(showAlert({ message: "Cập nhật danh mục thành công!", type: "green" }));
        } else {
          setFormError(
            action.payload?.message || "Không thể cập nhật danh mục. Vui lòng kiểm tra lại."
          );
        }
      } else {
        const action = await dispatch(
          createCategory({
            name: formData.name.trim(),
            description: formData.description.trim(),
            prefixCode: formData.prefixCode?.trim() || undefined,
          })
        );
        if (createCategory.fulfilled.match(action)) {
          setModalOpen(false);
          loadData(1);
          dispatch(showAlert({ message: "Tạo danh mục mới thành công!", type: "green" }));
        } else {
          setFormError(
            action.payload?.message || "Không thể thêm mới danh mục. Có thể tên đã tồn tại."
          );
        }
      }
    } catch (err) {
      setFormError("Đã xảy ra lỗi kết nối!");
    } finally {
      setFormLoading(false);
    }
  };

  // Prompt delete action
  const handleDeleteClick = (cat) => {
    setSelectedCategory(cat);
    setDeleteModalOpen(true);
  };

  // Execute safe delete
  const handleConfirmDelete = async () => {
    if (!selectedCategory) return;
    try {
      const action = await dispatch(deleteCategory(selectedCategory.id));
      if (deleteCategory.fulfilled.match(action)) {
        setDeleteModalOpen(false);
        setSelectedCategory(null);
        loadData(page + 1);
        dispatch(showAlert({ message: "Xóa danh mục thành công!", type: "green" }));
      } else {
        dispatch(showAlert({ message: action.payload?.message || "Lỗi khi xóa danh mục!", type: "red" }));
      }
    } catch (err) {
      dispatch(showAlert({ message: "Lỗi kết nối khi xóa danh mục!", type: "red" }));
    }
  };

  return (
    <div className="mt-4 mb-8 flex flex-col gap-6">
      {/* HEADER SECTION */}
      <PageHeader
        icon={TagIcon}
        title="Quản Lý Danh Mục Sản Phẩm"
        subtitle="Phân loại ngành hàng, cấu trúc danh mục và kiểm soát số lượng sản phẩm liên kết"
        breadcrumbs={[
          { label: "Hàng hóa", path: "/dashboard/products" },
          { label: "Danh mục" },
        ]}
        action={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outlined"
              onClick={() => loadData(page)}
              className="flex items-center gap-2 normal-case py-2.5 px-3.5 font-semibold border-border text-content-secondary hover:text-content-primary bg-surface hover:bg-surface-elevated rounded-xl transition text-xs"
            >
              <ArrowPathIcon className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Làm mới
            </Button>

            <Button
              size="sm"
              onClick={handleOpenAddModal}
              className="flex items-center gap-2 normal-case py-2.5 px-4 font-semibold bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-sm transition text-xs"
            >
              <FolderPlusIcon className="h-4 w-4" />
              + Thêm Danh mục
            </Button>
          </div>
        }
      />

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Tổng Số Danh Mục"
          value={kpiData.totalCategories.toLocaleString()}
          subtitle="Ngành hàng đang quản lý"
          icon={TagIcon}
          iconColor="brand"
        />

        <StatCard
          title="Đang Có Sản Phẩm"
          value={kpiData.categoriesWithProducts.toLocaleString()}
          subtitle="Đang kinh doanh hoạt động"
          icon={ArchiveBoxIcon}
          iconColor="emerald"
        />

        <StatCard
          title="Danh Mục Trống"
          value={kpiData.emptyCategories.toLocaleString()}
          subtitle="Chưa gán sản phẩm nào"
          icon={FolderMinusIcon}
          iconColor="amber"
        />

        <StatCard
          title="Tổng Số Sản Phẩm"
          value={kpiData.totalProducts.toLocaleString()}
          subtitle="Phân bổ trong hệ thống"
          icon={CubeIcon}
          iconColor="purple"
        />
      </div>

      {/* FILTER & SEARCH BAR */}
      <Card className="border border-border bg-surface shadow-pos-card p-4 sm:p-5 rounded-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Tìm theo tên danh mục, mô tả..."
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

          {/* Filter controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Status filter pills */}
            <div className="inline-flex flex-wrap rounded-xl border border-border p-0.5 bg-canvas-subtle text-xs font-semibold text-content-secondary gap-0.5">
              <button
                type="button"
                onClick={() => setStatusFilter("ALL")}
                className={`px-3 py-1.5 rounded-lg transition-all ${statusFilter === "ALL"
                  ? "bg-surface text-brand-600 dark:text-accent-400 shadow-xs font-semibold"
                  : "text-content-secondary hover:text-content-primary"
                  }`}
              >
                Tất cả ({totalElements || 0})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("HAS_PRODUCTS")}
                className={`px-3 py-1.5 rounded-lg transition-all ${statusFilter === "HAS_PRODUCTS"
                  ? "bg-surface text-emerald-600 dark:text-emerald-400 shadow-xs font-semibold"
                  : "text-content-secondary hover:text-content-primary"
                  }`}
              >
                Có sản phẩm
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("EMPTY")}
                className={`px-3 py-1.5 rounded-lg transition-all ${statusFilter === "EMPTY"
                  ? "bg-surface text-amber-600 dark:text-amber-400 shadow-xs font-semibold"
                  : "text-content-secondary hover:text-content-primary"
                  }`}
              >
                Danh mục trống
              </button>
            </div>

            {/* Page size select */}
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

      {/* CATEGORIES TABLE */}
      <Card className="border border-border bg-surface shadow-pos-card rounded-2xl overflow-hidden">
        <CardBody className="overflow-x-auto p-0">
          {loading ? (
            <TableSkeleton rows={8} cols={6} />
          ) : filteredList.length === 0 ? (
            <div className="p-12">
              <EmptyState
                icon={FolderMinusIcon}
                title="Không tìm thấy danh mục nào"
                description={
                  appliedKeyword
                    ? `Không có kết quả khớp với từ khóa "${appliedKeyword}". Hãy thử tìm kiếm bằng từ khóa khác.`
                    : "Hệ thống chưa có danh mục sản phẩm nào. Hãy bấm '+ Thêm Danh mục' để tạo mới."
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
                      + Thêm Danh mục
                    </Button>
                  )
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] table-auto text-left">
                <thead>
                  <tr className="bg-canvas-subtle/80 border-b border-border text-content-secondary text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-3.5 px-5">Mã Danh mục</th>
                    <th className="py-3.5 px-5">Tên Danh mục</th>
                    <th className="py-3.5 px-5">Mô tả</th>
                    <th className="py-3.5 px-5 text-center">Số lượng Sản phẩm</th>
                    <th className="py-3.5 px-5 text-center">Trạng thái</th>
                    <th className="py-3.5 px-5 text-right">Thao tác</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-border">
                  {filteredList.map((category) => {
                    const productCount = category.productCount || 0;
                    const hasProducts = productCount > 0;

                    return (
                      <tr
                        key={category.id}
                        className="hover:bg-brand-50/30 dark:hover:bg-surface-elevated transition-colors"
                      >
                        {/* ID with Copy */}
                        <td className="py-3.5 px-5">
                          <button
                            type="button"
                            onClick={() => handleCopyId(category.id)}
                            title="Bấm để sao chép ID"
                            className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-elevated hover:bg-brand-50 dark:hover:bg-brand-950/40 border border-border text-xs font-mono font-medium text-content-primary hover:text-brand-600 dark:hover:text-brand-400 transition"
                          >
                            <span className="max-w-[130px] truncate">{category.id}</span>
                            {copiedId === category.id ? (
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
                              <FolderIcon className="h-4 w-4" />
                            </div>
                            <Typography className="text-xs font-bold text-content-primary">
                              {category.name}
                            </Typography>
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <Typography className="text-xs font-bold text-content-primary">
                                {category.name}
                              </Typography>
                              {category.prefixCode && (
                                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/40" title="Tiền tố mã sản phẩm (2 số đầu)">
                                  {category.prefixCode}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Product Count */}
                        <td className="py-3.5 px-5 text-center">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${hasProducts
                              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40"
                              : "bg-surface-elevated text-content-secondary border border-border"
                              }`}
                          >
                            <CubeIcon className="h-3.5 w-3.5" />
                            {productCount.toLocaleString()} sản phẩm
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-5 text-center">
                          {hasProducts ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                              Đang hoạt động
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                              Danh mục trống
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Edit button */}
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(category)}
                              title="Chỉnh sửa danh mục"
                              className="p-1.5 rounded-lg text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/30 transition"
                            >
                              <PencilSquareIcon className="h-4 w-4" />
                            </button>

                            {/* Delete button */}
                            <button
                              type="button"
                              onClick={() => handleDeleteClick(category)}
                              title="Xóa danh mục"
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
          <div className="p-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
            <Typography variant="small" className="text-content-secondary text-xs font-medium">
              Hiển thị {filteredList.length} trên tổng số {totalElements || 0} danh mục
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
      {/* IN-PLACE MODAL: ADD / EDIT CATEGORY */}
      {/* ======================================================== */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 animate-fade-in">
          <div className="bg-surface rounded-2xl shadow-pos-modal w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden border border-border animate-scale-up">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-canvas-subtle/50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 rounded-xl border border-brand-100 dark:border-brand-900/40">
                  {isEditMode ? (
                    <PencilSquareIcon className="h-5 w-5" />
                  ) : (
                    <FolderPlusIcon className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <Typography variant="h6" className="font-bold text-content-primary text-base">
                    {isEditMode ? "Cập nhật Danh mục" : "Thêm Danh mục Mới"}
                  </Typography>
                  <Typography className="text-xs text-content-secondary">
                    {isEditMode
                      ? "Chỉnh sửa tên hoặc mô tả danh mục sản phẩm"
                      : "Tạo danh mục mới để phân loại sản phẩm trong kho"}
                  </Typography>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-content-muted hover:text-content-primary p-1.5 rounded-xl hover:bg-surface-elevated transition"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleFormSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="p-4 sm:p-6 flex flex-col gap-4 overflow-y-auto flex-1">
                {formError && (
                  <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/40 text-rose-700 dark:text-rose-400 text-xs">
                    <ExclamationTriangleIcon className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Name */}
                <div>
                  <label className="block text-xs font-bold text-content-secondary uppercase tracking-wide mb-1.5">
                    Tên Danh mục <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Đồ uống, Bánh kẹo, Thực phẩm đông lạnh..."
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-surface border border-border rounded-xl text-xs text-content-primary placeholder-content-muted focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                  />
                  <span className="text-[11px] text-content-secondary mt-1 block">
                    Tên danh mục cần ngắn gọn, rõ ràng và không được trùng lặp.
                  </span>
                </div>

                {/* Prefix Code */}
                <div>
                  <label className="block text-xs font-bold text-content-secondary uppercase tracking-wide mb-1.5">
                    Mã tiền tố sản phẩm (2 chữ số)
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    placeholder="Tự động (VD: 11, 12... hoặc 99 cho Nguyên liệu)"
                    value={formData.prefixCode || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, prefixCode: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-surface border border-border rounded-xl text-xs font-mono font-bold text-content-primary placeholder-content-muted focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                  />
                  <span className="text-[11px] text-content-secondary mt-1 block">
                    Để trống nếu muốn hệ thống tự cấp tiền tố tiếp theo (11, 12...). Nguyên liệu quy định là 99.
                  </span>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-content-secondary uppercase tracking-wide mb-1.5">
                    Mô tả Danh mục
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Mô tả tóm tắt về nhóm sản phẩm này (tùy chọn)..."
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-surface border border-border rounded-xl text-xs text-content-primary placeholder-content-muted focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-2.5 px-4 sm:px-6 py-3.5 sm:py-4 bg-canvas-subtle/70 border-t border-border shrink-0">
                <Button
                  type="button"
                  variant="outlined"
                  size="sm"
                  onClick={() => setModalOpen(false)}
                  disabled={formLoading}
                  className="normal-case font-semibold text-xs border-border text-content-secondary hover:text-content-primary bg-surface hover:bg-surface-elevated rounded-xl"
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
                  {isEditMode ? "Lưu thay đổi" : "Tạo danh mục"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SAFE DELETE CONFIRMATION / BLOCKED MODAL */}
      {/* ======================================================== */}
      {deleteModalOpen && selectedCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in">
          <div className="bg-surface rounded-2xl shadow-pos-modal w-full max-w-md overflow-hidden border border-border animate-scale-up">
            {/* Header */}
            <div className="p-6 text-center">
              {(selectedCategory.productCount || 0) > 0 ? (
                /* BLOCKED CASE: Category has linked products */
                <>
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
                    <ExclamationTriangleIcon className="h-7 w-7" />
                  </div>
                  <Typography variant="h5" className="font-bold text-content-primary text-lg">
                    Không thể xóa danh mục!
                  </Typography>
                  <Typography className="text-xs text-content-secondary mt-2">
                    Danh mục{" "}
                    <span className="font-bold text-content-primary">
                      "{selectedCategory.name}"
                    </span>{" "}
                    hiện đang chứa{" "}
                    <span className="font-bold text-amber-600 dark:text-amber-400">
                      {selectedCategory.productCount} sản phẩm
                    </span>
                    .
                  </Typography>
                  <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800/40 text-left text-xs text-amber-900 dark:text-amber-300 leading-relaxed">
                    💡 <strong>Để xóa danh mục này an toàn:</strong>
                    <ul className="list-disc ml-4 mt-1 space-y-1">
                      <li>Chuyển các sản phẩm thuộc danh mục này sang danh mục khác, hoặc</li>
                      <li>Xóa các sản phẩm liên kết trước khi xóa danh mục.</li>
                    </ul>
                  </div>

                  <div className="mt-6 flex justify-center">
                    <Button
                      size="sm"
                      onClick={() => setDeleteModalOpen(false)}
                      className="normal-case font-semibold text-xs px-6 bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-xs"
                    >
                      Đã hiểu
                    </Button>
                  </div>
                </>
              ) : (
                /* SAFE CASE: Category has 0 products */
                <>
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40">
                    <TrashIcon className="h-7 w-7" />
                  </div>
                  <Typography variant="h5" className="font-bold text-content-primary text-lg">
                    Xác nhận xóa danh mục?
                  </Typography>
                  <Typography className="text-xs text-content-secondary mt-2">
                    Bạn có chắc chắn muốn xóa danh mục{" "}
                    <span className="font-bold text-content-primary">
                      "{selectedCategory.name}"
                    </span>
                    ? Thao tác này không thể hoàn tác.
                  </Typography>

                  <div className="mt-6 flex items-center justify-center gap-3">
                    <Button
                      variant="outlined"
                      size="sm"
                      onClick={() => setDeleteModalOpen(false)}
                      className="normal-case font-semibold text-xs border-border text-content-secondary hover:text-content-primary bg-surface hover:bg-surface-elevated rounded-xl"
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

export default Categories;
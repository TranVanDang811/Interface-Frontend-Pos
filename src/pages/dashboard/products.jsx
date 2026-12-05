import {
  Card,
  CardBody,
  Typography,
  Button,
} from "@material-tailwind/react";

import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import {
  changeProductStatus,
  deleteProduct,
  fetchProducts,
  updateProduct,
  fetchProductStatistics,
  generateProductCode,
} from "@/features/product/productThunks";
import { fetchCategories } from "@/features/category/categoryThunks";
import { fetchSuppliers } from "@/features/supplier/supplierThunks";
import { showAlert } from "@/features/alert/alertSlice";
import { useNavigate } from "react-router-dom";
import {
  XMarkIcon,
  PencilSquareIcon,
  TrashIcon,
  FunnelIcon,
  ArrowPathIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  CubeIcon,
  ArchiveBoxIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  NoSymbolIcon,
} from "@heroicons/react/24/solid";
import Pagination from "@/utils/Pagination";
import {
  ConfirmDialog,
  StatusBadge,
  TableSkeleton,
  EmptyState,
  PageHeader,
  StatCard,
} from "@/components/common";

export function Products() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Filters
  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const pageSize = 10;

  // Edit modal state
  const [editingProduct, setEditingProduct] = useState(null);
  const [editForm, setEditForm] = useState({
    productCode: "",
    name: "",
    price: "",
    cost: "",
    unit: "",
    stock: "",
    categoryName: "",
    supplierName: "",
    status: "",
  });
  const [editImage, setEditImage] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState("");
  const [submittingEdit, setSubmittingEdit] = useState(false);

  // Confirm dialog state (thay thế window.confirm & alert)
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: "",
    message: "",
    confirmColor: "red",
    confirmText: "Xác nhận",
    onConfirm: null,
  });

  const { list, loading, page, totalPages, totalElements, statistics } = useSelector(
    (state) => state.product
  );
  const categories = useSelector((state) => state.category.list) || [];
  const suppliers = useSelector((state) => state.supplier.list) || [];

  // Load danh mục, nhà cung cấp, thống kê và sản phẩm
  useEffect(() => {
    dispatch(fetchCategories({ page: 1, size: 100 }));
    dispatch(fetchSuppliers({ page: 1, size: 100 }));
    dispatch(fetchProductStatistics());
    loadData(1);
  }, [dispatch]);

  const loadData = (
    pageIndex = 1,
    customKeyword = keyword,
    customCategory = selectedCategory,
    customStatus = selectedStatus
  ) => {
    dispatch(
      fetchProducts({
        keyword: customKeyword.trim() || undefined,
        categoryName: customCategory || undefined,
        status: customStatus || undefined,
        page: pageIndex,
        size: pageSize,
      })
    );
  };

  const handlePageChange = (newPage) => {
    loadData(newPage);
  };

  const handleSearch = (e) => {
    e?.preventDefault();
    loadData(1);
  };

  const handleResetFilters = () => {
    setKeyword("");
    setSelectedCategory("");
    setSelectedStatus("");
    loadData(1, "", "", "");
  };

  // Mở modal sửa sản phẩm
  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setEditForm({
      productCode: product.productCode || "",
      name: product.name || "",
      price: product.price ?? "",
      cost: product.cost ?? "",
      unit: product.unit || "",
      stock: product.stock ?? 0,
      categoryName: product.category?.name || "",
      supplierName: product.supplier?.name || "",
      status: product.status || "ACTIVE",
    });
    setEditImage(null);
    setEditImagePreview(product.imageUrl || "");
  };

  const handleCloseEditModal = () => {
    setEditingProduct(null);
    setSubmittingEdit(false);
  };

  const handleEditChange = async (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
    if (name === "categoryName" && value) {
      const cat = categories.find((c) => c.name === value);
      const expectedPrefix = cat?.prefixCode;
      if (expectedPrefix && (!editForm.productCode || !editForm.productCode.startsWith(expectedPrefix))) {
        try {
          const res = await dispatch(generateProductCode(value)).unwrap();
          if (res?.productCode) {
            setEditForm((prev) => ({ ...prev, categoryName: value, productCode: res.productCode }));
          }
        } catch (err) {
          console.warn("Could not auto-generate product code on category change", err);
        }
      }
    }
  };

  const handleAutoGenerateEditCode = async () => {
    if (!editForm.categoryName) {
      dispatch(showAlert({ message: "Vui lòng chọn danh mục trước khi sinh mã", type: "amber" }));
      return;
    }
    try {
      const res = await dispatch(generateProductCode(editForm.categoryName)).unwrap();
      if (res?.productCode) {
        setEditForm((prev) => ({ ...prev, productCode: res.productCode }));
        dispatch(showAlert({ message: `Đã sinh mã chuẩn: ${res.productCode}`, type: "green" }));
      }
    } catch (err) {
      dispatch(showAlert({ message: "Không thể sinh mã tự động", type: "red" }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditImage(file);
      setEditImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSaveEdit = async () => {
    if (!editForm.name.trim()) {
      dispatch(showAlert({ message: "Tên sản phẩm không được để trống", type: "amber" }));
      return;
    }
    const trimmedCode = editForm.productCode.trim();
    if (!trimmedCode) {
      dispatch(showAlert({ message: "Mã sản phẩm không được để trống", type: "amber" }));
      return;
    }
    if (!/^\d{6}$/.test(trimmedCode)) {
      dispatch(
        showAlert({
          message: "Mã sản phẩm phải gồm đúng 6 chữ số (VD: Nguyên liệu 990001, Danh mục 1: 110001, Danh mục 2: 120001)",
          type: "amber",
        })
      );
      return;
    }

    setSubmittingEdit(true);

    const payload = {
      ...editForm,
      price: Number(editForm.price),
      cost: editForm.cost !== "" ? Number(editForm.cost) : null,
      stock: Number(editForm.stock),
    };

    try {
      const res = await dispatch(
        updateProduct({
          id: editingProduct.id,
          product: payload,
          image: editImage,
        })
      );

      if (updateProduct.fulfilled.match(res)) {
        dispatch(
          showAlert({
            message: "Cập nhật sản phẩm thành công!",
            type: "green",
          })
        );
        handleCloseEditModal();
        loadData(page + 1);
        dispatch(fetchProductStatistics());
      } else {
        dispatch(showAlert({ message: res.payload?.message || "Cập nhật thất bại. Vui lòng kiểm tra lại mã sản phẩm!", type: "red" }));
      }
    } catch (err) {
      dispatch(showAlert({ message: "Có lỗi xảy ra khi lưu sản phẩm", type: "red" }));
    } finally {
      setSubmittingEdit(false);
    }
  };

  const handleDelete = (id) => {
    setConfirmDialog({
      open: true,
      title: "Xác nhận xóa sản phẩm",
      message:
        "Bạn có chắc muốn xóa sản phẩm này?\n\n(Lưu ý: Nếu sản phẩm đã từng phát sinh đơn hàng hoặc phiếu nhập, hệ thống sẽ tự động chuyển sang trạng thái Ngừng kinh doanh để bảo toàn dữ liệu sổ sách).",
      confirmColor: "red",
      confirmText: "Xóa sản phẩm",
      onConfirm: async () => {
        setConfirmDialog((prev) => ({ ...prev, open: false }));
        await dispatch(deleteProduct(id));
        dispatch(
          showAlert({
            message: "Đã xử lý xóa / lưu trữ sản phẩm",
            type: "blue",
          })
        );
        loadData(page + 1);
        dispatch(fetchProductStatistics());
      },
    });
  };

  const handleToggleStatus = (product) => {
    let newStatus;
    if (product.status === "ACTIVE") {
      newStatus = "OUT_OF_STOCK";
    } else if (product.status === "OUT_OF_STOCK") {
      if (product.stock <= 0) {
        dispatch(
          showAlert({
            message: "Sản phẩm có tồn kho bằng 0, không thể chuyển sang Đang bán (ACTIVE). Vui lòng nhập hàng trước!",
            type: "amber",
          })
        );
        return;
      }
      newStatus = "ACTIVE";
    } else {
      dispatch(
        showAlert({
          message: "Sản phẩm đã ngừng kinh doanh (DISCONTINUED).",
          type: "amber",
        })
      );
      return;
    }

    dispatch(
      changeProductStatus({
        id: product.id,
        status: newStatus,
      })
    ).then(() => {
      dispatch(fetchProductStatistics());
    });
  };

  const handleDiscontinue = (id) => {
    setConfirmDialog({
      open: true,
      title: "Ngừng kinh doanh",
      message: "Xác nhận ngừng kinh doanh sản phẩm này? Sản phẩm sẽ bị ẩn khỏi quầy bán hàng POS.",
      confirmColor: "amber",
      confirmText: "Ngừng KD",
      onConfirm: () => {
        setConfirmDialog((prev) => ({ ...prev, open: false }));
        dispatch(
          changeProductStatus({
            id,
            status: "DISCONTINUED",
          })
        ).then(() => {
          dispatch(fetchProductStatistics());
        });
      },
    });
  };

  return (
    <div className="mt-4 mb-8 flex flex-col gap-6 select-none">
      {/* PAGE HEADER */}
      <PageHeader
        icon={CubeIcon}
        title="Quản Lý Hàng Hóa & Sản Phẩm (Products)"
        subtitle="Theo dõi danh mục, giá bán, giá vốn bình quân gia quyền và tồn kho theo thời gian thực"
        breadcrumbs={[{ label: "Sản phẩm" }]}
        action={
          <Button
            size="sm"
            onClick={() => navigate("/dashboard/products/add")}
            className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 active:scale-95 text-white shadow-sm font-bold rounded-xl text-xs py-2.5 px-4 transition"
          >
            <PlusIcon className="h-4 w-4" />
            <span>+ Thêm Sản Phẩm Mới</span>
          </Button>
        }
      />

      {/* QUICK INVENTORY METRICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Tổng Số Sản Phẩm"
          value={(totalElements || list?.length || 0).toLocaleString()}
          subtitle="Đang quản lý trong hệ thống"
          icon={ArchiveBoxIcon}
          iconColor="brand"
          badge="Hàng hóa"
          badgeColor="brand"
        />

        <StatCard
          title="Đang Kinh Doanh"
          value={(statistics?.activeProducts ?? list.filter((p) => p.status === "ACTIVE").length).toLocaleString()}
          subtitle="Sẵn sàng bán tại quầy POS"
          icon={CheckCircleIcon}
          iconColor="emerald"
          badge="Đang bán"
          badgeColor="emerald"
        />

        <StatCard
          title="Cảnh Báo Hết Hàng"
          value={(statistics?.outOfStockProducts ?? list.filter((p) => p.stock <= 0 || p.status === "OUT_OF_STOCK").length).toLocaleString()}
          subtitle="Cần tạo phiếu nhập bổ sung"
          icon={ExclamationTriangleIcon}
          iconColor="rose"
          badge="Hết tồn kho"
          badgeColor="rose"
        />

        <StatCard
          title="Danh Mục Hoạt Động"
          value={`${categories.filter((c) => c.name !== "INGREDIENT").length} danh mục`}
          subtitle="Nhóm phân loại hàng hóa"
          icon={CubeIcon}
          iconColor="purple"
          badge="Phân loại"
          badgeColor="purple"
        />
      </div>

      {/* PRODUCT LIST & FILTERS CARD */}
      <Card className="border border-border bg-surface shadow-pos-card rounded-2xl overflow-hidden">
        {/* BỘ LỌC TÌM KIẾM */}
        <div className="p-4 sm:p-5 border-b border-border bg-canvas-subtle/70 flex flex-wrap items-end gap-3">
          {/* Ô tìm kiếm đa năng */}
          <div className="flex flex-col w-full sm:w-auto sm:flex-1 sm:min-w-[240px]">
            <label className="text-xs font-bold text-content-secondary mb-1">
              Tìm kiếm (Tên hoặc Mã SP)
            </label>
            <div className="relative">
              <MagnifyingGlassIcon className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-content-muted" />
              <input
                type="text"
                placeholder="Nhập tên món hoặc mã sản phẩm..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                }}
                className="w-full h-10 pl-10 pr-9 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary transition"
              />
              {keyword && (
                <XMarkIcon
                  onClick={() => {
                    setKeyword("");
                    loadData(1, "", selectedCategory, selectedStatus);
                  }}
                  className="h-4 w-4 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-content-muted hover:text-red-500"
                />
              )}
            </div>
          </div>

          {/* Lọc theo danh mục */}
          <div className="flex flex-col w-full sm:w-auto sm:min-w-[170px]">
            <label className="text-xs font-bold text-content-secondary mb-1">
              Danh mục
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedCategory(val);
                loadData(1, keyword, val, selectedStatus);
              }}
              className="h-10 px-3 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
            >
              <option value="">Tất cả danh mục</option>
              {categories.map((c) => (
                <option key={c.id || c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Lọc theo trạng thái */}
          <div className="flex flex-col w-full sm:w-auto sm:min-w-[160px]">
            <label className="text-xs font-bold text-content-secondary mb-1">
              Trạng thái
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedStatus(val);
                loadData(1, keyword, selectedCategory, val);
              }}
              className="h-10 px-3 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="ACTIVE">Đang bán (ACTIVE)</option>
              <option value="OUT_OF_STOCK">Hết hàng (OUT_OF_STOCK)</option>
              <option value="DISCONTINUED">Ngừng bán (DISCONTINUED)</option>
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
            onClick={handleResetFilters}
          >
            <ArrowPathIcon className="h-3.5 w-3.5" />
            <span>Làm mới</span>
          </Button>
        </div>

        {/* BẢNG DỮ LIỆU */}
        <CardBody className="overflow-x-auto px-0 pt-0 pb-2">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] table-auto text-left">
              <thead>
                <tr className="bg-canvas-subtle/80 border-b border-border">
                  {[
                    "Hình ảnh",
                    "Mã SP",
                    "Tên sản phẩm",
                    "Danh mục",
                    "Giá bán",
                    "Giá vốn (BQ)",
                    "Tồn kho",
                    "ĐVT",
                    "Trạng thái",
                    "Thao tác",
                  ].map((el) => (
                    <th key={el} className="py-3.5 px-4 text-[11px] font-bold uppercase text-content-secondary tracking-wider">
                      {el}
                    </th>
                  ))}
                </tr>
              </thead>

              {loading ? (
                <TableSkeleton rows={pageSize} cols={10} />
              ) : !list || list.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={10} className="p-8">
                      <EmptyState
                        title="Không tìm thấy sản phẩm"
                        description="Thử thay đổi từ khóa hoặc đặt lại bộ lọc trạng thái/danh mục để tìm kiếm."
                        actionText="Đặt lại bộ lọc"
                        onAction={handleResetFilters}
                      />
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody className="divide-y divide-border">
                  {list.map((product) => {
                    const isOutOfStock = product.stock <= 0 || product.status === "OUT_OF_STOCK";
                    const isLowStock = product.stock > 0 && product.stock <= 5;

                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-brand-50/30 dark:hover:bg-surface-elevated transition-colors"
                      >
                        {/* Hình ảnh */}
                        <td className="py-3 px-4">
                          <img
                            src={product.imageUrl || "https://images.unsplash.com/photo-1544816155-12df9643f363?w=80"}
                            alt={product.name}
                            className="w-11 h-11 object-contain rounded-xl bg-canvas-subtle border border-border"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://images.unsplash.com/photo-1544816155-12df9643f363?w=80";
                            }}
                          />
                        </td>

                        {/* Mã SP */}
                        <td className="py-3 px-4">
                          <span className="font-mono text-xs font-bold text-brand-600 dark:text-accent-400 bg-brand-50 dark:bg-brand-950/40 px-2 py-0.5 rounded border border-brand-200 dark:border-brand-900/50">
                            {product.productCode}
                          </span>
                        </td>

                        {/* Tên sản phẩm */}
                        <td className="py-3 px-4">
                          <div
                            className="text-xs font-bold text-content-primary max-w-[210px] truncate"
                            title={product.name}
                          >
                            {product.name}
                          </div>
                          <div className="text-[11px] text-content-secondary mt-0.5 truncate max-w-[210px]">
                            NCC: {product.supplier?.name || "Chưa gán"}
                          </div>
                        </td>

                        {/* Danh mục */}
                        <td className="py-3 px-4">
                          <span className="text-xs bg-canvas-subtle text-content-secondary px-2.5 py-0.5 rounded-full font-semibold border border-border">
                            {product.category?.name || "Chưa phân loại"}
                          </span>
                        </td>

                        {/* Giá bán */}
                        <td className="py-3 px-4">
                          <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
                            {product.price?.toLocaleString()} đ
                          </span>
                        </td>

                        {/* Giá vốn bình quân */}
                        <td className="py-3 px-4">
                          <span className="font-mono text-xs text-content-secondary">
                            {product.cost ? `${product.cost.toLocaleString()} đ` : "—"}
                          </span>
                        </td>

                        {/* Tồn kho có cảnh báo */}
                        <td className="py-3 px-4">
                          {isOutOfStock ? (
                            <span className="inline-block text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 px-2 py-0.5 rounded border border-red-200 dark:border-red-900/60">
                              0 (Hết hàng)
                            </span>
                          ) : isLowStock ? (
                            <span className="inline-block text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-900/60">
                              {product.stock} (Sắp hết)
                            </span>
                          ) : (
                            <span className="text-xs font-black text-content-primary">
                              {product.stock}
                            </span>
                          )}
                        </td>

                        {/* Đơn vị tính */}
                        <td className="py-3 px-4">
                          <span className="text-xs text-content-secondary uppercase font-medium">
                            {product.unit || "—"}
                          </span>
                        </td>

                        {/* Trạng thái */}
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => {
                              if (product.status !== "DISCONTINUED") {
                                handleToggleStatus(product);
                              }
                            }}
                            className={
                              product.status !== "DISCONTINUED"
                                ? "cursor-pointer hover:opacity-80 transition"
                                : "opacity-60 cursor-not-allowed"
                            }
                            title={
                              product.status !== "DISCONTINUED"
                                ? "Bấm để chuyển nhanh giữa Đang bán & Hết hàng"
                                : "Sản phẩm đã ngừng kinh doanh"
                            }
                          >
                            <StatusBadge status={product.status} />
                          </button>
                        </td>

                        {/* Thao tác */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            {/* Nút Sửa */}
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(product)}
                              className="p-1.5 text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/40 rounded-lg transition"
                              title="Chỉnh sửa thông tin sản phẩm"
                            >
                              <PencilSquareIcon className="h-4 w-4" />
                            </button>

                            {/* Nút Ngừng kinh doanh */}
                            {product.status !== "DISCONTINUED" && (
                              <button
                                type="button"
                                onClick={() => handleDiscontinue(product.id)}
                                className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition"
                                title="Ngừng bán món này trên POS"
                              >
                                <NoSymbolIcon className="h-4 w-4" />
                              </button>
                            )}

                            {/* Nút Xóa */}
                            <button
                              type="button"
                              onClick={() => handleDelete(product.id)}
                              className="p-1.5 text-content-muted hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition"
                              title="Xóa hẳn hoặc lưu trữ sản phẩm"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              )}
            </table>
          </div>

          {/* Phân trang */}
          {!loading && list && list.length > 0 && (
            <div className="border-t border-border py-3.5 px-4 flex items-center justify-between flex-wrap gap-3">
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

      {/* ================= MODAL CHỈNH SỬA SẢN PHẨM ================= */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4">
          <div className="bg-surface rounded-2xl sm:rounded-3xl shadow-pos-modal max-w-2xl w-full max-h-[92vh] flex flex-col p-4 sm:p-6 border border-border animate-fadeIn">
            {/* Header Modal */}
            <div className="flex justify-between items-center pb-4 border-b border-border">
              <div>
                <Typography variant="h6" className="font-black text-content-primary">
                  Chỉnh Sửa Thông Tin Sản Phẩm
                </Typography>
                <Typography variant="small" className="text-content-secondary text-xs">
                  Cập nhật giá bán, giá vốn, danh mục, nhà cung cấp và ảnh đại diện
                </Typography>
              </div>
              <button
                onClick={handleCloseEditModal}
                className="text-content-muted hover:text-content-primary p-1 rounded-lg transition"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 text-xs sm:text-sm overflow-y-auto flex-1 pr-1">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-content-secondary">
                    Mã sản phẩm (6 chữ số) *
                  </label>
                  {editForm.categoryName && (
                    <button
                      type="button"
                      onClick={handleAutoGenerateEditCode}
                      className="text-[11px] text-brand-600 hover:text-brand-700 font-bold hover:underline cursor-pointer"
                    >
                      ⚡ Lấy mã tự động
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  name="productCode"
                  maxLength={6}
                  value={editForm.productCode}
                  onChange={handleEditChange}
                  className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary font-mono font-bold"
                />
                <span className="text-[10px] text-content-secondary mt-1 block">
                  Quy chuẩn 6 số: Nguyên liệu 99xxxx, Danh mục 1: 11xxxx, Danh mục 2: 12xxxx...
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-content-secondary mb-1">
                  Tên sản phẩm *
                </label>
                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-content-secondary mb-1">
                  Giá bán (VND) *
                </label>
                <input
                  type="number"
                  min="0"
                  name="price"
                  value={editForm.price}
                  onChange={handleEditChange}
                  className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-emerald-600 dark:text-emerald-400 font-black text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-content-secondary mb-1">
                  Giá vốn (VND)
                </label>
                <input
                  type="number"
                  min="0"
                  name="cost"
                  value={editForm.cost}
                  onChange={handleEditChange}
                  className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-content-secondary mb-1">
                  Số lượng tồn kho
                </label>
                <input
                  type="number"
                  min="0"
                  name="stock"
                  value={editForm.stock}
                  onChange={handleEditChange}
                  className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary font-black"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-content-secondary mb-1">
                  Đơn vị tính (ly, cái, kg...)
                </label>
                <input
                  type="text"
                  name="unit"
                  value={editForm.unit}
                  onChange={handleEditChange}
                  className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-content-secondary mb-1">
                  Danh mục
                </label>
                <select
                  name="categoryName"
                  value={editForm.categoryName}
                  onChange={handleEditChange}
                  className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary"
                >
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map((c) => (
                    <option key={c.id || c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-content-secondary mb-1">
                  Nhà cung cấp
                </label>
                <select
                  name="supplierName"
                  value={editForm.supplierName}
                  onChange={handleEditChange}
                  className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary"
                >
                  <option value="">-- Chọn nhà cung cấp --</option>
                  {suppliers.map((s) => (
                    <option key={s.id || s.name} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-content-secondary mb-1">
                  Trạng thái
                </label>
                <select
                  name="status"
                  value={editForm.status}
                  onChange={handleEditChange}
                  className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary"
                >
                  <option value="ACTIVE">Đang bán (ACTIVE)</option>
                  <option value="OUT_OF_STOCK">Hết hàng (OUT_OF_STOCK)</option>
                  <option value="DISCONTINUED">Ngừng bán (DISCONTINUED)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-content-secondary mb-1">
                  Ảnh sản phẩm mới (tùy chọn)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full text-xs text-content-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
                />
              </div>

              {editImagePreview && (
                <div className="col-span-1 md:col-span-2 flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-border">
                  <img
                    src={editImagePreview}
                    alt="Preview"
                    className="h-14 w-14 object-contain rounded-lg border border-border bg-white dark:bg-slate-900"
                  />
                  <Typography variant="small" className="text-xs text-content-secondary">
                    Ảnh đang sử dụng cho sản phẩm này
                  </Typography>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="flex justify-end gap-2.5 pt-4 border-t border-border shrink-0">
              <Button
                variant="outlined"
                color="blue-gray"
                size="sm"
                onClick={handleCloseEditModal}
                disabled={submittingEdit}
                className="rounded-xl border-border text-xs normal-case font-semibold"
              >
                Hủy bỏ
              </Button>
              <Button
                size="sm"
                onClick={handleSaveEdit}
                disabled={submittingEdit}
                className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs normal-case font-bold shadow-sm"
              >
                {submittingEdit ? "Đang lưu..." : "Lưu thay đổi"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Action Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmColor={confirmDialog.confirmColor}
        confirmText={confirmDialog.confirmText}
        onConfirm={confirmDialog.onConfirm}
        onClose={() => setConfirmDialog((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}

export default Products;

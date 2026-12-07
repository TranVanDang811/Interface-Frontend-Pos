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
  updateAutoReorderSettings,
  updateProductRecipes,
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
  BeakerIcon,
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
import AutoReorderFields from "@/components/product/AutoReorderFields";
import ProductRecipeModal from "@/components/product/ProductRecipeModal";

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
    productType: "READY_TO_SELL",
    recipeUnit: "",
    conversionFactor: "1",
    autoReorderEnabled: false,
    minStock: "",
    targetStock: "",
    packSize: "1",
  });
  const [editImage, setEditImage] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState("");
  const [submittingEdit, setSubmittingEdit] = useState(false);
  const [recipeModalProduct, setRecipeModalProduct] = useState(null);
  const [savingRecipes, setSavingRecipes] = useState(false);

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
  const authUser = useSelector((state) => state.auth.user);
  const isAdmin = Boolean(
    authUser?.roles?.some((r) => {
      const name = (typeof r === "string" ? r : r?.name)?.toUpperCase();
      return name === "ADMIN" || name === "ROLE_ADMIN";
    })
  );
  const isManager = Boolean(
    authUser?.roles?.some((r) => {
      const name = (typeof r === "string" ? r : r?.name)?.toUpperCase();
      return name === "MANAGE" || name === "ROLE_MANAGE";
    })
  );
  const canEditProductInfo = isAdmin;
  const canEditAutoReorder = isAdmin || isManager;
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
      productType: product.productType || "READY_TO_SELL",
      recipeUnit: product.recipeUnit || product.unit || "",
      conversionFactor: product.conversionFactor ?? 1,
      autoReorderEnabled: product.autoReorderEnabled !== false,
      minStock: product.minStock ?? 5,
      targetStock: product.targetStock ?? 20,
      packSize: product.packSize ?? 1,
    });
    setEditImage(null);
    setEditImagePreview(product.imageUrl || "");
  };

  const handleSaveRecipes = async (productId, items) => {
    setSavingRecipes(true);
    try {
      const res = await dispatch(updateProductRecipes({ id: productId, items }));
      if (updateProductRecipes.fulfilled.match(res)) {
        dispatch(showAlert({ message: "Cập nhật công thức pha chế (BOM) thành công!", type: "green" }));
        setRecipeModalProduct(null);
        loadData(page + 1);
      } else {
        dispatch(
          showAlert({
            message: res.payload?.message || "Lưu công thức thất bại. Vui lòng kiểm tra lại nguyên liệu!",
            type: "red",
          })
        );
      }
    } catch (err) {
      dispatch(showAlert({ message: "Có lỗi xảy ra khi lưu công thức", type: "red" }));
    } finally {
      setSavingRecipes(false);
    }
  };

  const handleCloseEditModal = () => {
    setEditingProduct(null);
    setSubmittingEdit(false);
  };

  const handleEditChange = async (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setEditForm((prev) => ({ ...prev, [name]: checked }));
      return;
    }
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
    const minStockNum = editForm.minStock !== "" ? Number(editForm.minStock) : null;
    const targetStockNum = editForm.targetStock !== "" ? Number(editForm.targetStock) : null;
    const packSizeNum = editForm.packSize !== "" ? Math.max(1, Number(editForm.packSize) || 1) : 1;

    if (minStockNum !== null && minStockNum < 0) {
      dispatch(showAlert({ message: "Ngưỡng đặt lại (Min) không được âm", type: "amber" }));
      return;
    }
    if (targetStockNum !== null && targetStockNum < 0) {
      dispatch(showAlert({ message: "Mức tồn mục tiêu (Target/Max) không được âm", type: "amber" }));
      return;
    }

    if (
      editForm.autoReorderEnabled &&
      minStockNum !== null &&
      targetStockNum !== null &&
      targetStockNum < minStockNum
    ) {
      dispatch(
        showAlert({
          message: "Mức tồn mục tiêu phải lớn hơn hoặc bằng ngưỡng đặt lại",
          type: "amber",
        })
      );
      return;
    }

    if (!canEditProductInfo) {
      setSubmittingEdit(true);
      try {
        const res = await dispatch(
          updateAutoReorderSettings({
            id: editingProduct.id,
            data: {
              autoReorderEnabled: Boolean(editForm.autoReorderEnabled),
              minStock: minStockNum,
              targetStock: targetStockNum,
              packSize: packSizeNum,
            },
          })
        );

        if (updateAutoReorderSettings.fulfilled.match(res)) {
          dispatch(
            showAlert({
              message: "Cập nhật ngưỡng Min / Target tự động đặt hàng thành công!",
              type: "green",
            })
          );
          handleCloseEditModal();
          loadData(page + 1);
        } else {
          dispatch(
            showAlert({
              message: res.payload?.message || "Cập nhật cấu hình tự động đặt hàng thất bại!",
              type: "red",
            })
          );
        }
      } catch (err) {
        dispatch(showAlert({ message: "Có lỗi xảy ra khi cập nhật ngưỡng đặt hàng", type: "red" }));
      } finally {
        setSubmittingEdit(false);
      }
      return;
    }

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
      productType: editForm.productType || "READY_TO_SELL",
      recipeUnit: editForm.recipeUnit?.trim() || editForm.unit?.trim() || null,
      conversionFactor: editForm.conversionFactor ? Math.max(0.001, Number(editForm.conversionFactor) || 1) : 1,
      autoReorderEnabled: editForm.productType === "PREPARED" ? false : Boolean(editForm.autoReorderEnabled),
      minStock: minStockNum,
      targetStock: targetStockNum,
      packSize: packSizeNum,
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
          canEditProductInfo ? (
            <Button
              size="sm"
              onClick={() => navigate("/dashboard/products/add")}
              className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-xs h-10 px-4 transition-colors normal-case"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Thêm sản phẩm</span>
            </Button>
          ) : null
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
          iconColor="neutral"
          badge="Phân loại"
          badgeColor="neutral"
        />
      </div>

      {/* PRODUCT LIST & FILTERS CARD */}
      <Card className="border border-border bg-surface rounded-xl overflow-hidden shadow-none">
        {/* BỘ LỌC TÌM KIẾM */}
        <div className="p-4 sm:p-5 border-b border-border bg-canvas-subtle/60 flex flex-wrap items-end gap-3">
          {/* Ô tìm kiếm đa năng */}
          <div className="flex flex-col w-full sm:w-auto sm:flex-1 sm:min-w-[240px]">
            <label className="text-xs font-semibold text-content-secondary mb-1">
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
                    <th key={el} className="py-3 px-4 text-xs font-semibold text-content-secondary">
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
                    const isPrepared = product.productType === "PREPARED";
                    const isIngredient = product.productType === "INGREDIENT" || product.category?.name === "INGREDIENT";
                    const hasRecipe = Array.isArray(product.recipes) && product.recipes.length > 0;
                    const effectiveStock =
                      isPrepared && product.availableServings != null
                        ? product.availableServings
                        : product.stock;
                    const isOutOfStock = (effectiveStock ?? 0) <= 0 || product.status === "OUT_OF_STOCK";
                    const threshold = product.minStock ?? 5;
                    const isLowStock = !isOutOfStock && (effectiveStock ?? 0) <= threshold;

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
                          <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                            {isPrepared ? (
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-800/60">
                                Chế biến (BOM){hasRecipe ? ` • ${product.recipes.length} NL` : ""}
                              </span>
                            ) : isIngredient ? (
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60">
                                Nguyên liệu (1 {product.unit} = {product.conversionFactor ?? 1} {product.recipeUnit || product.unit})
                              </span>
                            ) : null}
                            <span className="text-xs text-content-secondary truncate max-w-[180px]">
                              NCC: {product.supplier?.name || "Chưa gán"}
                            </span>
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
                            {isPrepared && product.recipeCost != null
                              ? `${Number(product.recipeCost).toLocaleString()} đ (NL)`
                              : product.cost
                                ? `${product.cost.toLocaleString()} đ`
                                : "—"}
                          </span>
                        </td>

                        {/* Tồn kho có cảnh báo */}
                        <td className="py-3 px-4">
                          <div className="flex flex-col items-start gap-1">
                            {isPrepared && hasRecipe ? (
                              <>
                                {isOutOfStock ? (
                                  <span className="inline-block text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 px-2 py-0.5 rounded border border-red-200 dark:border-red-900/60">
                                    0 (Hết NL)
                                  </span>
                                ) : isLowStock ? (
                                  <span className="inline-block text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-900/60">
                                    ~{effectiveStock} {product.unit || "ly"} (NL thấp)
                                  </span>
                                ) : (
                                  <span className="text-xs font-black text-content-primary">
                                    ~{effectiveStock} {product.unit || "ly"}
                                  </span>
                                )}
                                <span className="inline-block text-xs font-medium text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40 px-2 py-0.5 rounded border border-violet-200 dark:border-violet-800">
                                  Theo công thức NL
                                </span>
                              </>
                            ) : (
                              <>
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
                                {product.autoReorderEnabled !== false ? (
                                  <span
                                    className="inline-block text-xs font-medium text-brand-700 dark:text-accent-300 bg-brand-50 dark:bg-brand-950/40 px-2 py-0.5 rounded border border-brand-200 dark:border-brand-800"
                                    title={`Tự động đặt nhập khi tồn <= ${threshold}, mục tiêu ${product.targetStock ?? 20}`}
                                  >
                                    Auto ≤ {threshold}
                                  </span>
                                ) : (
                                  <span className="inline-block text-xs font-medium text-content-muted bg-canvas-subtle px-2 py-0.5 rounded border border-border">
                                    Tắt Auto
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                        </td>

                        {/* Đơn vị tính */}
                        <td className="py-3 px-4">
                          <span className="text-xs text-content-secondary uppercase font-medium">
                            {product.unit || "—"}
                          </span>
                        </td>

                        {/* Trạng thái */}
                        <td className="py-3 px-4">
                          {canEditProductInfo ? (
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
                          ) : (
                            <StatusBadge status={product.status} />
                          )}
                        </td>

                        {/* Thao tác */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            {/* Nút Công thức pha chế BOM (Admin chỉnh sửa, Manager xem) */}
                            {!isIngredient && canEditAutoReorder && (
                              <button
                                type="button"
                                onClick={() => setRecipeModalProduct(product)}
                                className="p-1.5 text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-950/40 rounded-lg transition cursor-pointer"
                                title={
                                  canEditProductInfo
                                    ? "Cấu hình công thức pha chế (BOM)"
                                    : "Xem công thức nguyên liệu (Chỉ Admin sửa)"
                                }
                              >
                                <BeakerIcon className="h-4 w-4" />
                              </button>
                            )}

                            {/* Nút Sửa / Cấu hình Min-Max */}
                            {(canEditProductInfo || (canEditAutoReorder && !isPrepared)) && (
                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(product)}
                                className="p-1.5 text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/40 rounded-lg transition cursor-pointer"
                                title={
                                  canEditProductInfo
                                    ? "Chỉnh sửa thông tin sản phẩm"
                                    : "Chỉnh ngưỡng Min/Target tự động đặt hàng"
                                }
                              >
                                <PencilSquareIcon className="h-4 w-4" />
                              </button>
                            )}

                            {/* Nút Ngừng kinh doanh (chỉ Admin) */}
                            {canEditProductInfo && product.status !== "DISCONTINUED" && (
                              <button
                                type="button"
                                onClick={() => handleDiscontinue(product.id)}
                                className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition cursor-pointer"
                                title="Ngừng bán món này trên POS"
                              >
                                <NoSymbolIcon className="h-4 w-4" />
                              </button>
                            )}

                            {/* Nút Xóa (chỉ Admin) */}
                            {canEditProductInfo && (
                              <button
                                type="button"
                                onClick={() => handleDelete(product.id)}
                                className="p-1.5 text-content-muted hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition cursor-pointer"
                                title="Xóa hẳn hoặc lưu trữ sản phẩm"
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
          <div className="bg-surface rounded-2xl shadow-pos-modal max-w-2xl w-full max-h-[92vh] flex flex-col p-5 sm:p-6 border border-border animate-fadeIn">
            {/* Header Modal */}
            <div className="flex justify-between items-center pb-4 border-b border-border">
              <div>
                <Typography variant="h6" className="font-black text-content-primary">
                  {canEditProductInfo
                    ? "Chỉnh Sửa Thông Tin Sản Phẩm"
                    : "Cấu Hình Tự Động Đặt Hàng (Min / Target)"}
                </Typography>
                <Typography variant="small" className="text-content-secondary text-xs">
                  {canEditProductInfo
                    ? "Cập nhật giá bán, giá vốn, danh mục, nhà cung cấp và ảnh đại diện"
                    : "Quản lý chỉ được điều chỉnh ngưỡng Min, Target và quy cách tự động đặt hàng"}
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
              {!canEditProductInfo ? (
                <div className="col-span-1 md:col-span-2 rounded-xl border border-border bg-canvas-subtle/60 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <div className="text-sm font-bold text-content-primary">
                        {editingProduct.name}
                      </div>
                      <div className="text-xs font-mono text-content-secondary">
                        Mã SP: {editingProduct.productCode} • ĐVT: {editingProduct.unit || "—"}
                      </div>
                    </div>
                    <StatusBadge status={editingProduct.status} />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-border/60 text-xs">
                    <div>
                      <span className="text-content-muted block">Tồn hiện tại</span>
                      <strong className="text-content-primary">{editingProduct.stock ?? 0}</strong>
                    </div>
                    <div>
                      <span className="text-content-muted block">Danh mục</span>
                      <strong className="text-content-primary">{editingProduct.category?.name || "—"}</strong>
                    </div>
                    <div>
                      <span className="text-content-muted block">Nhà cung cấp</span>
                      <strong className="text-content-primary">{editingProduct.supplier?.name || "—"}</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-content-secondary">
                        Mã sản phẩm (6 chữ số) *
                      </label>
                      {editForm.categoryName && (
                        <button
                          type="button"
                          onClick={handleAutoGenerateEditCode}
                          className="text-xs text-brand-600 hover:text-brand-700 font-semibold hover:underline cursor-pointer"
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
                    <span className="text-xs text-content-secondary mt-1 block">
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

                  <div>
                    <label className="block text-xs font-bold text-content-secondary mb-1">
                      Loại hàng hóa
                    </label>
                    <select
                      name="productType"
                      value={editForm.productType}
                      onChange={handleEditChange}
                      className="w-full h-10 px-3.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary"
                    >
                      <option value="READY_TO_SELL">Bán sẵn (Trừ kho trực tiếp)</option>
                      <option value="PREPARED">Món chế biến (Trừ kho theo BOM)</option>
                      <option value="INGREDIENT">Nguyên liệu pha chế</option>
                    </select>
                  </div>

                  {editForm.productType === "INGREDIENT" && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-bold text-content-secondary mb-1">
                          Đơn vị pha chế
                        </label>
                        <input
                          type="text"
                          name="recipeUnit"
                          placeholder="g, ml, cái..."
                          value={editForm.recipeUnit}
                          onChange={handleEditChange}
                          className="w-full h-10 px-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-content-secondary mb-1">
                          Hệ số quy đổi (1 {editForm.unit || "đv"} =)
                        </label>
                        <input
                          type="number"
                          min="0.001"
                          step="0.001"
                          name="conversionFactor"
                          value={editForm.conversionFactor}
                          onChange={handleEditChange}
                          className="w-full h-10 px-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 bg-canvas dark:bg-surface-elevated text-content-primary font-mono"
                        />
                      </div>
                    </div>
                  )}
                </>
              )}

              {editForm.productType === "PREPARED" ? (
                <div className="col-span-1 md:col-span-2 rounded-xl border border-violet-200 dark:border-violet-800/60 bg-violet-50/70 dark:bg-violet-950/30 p-3.5 flex items-center justify-between gap-3 flex-wrap">
                  <div className="text-xs text-violet-900 dark:text-violet-200">
                    <strong>Món chế biến (BOM):</strong> Tự động trừ kho & đặt hàng theo <em>Nguyên liệu (INGREDIENT)</em> trong công thức, không cấu hình Min/Target ở món thành phẩm.
                  </div>
                  {canEditProductInfo && (
                    <button
                      type="button"
                      onClick={() => {
                        const targetProd = editingProduct;
                        handleCloseEditModal();
                        setRecipeModalProduct(targetProd);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition cursor-pointer"
                    >
                      Chỉnh công thức BOM
                    </button>
                  )}
                </div>
              ) : (
                <AutoReorderFields
                  autoReorderEnabled={editForm.autoReorderEnabled}
                  minStock={editForm.minStock}
                  targetStock={editForm.targetStock}
                  packSize={editForm.packSize}
                  onChange={handleEditChange}
                  compact
                />
              )}

              {canEditProductInfo && editImagePreview && (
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

      {/* Modal Công Thức Pha Chế (BOM) */}
      <ProductRecipeModal
        open={Boolean(recipeModalProduct)}
        product={recipeModalProduct}
        canEdit={canEditProductInfo}
        saving={savingRecipes}
        onClose={() => setRecipeModalProduct(null)}
        onSave={handleSaveRecipes}
      />
    </div>
  );
}

export default Products;

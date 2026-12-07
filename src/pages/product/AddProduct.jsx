import {
  Card,
  CardBody,
  Typography,
  Input,
  Button,
} from "@material-tailwind/react";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createProduct, generateProductCode } from "@/features/product/productThunks";
import { fetchCategories } from "@/features/category/categoryThunks";
import { fetchSuppliers } from "@/features/supplier/supplierThunks";
import { showAlert } from "@/features/alert/alertSlice";
import AutoReorderFields from "@/components/product/AutoReorderFields";
import { useNavigate } from "react-router-dom";

export default function AddProduct() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { list: categories } = useSelector((state) => state.category);
  const { list: suppliers } = useSelector((state) => state.supplier);
  const { loading } = useSelector((state) => state.product);
  const authUser = useSelector((state) => state.auth.user);
  const isAdmin = Boolean(
    authUser?.roles?.some((r) => {
      const name = (typeof r === "string" ? r : r?.name)?.toUpperCase();
      return name === "ADMIN" || name === "ROLE_ADMIN";
    })
  );

  useEffect(() => {
    if (!isAdmin) return;
    dispatch(fetchCategories({ page: 1, size: 100 }));
    dispatch(fetchSuppliers({ page: 1, size: 100 }));
  }, [dispatch, isAdmin]);

  const [form, setForm] = useState({
    productCode: "",
    name: "",
    price: "",
    cost: "",
    unit: "",
    stock: "0",
    categoryName: "",
    supplierName: "",
    status: "OUT_OF_STOCK",
    productType: "READY_TO_SELL",
    recipeUnit: "",
    conversionFactor: "1",
    autoReorderEnabled: true,
    minStock: "5",
    targetStock: "20",
    packSize: "1",
  });

  const [image, setImage] = useState(null);

  if (!isAdmin) {
    return (
      <div className="mt-8 flex justify-center px-4">
        <Card className="w-full max-w-lg rounded-2xl border border-border bg-surface shadow-none">
          <CardBody className="p-6 text-center space-y-3">
            <Typography variant="h5" className="font-bold text-content-heading">
              Không có quyền thêm sản phẩm
            </Typography>
            <Typography variant="small" className="text-xs text-content-secondary block">
              Chỉ Quản trị viên (ADMIN) mới được thêm hoặc chỉnh sửa thông tin sản phẩm. Quản lý có thể điều chỉnh ngưỡng Min / Target tự động đặt hàng trong danh sách Sản phẩm.
            </Typography>
            <Button
              size="sm"
              onClick={() => navigate("/dashboard/products")}
              className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs normal-case font-semibold mt-2"
            >
              Quay lại danh sách Sản phẩm
            </Button>
          </CardBody>
        </Card>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setForm((prev) => ({ ...prev, [name]: checked }));
    } else if (name === "categoryName") {
      handleCategorySelect(value);
    } else if (name === "stock") {
      const numStock = Number(value);
      setForm((prev) => ({
        ...prev,
        stock: value,
        status: numStock <= 0 ? "OUT_OF_STOCK" : prev.status === "OUT_OF_STOCK" ? "ACTIVE" : prev.status,
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleCategorySelect = async (catName) => {
    const upper = (catName || "").toUpperCase();
    const inferredType =
      upper === "INGREDIENT" || upper.includes("NGUYÊN LIỆU")
        ? "INGREDIENT"
        : upper.includes("BÁNH")
          ? "READY_TO_SELL"
          : catName
            ? "PREPARED"
            : "READY_TO_SELL";
    setForm((prev) => ({
      ...prev,
      categoryName: catName,
      productType: inferredType,
      autoReorderEnabled: inferredType === "PREPARED" ? false : prev.autoReorderEnabled,
      status: inferredType === "PREPARED" ? "ACTIVE" : prev.status,
    }));
    if (catName) {
      try {
        const res = await dispatch(generateProductCode(catName)).unwrap();
        if (res?.productCode) {
          setForm((prev) => ({ ...prev, categoryName: catName, productCode: res.productCode }));
        }
      } catch (err) {
        console.warn("Could not auto-generate product code", err);
      }
    }
  };

  const handleAutoGenerateCode = async () => {
    if (!form.categoryName) {
      dispatch(showAlert({ message: "Vui lòng chọn danh mục trước khi sinh mã", type: "amber" }));
      return;
    }
    try {
      const res = await dispatch(generateProductCode(form.categoryName)).unwrap();
      if (res?.productCode) {
        setForm((prev) => ({ ...prev, productCode: res.productCode }));
        dispatch(showAlert({ message: `Đã sinh mã chuẩn: ${res.productCode}`, type: "green" }));
      }
    } catch (err) {
      dispatch(showAlert({ message: "Không thể sinh mã tự động", type: "red" }));
    }
  };

  const handleSubmit = async () => {
    const trimmedCode = form.productCode.trim();
    if (!trimmedCode) {
      dispatch(
        showAlert({
          message: "Vui lòng nhập hoặc tự động sinh mã sản phẩm",
          type: "red",
        })
      );
      return;
    }

    if (!/^\d{6}$/.test(trimmedCode)) {
      dispatch(
        showAlert({
          message: "Mã sản phẩm phải gồm đúng 6 chữ số (VD: Nguyên liệu 990001, Danh mục 1: 110001, Danh mục 2: 120001)",
          type: "red",
        })
      );
      return;
    }

    if (!form.name.trim()) {
      dispatch(
        showAlert({
          message: "Vui lòng nhập tên sản phẩm",
          type: "red",
        })
      );
      return;
    }

    if (!form.categoryName) {
      dispatch(
        showAlert({
          message: "Vui lòng chọn danh mục",
          type: "red",
        })
      );
      return;
    }

    if (!form.supplierName) {
      dispatch(
        showAlert({
          message: "Vui lòng chọn nhà cung cấp",
          type: "red",
        })
      );
      return;
    }

    const numStock = Number(form.stock) || 0;
    const minStockNum = form.minStock !== "" ? Number(form.minStock) : null;
    const targetStockNum = form.targetStock !== "" ? Number(form.targetStock) : null;
    const packSizeNum = form.packSize !== "" ? Math.max(1, Number(form.packSize) || 1) : 1;

    if (
      form.autoReorderEnabled &&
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

    let finalStatus = form.status;
    if (form.productType === "PREPARED") {
      if (!finalStatus || finalStatus === "OUT_OF_STOCK") {
        finalStatus = "ACTIVE";
      }
    } else if (numStock <= 0) {
      finalStatus = "OUT_OF_STOCK";
    } else if (!finalStatus || finalStatus === "OUT_OF_STOCK") {
      finalStatus = "ACTIVE";
    }

    const productData = {
      ...form,
      price: Number(form.price) || 0,
      cost: form.cost !== "" ? Number(form.cost) : 0,
      stock: numStock,
      status: finalStatus,
      productType: form.productType || "READY_TO_SELL",
      recipeUnit: form.recipeUnit?.trim() || form.unit?.trim() || null,
      conversionFactor: form.conversionFactor ? Math.max(0.001, Number(form.conversionFactor) || 1) : 1,
      autoReorderEnabled: form.productType === "PREPARED" ? false : Boolean(form.autoReorderEnabled),
      minStock: minStockNum,
      targetStock: targetStockNum,
      packSize: packSizeNum,
    };

    const resultAction = await dispatch(
      createProduct({ product: productData, image })
    );

    if (createProduct.fulfilled.match(resultAction)) {
      dispatch(
        showAlert({
          message: "Thêm sản phẩm thành công!",
          type: "green",
        })
      );
      navigate("/dashboard/products");
    } else {
      const errorMessage =
        resultAction.payload?.message || "Mã sản phẩm đã tồn tại trong hệ thống";
      dispatch(
        showAlert({
          message: errorMessage,
          type: "red",
        })
      );
    }
  };

  return (
    <div className="mt-4 sm:mt-8 flex justify-center pb-12">
      <Card className="w-full max-w-2xl border border-border bg-surface text-content-primary rounded-xl shadow-none">
        <CardBody className="flex flex-col gap-5 p-4 sm:p-6">
          <div className="border-b pb-3">
            <Typography variant="h5" className="font-bold text-gray-900">
              Thêm Mới Sản Phẩm (Add Product)
            </Typography>
            <Typography variant="small" className="text-gray-500 text-xs mt-0.5">
              Nhập thông tin sản phẩm mới để quản lý và bán hàng tại quầy POS
            </Typography>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-content-primary mb-1">
                Danh mục sản phẩm *
              </label>
              <select
                name="categoryName"
                className="w-full border border-border rounded-xl p-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
                onChange={handleChange}
                value={form.categoryName}
              >
                <option value="">-- Chọn danh mục --</option>
                {categories.map((c) => (
                  <option key={c.id || c.name} value={c.name}>
                    {c.name} {c.prefixCode ? `(Tiền tố: ${c.prefixCode})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-content-primary">
                  Mã sản phẩm (6 chữ số) *
                </label>
                {form.categoryName && (
                  <button
                    type="button"
                    onClick={handleAutoGenerateCode}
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
                placeholder="VD: 110001, 120001, 990001"
                value={form.productCode}
                onChange={handleChange}
                className="w-full border border-border rounded-xl px-3.5 py-2 text-xs font-mono font-bold bg-surface text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <span className="text-xs text-content-secondary mt-1 block">
                Quy chuẩn: 6 số (Nguyên liệu: 99xxxx, Danh mục 1: 11xxxx, Danh mục 2: 12xxxx...).
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-content-primary mb-1">
                Tên sản phẩm *
              </label>
              <input
                type="text"
                name="name"
                placeholder="Nhập tên sản phẩm..."
                value={form.name}
                onChange={handleChange}
                className="w-full border border-border rounded-xl px-3.5 py-2 text-xs font-bold bg-surface text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-content-primary mb-1">
                Nhà cung cấp *
              </label>
              <select
                name="supplierName"
                className="w-full border border-border rounded-xl p-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
                onChange={handleChange}
                value={form.supplierName}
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
              <label className="block text-xs font-semibold text-content-primary mb-1">
                Giá bán (VND) *
              </label>
              <input
                type="number"
                min="0"
                name="price"
                placeholder="0"
                value={form.price}
                onChange={handleChange}
                className="w-full border border-border rounded-xl px-3.5 py-2 text-xs font-bold bg-surface text-emerald-600 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-content-primary mb-1">
                Giá vốn ban đầu (VND)
              </label>
              <input
                type="number"
                min="0"
                name="cost"
                placeholder="0"
                value={form.cost}
                onChange={handleChange}
                className="w-full border border-border rounded-xl px-3.5 py-2 text-xs font-mono bg-surface text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-content-primary mb-1">
                Đơn vị tính (ly, cái, kg...)
              </label>
              <input
                type="text"
                name="unit"
                placeholder="ly, cái, kg..."
                value={form.unit}
                onChange={handleChange}
                className="w-full border border-border rounded-xl px-3.5 py-2 text-xs bg-surface text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-content-primary mb-1">
                Số lượng tồn kho ban đầu
              </label>
              <input
                type="number"
                min="0"
                name="stock"
                placeholder="0"
                value={form.stock}
                onChange={handleChange}
                className="w-full border border-border rounded-xl px-3.5 py-2 text-xs font-bold bg-surface text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-content-primary mb-1">
                Loại hàng hóa
              </label>
              <select
                name="productType"
                value={form.productType}
                onChange={(e) => {
                  const pt = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    productType: pt,
                    autoReorderEnabled: pt === "PREPARED" ? false : prev.autoReorderEnabled,
                    status: pt === "PREPARED" ? "ACTIVE" : prev.status,
                  }));
                }}
                className="w-full border border-border rounded-xl p-2.5 text-xs font-medium bg-surface text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="READY_TO_SELL">Bán sẵn (Trừ kho trực tiếp)</option>
                <option value="PREPARED">Món chế biến (Trừ nguyên liệu theo công thức)</option>
                <option value="INGREDIENT">Nguyên liệu pha chế</option>
              </select>
            </div>

            {form.productType === "INGREDIENT" && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-content-primary mb-1">
                    Đơn vị pha chế
                  </label>
                  <input
                    type="text"
                    name="recipeUnit"
                    placeholder="g, ml, cái..."
                    value={form.recipeUnit}
                    onChange={handleChange}
                    className="w-full border border-border rounded-xl px-3 py-2 text-xs bg-surface text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-content-primary mb-1">
                    Hệ số quy đổi (1 {form.unit || "đv"} =)
                  </label>
                  <input
                    type="number"
                    min="0.001"
                    step="0.001"
                    name="conversionFactor"
                    value={form.conversionFactor}
                    onChange={handleChange}
                    className="w-full border border-border rounded-xl px-3 py-2 text-xs font-mono bg-surface text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>
            )}

            {form.productType === "PREPARED" ? (
              <div className="col-span-1 md:col-span-2 rounded-xl border border-violet-200 dark:border-violet-800/60 bg-violet-50/70 dark:bg-violet-950/30 p-3 text-xs text-violet-900 dark:text-violet-200">
                Món chế biến sẽ cấu hình <strong>Công thức pha chế (BOM)</strong> ở trang Sản phẩm sau khi tạo. Tự động đặt hàng sẽ chạy trên các nguyên liệu thuộc công thức.
              </div>
            ) : (
              <AutoReorderFields
                autoReorderEnabled={form.autoReorderEnabled}
                minStock={form.minStock}
                targetStock={form.targetStock}
                packSize={form.packSize}
                onChange={handleChange}
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Ảnh đại diện sản phẩm
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
              className="w-full text-xs text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Trạng thái sản phẩm
            </label>
            <select
              name="status"
              className="w-full border rounded-lg p-2.5 text-sm focus:outline-brand-600 bg-white"
              onChange={handleChange}
              value={form.status}
            >
              <option value="ACTIVE">Đang mở bán (ACTIVE)</option>
              <option value="OUT_OF_STOCK">Hết hàng (OUT_OF_STOCK)</option>
              <option value="DISCONTINUED">Ngừng kinh doanh (DISCONTINUED)</option>
            </select>
          </div>

          <div className="flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-3 pt-4 border-t border-border">
            <Button onClick={handleSubmit} color="green" disabled={loading} className="font-semibold">
              {loading ? "Đang lưu sản phẩm..." : "+ Tạo Sản Phẩm"}
            </Button>

            <Button variant="outlined" color="gray" onClick={() => navigate(-1)}>
              Hủy bỏ
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

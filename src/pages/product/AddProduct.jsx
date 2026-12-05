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
import { useNavigate } from "react-router-dom";

export default function AddProduct() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { list: categories } = useSelector((state) => state.category);
  const { list: suppliers } = useSelector((state) => state.supplier);
  const { loading } = useSelector((state) => state.product);

  useEffect(() => {
    dispatch(fetchCategories({ page: 1, size: 100 }));
    dispatch(fetchSuppliers({ page: 1, size: 100 }));
  }, [dispatch]);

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
  });

  const [image, setImage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "categoryName") {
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
    setForm((prev) => ({ ...prev, categoryName: catName }));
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
    let finalStatus = form.status;
    if (numStock <= 0) {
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
      <Card className="w-full max-w-2xl border border-border bg-surface text-content-primary rounded-2xl shadow-pos-card">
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
                placeholder="VD: 110001, 120001, 990001"
                value={form.productCode}
                onChange={handleChange}
                className="w-full border border-border rounded-xl px-3.5 py-2 text-xs font-mono font-bold bg-surface text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <span className="text-[10px] text-content-secondary mt-1 block">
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

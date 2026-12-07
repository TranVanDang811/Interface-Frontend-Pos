import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Button,
  Avatar,
} from "@material-tailwind/react";

import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState, useMemo } from "react";
import { fetchProductsBySupplier } from "@/features/product/productThunks";
import {
  createImportOrder,
  updateImportOrder,
} from "@/features/importOrder/importOrderThunks";
import importOrderAPI from "@/features/importOrder/importOrderAPI";
import { fetchSuppliers } from "@/features/supplier/supplierThunks";
import { showAlert } from "@/features/alert/alertSlice";
import { useNavigate, useParams } from "react-router-dom";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  TrashIcon,
  ArrowLeftIcon,
} from "@heroicons/react/24/solid";

const extractErrorMessage = (err, fallback) => {
  if (!err) return fallback;
  if (typeof err === "string") return err;
  return err?.message || err?.response?.data?.message || fallback;
};

export function ImportOrderCreate() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id: editOrderId } = useParams();
  const isEditMode = Boolean(editOrderId);

  const { list: products, loading: productsLoading } = useSelector((s) => s.product);
  const { list: suppliers } = useSelector((s) => s.supplier);

  const [supplierId, setSupplierId] = useState("");
  const [note, setNote] = useState("");
  const [items, setItems] = useState([]);
  const [productSearch, setProductSearch] = useState("");
  const [loadingOrder, setLoadingOrder] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchSuppliers({ page: 1, size: 200 }));
  }, [dispatch]);

  // Load existing DRAFT order when editing
  useEffect(() => {
    if (!editOrderId) return;
    let cancelled = false;
    const loadDraft = async () => {
      setLoadingOrder(true);
      try {
        const order = await importOrderAPI.getById(editOrderId);
        if (cancelled) return;
        if ((order?.status || "").toUpperCase() !== "DRAFT") {
          dispatch(
            showAlert({
              message: "Chỉ có thể chỉnh sửa phiếu nhập đang ở trạng thái Nháp (DRAFT).",
              type: "amber",
            })
          );
          navigate("/dashboard/import-orders");
          return;
        }
        setSupplierId(order.supplierId || "");
        setNote(order.note || "");
        const mappedItems = (order.importDetails || []).map((d) => ({
          productId: d.productId,
          productCode: d.productCode || "",
          name: d.productName,
          unit: d.unit || "",
          imageUrl: null,
          quantity: String(d.quantity ?? 1),
          importPrice: String(d.importPrice ?? 0),
        }));
        setItems(mappedItems);
      } catch (err) {
        if (!cancelled) {
          dispatch(
            showAlert({
              message: extractErrorMessage(err, "Không thể tải thông tin phiếu nhập"),
              type: "red",
            })
          );
          navigate("/dashboard/import-orders");
        }
      } finally {
        if (!cancelled) setLoadingOrder(false);
      }
    };
    loadDraft();
    return () => {
      cancelled = true;
    };
  }, [editOrderId, dispatch, navigate]);

  useEffect(() => {
    if (supplierId) {
      dispatch(fetchProductsBySupplier(supplierId));
    }
  }, [supplierId, dispatch]);

  const handleSelectSupplier = (nextSupplierId) => {
    if (isEditMode) return;
    setSupplierId(nextSupplierId);
    setItems([]);
    setProductSearch("");
  };

  const filteredProducts = useMemo(() => {
    const rawList = Array.isArray(products) ? products : [];
    const q = productSearch.trim().toLowerCase();
    if (!q) return rawList;
    return rawList.filter(
      (p) =>
        (p.name || "").toLowerCase().includes(q) ||
        (p.productCode || "").toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const itemQuantityByProduct = useMemo(() => {
    const map = new Map();
    items.forEach((i) => map.set(i.productId, Number(i.quantity) || 0));
    return map;
  }, [items]);

  const handleAddProduct = (product) => {
    if (!supplierId) {
      dispatch(showAlert({ message: "Vui lòng chọn nhà cung cấp trước!", type: "amber" }));
      return;
    }
    if ((product.status || "").toUpperCase() === "DISCONTINUED") {
      dispatch(
        showAlert({
          message: `Sản phẩm "${product.name}" đã ngừng kinh doanh, không thể nhập hàng.`,
          type: "amber",
        })
      );
      return;
    }

    setItems((prev) => {
      const exist = prev.find((i) => i.productId === product.id);
      if (exist) {
        return prev.map((i) =>
          i.productId === product.id
            ? { ...i, quantity: String((Number(i.quantity) || 0) + 1) }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          productCode: product.productCode || "",
          name: product.name,
          unit: product.unit || "",
          imageUrl: product.imageUrl,
          quantity: "1",
          importPrice: String(product.cost ?? 0),
        },
      ];
    });
  };

  const handleAddAllFiltered = () => {
    const eligible = filteredProducts.filter(
      (p) => (p.status || "").toUpperCase() !== "DISCONTINUED"
    );
    if (eligible.length === 0) return;

    setItems((prev) => {
      const existingIds = new Set(prev.map((i) => i.productId));
      const added = eligible
        .filter((p) => !existingIds.has(p.id))
        .map((p) => ({
          productId: p.id,
          productCode: p.productCode || "",
          name: p.name,
          unit: p.unit || "",
          imageUrl: p.imageUrl,
          quantity: "1",
          importPrice: String(p.cost ?? 0),
        }));
      return [...prev, ...added];
    });
  };

  const handleChange = (productId, field, rawValue) => {
    if (rawValue === "") {
      setItems((prev) =>
        prev.map((i) => (i.productId === productId ? { ...i, [field]: "" } : i))
      );
      return;
    }
    const parsed = Number(rawValue);
    if (Number.isNaN(parsed) || parsed < 0) return;
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId
          ? {
              ...i,
              [field]: field === "quantity" ? String(Math.floor(parsed)) : rawValue,
            }
          : i
      )
    );
  };

  const handleRemove = (productId) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const totalQuantity = items.reduce((s, i) => s + (Number(i.quantity) || 0), 0);
  const totalAmount = items.reduce(
    (sum, i) => sum + (Number(i.quantity) || 0) * (Number(i.importPrice) || 0),
    0
  );

  const handleSubmit = async () => {
    if (!supplierId) {
      dispatch(showAlert({ message: "Vui lòng chọn nhà cung cấp", type: "amber" }));
      return;
    }
    if (items.length === 0) {
      dispatch(
        showAlert({
          message: "Vui lòng thêm ít nhất một sản phẩm vào đơn nhập",
          type: "amber",
        })
      );
      return;
    }

    const invalidQty = items.find((i) => !i.quantity || Number(i.quantity) < 1);
    if (invalidQty) {
      dispatch(
        showAlert({
          message: `Sản phẩm "${invalidQty.name}" phải có số lượng nhập tối thiểu là 1`,
          type: "amber",
        })
      );
      return;
    }

    const invalidPrice = items.find(
      (i) => i.importPrice === "" || Number(i.importPrice) < 0 || Number.isNaN(Number(i.importPrice))
    );
    if (invalidPrice) {
      dispatch(
        showAlert({
          message: `Giá nhập của "${invalidPrice.name}" không hợp lệ`,
          type: "amber",
        })
      );
      return;
    }

    setSubmitting(true);
    try {
      const normalizedDetails = items.map((i) => ({
        productId: i.productId,
        quantity: Number(i.quantity),
        importPrice: Number(i.importPrice),
      }));

      if (isEditMode) {
        await dispatch(
          updateImportOrder({
            orderId: editOrderId,
            payload: {
              note: note.trim() || "Nhập hàng từ nhà cung cấp",
              importDetails: normalizedDetails,
            },
          })
        ).unwrap();
        dispatch(
          showAlert({ message: "Cập nhật phiếu nhập hàng thành công!", type: "green" })
        );
      } else {
        await dispatch(
          createImportOrder({
            supplierId,
            note: note.trim() || "Nhập hàng từ nhà cung cấp",
            importDetails: normalizedDetails,
          })
        ).unwrap();
        dispatch(
          showAlert({ message: "Tạo phiếu nhập hàng thành công!", type: "green" })
        );
      }

      navigate("/dashboard/import-orders");
    } catch (err) {
      dispatch(
        showAlert({
          message: extractErrorMessage(
            err,
            isEditMode ? "Cập nhật phiếu nhập hàng thất bại" : "Tạo phiếu nhập hàng thất bại"
          ),
          type: "red",
        })
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-4 mb-12">
      <Card className="border border-border bg-surface rounded-xl overflow-hidden shadow-none">
        <CardHeader
          floated={false}
          shadow={false}
          className="m-0 rounded-none bg-surface border-b border-border p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
        >
          <div>
            <Typography variant="h5" className="font-bold text-content-heading text-lg sm:text-xl">
              {isEditMode ? "Chỉnh Sửa Phiếu Nhập Nháp" : "Tạo Phiếu Nhập Hàng Mới"}
            </Typography>
            <Typography variant="small" className="text-content-muted text-xs sm:text-sm mt-0.5">
              {isEditMode
                ? `Cập nhật mặt hàng, số lượng và giá nhập cho đơn #${editOrderId.substring(0, 8)}...`
                : "Chọn nhà cung cấp, thêm mặt hàng và thiết lập số lượng / giá nhập"}
            </Typography>
          </div>
          <Button
            size="sm"
            variant="outlined"
            onClick={() => navigate("/dashboard/import-orders")}
            className="flex items-center gap-1.5 normal-case rounded-xl border-border text-content-primary hover:bg-canvas-subtle h-9 px-3.5 text-xs font-medium"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            <span>Quay lại danh sách</span>
          </Button>
        </CardHeader>

        {loadingOrder ? (
          <CardBody className="p-10 text-center text-sm text-content-secondary">
            Đang tải dữ liệu phiếu nhập...
          </CardBody>
        ) : (
          <CardBody className="grid grid-cols-1 lg:grid-cols-[1fr_1.8fr] gap-4 sm:gap-6 p-4 sm:p-6">
            {/* CỘT TRÁI: DANH SÁCH SẢN PHẨM CỦA NCC */}
            <div className="bg-canvas-subtle rounded-xl p-4 sm:p-5 border border-border flex flex-col min-w-0">
              <div className="flex items-center justify-between gap-2 mb-3">
                <Typography variant="h6" className="text-content-primary text-sm font-semibold">
                  Sản phẩm của nhà cung cấp
                </Typography>
                {supplierId && filteredProducts.length > 0 && (
                  <button
                    type="button"
                    onClick={handleAddAllFiltered}
                    className="text-xs font-medium px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-accent-400 border border-brand-200 dark:border-brand-800 hover:bg-brand-100 transition"
                  >
                    + Chọn tất cả ({filteredProducts.length})
                  </button>
                )}
              </div>

              {supplierId && (
                <div className="relative mb-3">
                  <MagnifyingGlassIcon className="w-4 h-4 text-content-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Tìm tên hoặc mã sản phẩm..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="w-full h-9 pl-9 pr-3 rounded-xl border border-border bg-surface text-xs text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              )}

              {!supplierId ? (
                <div className="p-6 text-center text-xs sm:text-sm text-content-secondary bg-surface rounded-xl border border-dashed border-border">
                  Vui lòng chọn <strong className="text-content-primary">Nhà cung cấp</strong> ở bên phải trước để xem danh mục sản phẩm.
                </div>
              ) : productsLoading ? (
                <div className="p-6 text-center text-xs text-content-secondary bg-surface rounded-xl border border-border">
                  Đang tải danh sách sản phẩm...
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="p-6 text-center text-xs sm:text-sm text-content-secondary bg-surface rounded-xl border border-border">
                  {productSearch.trim()
                    ? "Không tìm thấy sản phẩm phù hợp với từ khóa."
                    : "Nhà cung cấp này chưa có sản phẩm nào."}
                </div>
              ) : (
                <div className="max-h-[500px] overflow-y-auto space-y-2 pr-1">
                  {filteredProducts.map((p) => {
                    const isDiscontinued = (p.status || "").toUpperCase() === "DISCONTINUED";
                    const addedQty = itemQuantityByProduct.get(p.id) || 0;
                    return (
                      <div
                        key={p.id}
                        className="flex flex-wrap sm:flex-nowrap justify-between items-center gap-2 bg-surface p-3 rounded-xl shadow-2xs hover:shadow-sm transition border border-border"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <Avatar
                            src={p.imageUrl || "https://images.unsplash.com/photo-1544816155-12df9643f363?w=100"}
                            alt={p.name}
                            size="sm"
                            className="border border-border shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {p.productCode && (
                                <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-canvas-subtle text-content-secondary border border-border">
                                  {p.productCode}
                                </span>
                              )}
                              <Typography className="text-xs sm:text-sm font-semibold text-content-primary truncate">
                                {p.name}
                              </Typography>
                            </div>
                            <div className="text-xs text-content-secondary flex flex-wrap items-center gap-x-2 mt-0.5">
                              <span>
                                Giá vốn: <strong>{Number(p.cost || 0).toLocaleString()} đ</strong>
                              </span>
                              <span>•</span>
                              <span
                                className={
                                  (p.stock || 0) <= 5
                                    ? "text-amber-600 dark:text-amber-400 font-bold"
                                    : ""
                                }
                              >
                                Tồn: {p.stock ?? 0} {p.unit || ""}
                              </span>
                            </div>
                          </div>
                        </div>

                        <Button
                          size="sm"
                          color={addedQty > 0 ? "amber" : "green"}
                          disabled={isDiscontinued}
                          className="rounded-lg px-2.5 py-1.5 text-xs shrink-0 normal-case flex items-center gap-1"
                          onClick={() => handleAddProduct(p)}
                          title={isDiscontinued ? "Sản phẩm đã ngừng kinh doanh" : "Thêm vào phiếu nhập"}
                        >
                          <PlusIcon className="w-3.5 h-3.5" />
                          <span>{isDiscontinued ? "Ngừng KD" : addedQty > 0 ? `Đã chọn (${addedQty})` : "Thêm"}</span>
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* CỘT PHẢI: THÔNG TIN PHIẾU VÀ BẢNG SẢN PHẨM ĐƯỢC CHỌN */}
            <div className="bg-surface rounded-xl p-4 sm:p-6 border border-border flex flex-col justify-between min-w-0">
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="block text-xs font-bold text-content-secondary mb-1.5">
                      Nhà cung cấp <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={supplierId}
                      disabled={isEditMode}
                      onChange={(e) => handleSelectSupplier(e.target.value)}
                      className={`w-full h-10 px-3 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 ${
                        isEditMode
                          ? "bg-canvas-subtle text-content-muted cursor-not-allowed"
                          : "bg-surface text-content-primary"
                      }`}
                    >
                      <option value="">-- Chọn nhà cung cấp --</option>
                      {suppliers?.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-content-secondary mb-1.5">
                      Ghi chú phiếu nhập
                    </label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Nhập hàng đợt 1 tháng 12..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-border text-xs sm:text-sm bg-surface text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>

                {/* BẢNG CÁC SẢN PHẨM ĐÃ CHỌN */}
                <Typography variant="small" className="font-bold text-content-primary mb-2">
                  Chi tiết các mặt hàng nhập ({items.length})
                </Typography>

                {items.length === 0 ? (
                  <div className="p-8 text-center text-sm text-content-secondary font-medium border border-dashed border-border rounded-xl bg-canvas-subtle/60">
                    Chưa có sản phẩm nào được chọn. Hãy bấm <strong className="text-content-primary">+ Thêm</strong> từ danh sách bên trái.
                  </div>
                ) : (
                  <div className="max-h-[400px] overflow-auto border border-border rounded-xl">
                    <table className="w-full text-xs min-w-[520px]">
                      <thead>
                        <tr className="bg-canvas-subtle/80 text-content-secondary border-b border-border text-xs font-semibold">
                          <th className="py-2.5 px-3 text-left">Sản phẩm</th>
                          <th className="py-2.5 px-3 text-center w-32">Giá nhập (đ)</th>
                          <th className="py-2.5 px-3 text-center w-24">Số lượng</th>
                          <th className="py-2.5 px-3 text-right">Thành tiền</th>
                          <th className="py-2.5 px-2 text-center w-12"></th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-border">
                        {items.map((i) => {
                          const qtyNum = Number(i.quantity) || 0;
                          const priceNum = Number(i.importPrice) || 0;
                          return (
                            <tr key={i.productId} className="hover:bg-canvas-subtle/40">
                              <td className="py-2.5 px-3 font-medium text-content-primary">
                                <div className="font-bold">{i.name}</div>
                                {i.productCode && (
                                  <div className="text-xs font-mono text-content-muted">
                                    {i.productCode} {i.unit ? `• ${i.unit}` : ""}
                                  </div>
                                )}
                              </td>

                              <td className="py-2 px-2 text-center">
                                <input
                                  type="number"
                                  min="0"
                                  step="100"
                                  value={i.importPrice}
                                  className="border border-border rounded-lg px-2 py-1 w-28 text-right text-xs font-semibold bg-surface text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
                                  onChange={(e) =>
                                    handleChange(i.productId, "importPrice", e.target.value)
                                  }
                                />
                              </td>

                              <td className="py-2 px-2 text-center">
                                <input
                                  type="number"
                                  min="1"
                                  value={i.quantity}
                                  className={`border rounded-lg px-2 py-1 w-20 text-center text-xs font-bold bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500 ${
                                    qtyNum < 1
                                      ? "border-red-500 text-red-600"
                                      : "border-border text-brand-600 dark:text-accent-400"
                                  }`}
                                  onChange={(e) =>
                                    handleChange(i.productId, "quantity", e.target.value)
                                  }
                                />
                              </td>

                              <td className="py-2.5 px-3 text-right font-bold text-emerald-600 dark:text-emerald-400">
                                {(qtyNum * priceNum).toLocaleString()} đ
                              </td>

                              <td className="py-2 px-2 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleRemove(i.productId)}
                                  className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition"
                                  title="Xóa mặt hàng này"
                                >
                                  <TrashIcon className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* PHẦN TỔNG KẾT VÀ NÚT LƯU ĐƠN */}
              <div className="mt-6 pt-4 border-t border-border">
                <div className="p-4 bg-canvas-subtle rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border border-border">
                  <div>
                    <Typography variant="small" className="text-content-secondary">
                      Tổng số lượng: <strong className="text-content-primary">{totalQuantity.toLocaleString()}</strong> sản phẩm ({items.length} mặt hàng)
                    </Typography>
                  </div>
                  <div className="sm:text-right">
                    <span className="text-xs sm:text-sm text-content-secondary mr-2">Tổng tiền dự kiến:</span>
                    <span className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                      {totalAmount.toLocaleString()} đ
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-col-reverse sm:flex-row justify-end gap-2.5 sm:gap-3">
                  <Button
                    variant="outlined"
                    color="blue-gray"
                    className="normal-case rounded-xl border-border text-content-secondary"
                    onClick={() => navigate("/dashboard/import-orders")}
                    disabled={submitting}
                  >
                    Hủy bỏ
                  </Button>

                  <Button
                    className="bg-brand-600 hover:bg-brand-700 text-white normal-case rounded-xl font-bold"
                    onClick={handleSubmit}
                    disabled={submitting || items.length === 0}
                  >
                    {submitting
                      ? "Đang lưu..."
                      : isEditMode
                      ? "Cập Nhật Phiếu Nháp"
                      : "Lưu Phiếu Nhập Hàng"}
                  </Button>
                </div>
              </div>
            </div>
          </CardBody>
        )}
      </Card>
    </div>
  );
}

export default ImportOrderCreate;

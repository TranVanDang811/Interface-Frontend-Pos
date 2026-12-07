import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Button } from "@material-tailwind/react";
import {
  BeakerIcon,
  PlusIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/solid";
import productAPI from "@/features/product/productAPI";

export default function ProductRecipeModal({
  open,
  product,
  canEdit = false,
  saving = false,
  onClose,
  onSave,
}) {
  const [ingredients, setIngredients] = useState([]);
  const [loadingIngredients, setLoadingIngredients] = useState(false);
  const [rows, setRows] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!open) return;
    setErrorMsg("");
    const initial = (product?.recipes || []).map((r) => ({
      ingredientId: r.ingredientId || "",
      quantityRequired: r.quantityRequired ?? "",
      unit: r.unit || r.ingredientRecipeUnit || "",
    }));
    setRows(initial);

    let active = true;
    setLoadingIngredients(true);
    productAPI
      .filterProducts({ categoryName: "INGREDIENT", page: 1, size: 100 })
      .then((res) => {
        if (!active) return;
        const pageData = res?.result || res;
        setIngredients(pageData?.content || []);
      })
      .catch(() => {
        if (active) setIngredients([]);
      })
      .finally(() => {
        if (active) setLoadingIngredients(false);
      });

    return () => {
      active = false;
    };
  }, [open, product]);

  const ingredientMap = useMemo(() => {
    const map = {};
    ingredients.forEach((ing) => {
      if (ing?.id) map[ing.id] = ing;
    });
    return map;
  }, [ingredients]);

  const summary = useMemo(() => {
    let totalCost = 0;
    let minServings = Infinity;

    rows.forEach((row) => {
      const ing = ingredientMap[row.ingredientId];
      const qty = Number(row.quantityRequired);
      if (!ing || !qty || qty <= 0) return;

      const factor = Number(ing.conversionFactor) > 0 ? Number(ing.conversionFactor) : 1;
      const unitCost = Number(ing.cost) || 0;
      totalCost += (unitCost * qty) / factor;

      const avail =
        ing.availableRecipeQuantity != null
          ? Number(ing.availableRecipeQuantity)
          : (Number(ing.stock) || 0) * factor;
      const possible = Math.floor(avail / qty);
      if (possible < minServings) {
        minServings = possible;
      }
    });

    return {
      estimatedCost: Math.round(totalCost),
      estimatedServings: minServings === Infinity ? 0 : Math.max(0, minServings),
    };
  }, [rows, ingredientMap]);

  if (!open || !product) return null;

  const handleAddRow = () => {
    setRows((prev) => [
      ...prev,
      { ingredientId: "", quantityRequired: "", unit: "" },
    ]);
    setErrorMsg("");
  };

  const handleRemoveRow = (idx) => {
    setRows((prev) => prev.filter((_, i) => i !== idx));
    setErrorMsg("");
  };

  const handleRowChange = (idx, field, value) => {
    setErrorMsg("");
    setRows((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        if (field === "ingredientId") {
          const ing = ingredientMap[value];
          return {
            ...row,
            ingredientId: value,
            unit: ing?.recipeUnit || ing?.unit || row.unit || "",
          };
        }
        return { ...row, [field]: value };
      })
    );
  };

  const handleSubmit = () => {
    const cleaned = [];
    for (let i = 0; i < rows.length; i += 1) {
      const r = rows[i];
      if (!r.ingredientId) {
        setErrorMsg(`Dòng ${i + 1}: Vui lòng chọn nguyên liệu.`);
        return;
      }
      const qty = Number(r.quantityRequired);
      if (!qty || qty <= 0) {
        setErrorMsg(`Dòng ${i + 1}: Định lượng phải lớn hơn 0.`);
        return;
      }
      cleaned.push({
        ingredientId: r.ingredientId,
        quantityRequired: qty,
        unit: r.unit || undefined,
      });
    }
    onSave(product.id, cleaned);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4">
      <div className="bg-surface rounded-2xl shadow-pos-modal max-w-2xl w-full max-h-[90vh] flex flex-col border border-border overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-border bg-canvas-subtle/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800 flex items-center justify-center shrink-0">
              <BeakerIcon className="w-5 h-5 text-brand-600 dark:text-accent-400" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-black text-content-primary truncate">
                Công Thức Pha Chế (BOM): {product.name}
              </h3>
              <p className="text-xs text-content-secondary">
                {canEdit
                  ? "Khi bán 1 ly/suất tại POS, hệ thống tự động trừ các nguyên liệu bên dưới theo đúng định lượng."
                  : "Chế độ xem công thức nguyên liệu (Chỉ Quản trị viên mới được thay đổi công thức)."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="p-1.5 rounded-lg text-content-muted hover:text-content-primary hover:bg-surface transition cursor-pointer"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {/* Summary Strip */}
          <div className="grid grid-cols-2 gap-3 bg-canvas-subtle/60 border border-border rounded-xl p-3.5 text-xs">
            <div>
              <span className="text-content-muted block">Giá vốn công thức ước tính</span>
              <strong className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                {summary.estimatedCost.toLocaleString()} đ / {product.unit || "ly"}
              </strong>
            </div>
            <div>
              <span className="text-content-muted block">Ước tính pha được từ tồn NL</span>
              <strong className="text-sm font-black text-brand-600 dark:text-accent-400">
                {rows.length > 0 ? `~${summary.estimatedServings.toLocaleString()} ${product.unit || "ly"}` : "Chưa có công thức"}
              </strong>
            </div>
          </div>

          {loadingIngredients ? (
            <div className="py-8 text-center text-xs text-content-secondary">
              Đang tải danh sách nguyên liệu...
            </div>
          ) : rows.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-border-strong rounded-xl text-xs text-content-secondary space-y-2">
              <p>Món này chưa có nguyên liệu nào trong công thức.</p>
              {canEdit && (
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 text-white font-semibold hover:bg-brand-700 transition cursor-pointer"
                >
                  <PlusIcon className="w-3.5 h-3.5" />
                  <span>Thêm nguyên liệu đầu tiên</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {rows.map((row, idx) => {
                const ing = ingredientMap[row.ingredientId];
                const availQty = ing
                  ? Number(ing.availableRecipeQuantity ?? (Number(ing.stock) || 0) * (Number(ing.conversionFactor) || 1))
                  : null;
                return (
                  <div
                    key={`${idx}-${row.ingredientId}`}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center p-3 rounded-xl border border-border bg-canvas/60"
                  >
                    <div className="sm:col-span-6">
                      <label className="block text-[11px] font-semibold text-content-muted mb-1">
                        Nguyên liệu
                      </label>
                      {canEdit ? (
                        <select
                          value={row.ingredientId}
                          onChange={(e) => handleRowChange(idx, "ingredientId", e.target.value)}
                          className="w-full h-9 px-3 rounded-lg border border-border bg-surface text-xs font-medium text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
                        >
                          <option value="">-- Chọn nguyên liệu (99xxxx) --</option>
                          {ingredients.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              [{opt.productCode}] {opt.name} (còn {(Number(opt.availableRecipeQuantity ?? opt.stock) || 0).toLocaleString()} {opt.recipeUnit || opt.unit})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="text-xs font-bold text-content-primary">
                          {ing ? `[${ing.productCode}] ${ing.name}` : row.ingredientId}
                        </div>
                      )}
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-content-muted mb-1">
                        Định lượng / 1 {product.unit || "ly"}
                      </label>
                      {canEdit ? (
                        <input
                          type="number"
                          min="0.001"
                          step="0.001"
                          placeholder="VD: 20"
                          value={row.quantityRequired}
                          onChange={(e) => handleRowChange(idx, "quantityRequired", e.target.value)}
                          className="w-full h-9 px-3 rounded-lg border border-border bg-surface text-xs font-mono font-bold text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
                        />
                      ) : (
                        <div className="text-xs font-mono font-bold text-content-primary">
                          {row.quantityRequired}
                        </div>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-content-muted mb-1">
                        Đơn vị pha
                      </label>
                      <div className="h-9 px-2.5 rounded-lg border border-border bg-canvas-subtle flex items-center text-xs font-semibold text-content-secondary">
                        {row.unit || ing?.recipeUnit || ing?.unit || "—"}
                      </div>
                    </div>

                    {canEdit && (
                      <div className="sm:col-span-1 flex justify-end sm:pt-5">
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(idx)}
                          className="p-1.5 text-content-muted hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition cursor-pointer"
                          title="Xóa dòng nguyên liệu"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {ing && availQty !== null && (
                      <div className="sm:col-span-12 text-[11px] text-content-muted">
                        Tồn nguyên liệu hiện có: <strong className="text-content-secondary">{availQty.toLocaleString()} {ing.recipeUnit || ing.unit}</strong> ({ing.stock} {ing.unit})
                      </div>
                    )}
                  </div>
                );
              })}

              {canEdit && (
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-brand-400 text-xs font-semibold text-brand-700 dark:text-accent-300 hover:bg-brand-50 dark:hover:bg-brand-950/30 transition cursor-pointer"
                >
                  <PlusIcon className="w-3.5 h-3.5" />
                  <span>Thêm nguyên liệu</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-border flex justify-end gap-2.5 bg-canvas-subtle/50">
          <Button
            type="button"
            variant="outlined"
            color="blue-gray"
            size="sm"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl text-xs normal-case font-semibold"
          >
            Đóng
          </Button>
          {canEdit && (
            <Button
              type="button"
              size="sm"
              onClick={handleSubmit}
              disabled={saving || loadingIngredients}
              className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs normal-case font-bold"
            >
              {saving ? "Đang lưu..." : "Lưu công thức"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

ProductRecipeModal.propTypes = {
  open: PropTypes.bool,
  product: PropTypes.object,
  canEdit: PropTypes.bool,
  saving: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
};

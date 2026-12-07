import { Button } from "@material-tailwind/react";
import { useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import {
  fetchImportOrderDetails,
  fetchImportOrderSummary,
  receiveAllImportOrder,
  updateReceivedQuantity,
} from "@/features/importOrder/importOrderThunks";
import { showAlert } from "@/features/alert/alertSlice";
import { CheckIcon, DocumentCheckIcon } from "@heroicons/react/24/solid";

export const extractImportOrderError = (err, fallback) => {
  if (!err) return fallback;
  if (typeof err === "string") return err;
  return err?.message || err?.response?.data?.message || fallback;
};

export default function ImportOrderDetailPanel({
  orderId,
  detailPage,
  orderStatus,
  editable = false,
}) {
  const dispatch = useDispatch();
  const rawStatus = (orderStatus || "").toUpperCase();
  const isFinalized = rawStatus === "IMPORTED" || rawStatus === "CANCELLED";
  const canEdit = Boolean(editable) && !isFinalized;

  const [localReceived, setLocalReceived] = useState({});
  const [editValues, setEditValues] = useState({});
  const [savingIds, setSavingIds] = useState(new Set());
  const [receivingAll, setReceivingAll] = useState(false);

  useEffect(() => {
    const map = {};
    (detailPage?.content || []).forEach((item) => {
      map[item.id] = item.receivedQuantity ?? 0;
    });
    setLocalReceived(map);
    setEditValues({});
  }, [orderId, detailPage?.number, detailPage?.content]);

  const handleChange = (detailId, value) => {
    setEditValues((prev) => ({ ...prev, [detailId]: value }));
  };

  const commitReceivedValue = async (item, targetValue) => {
    const confirmedQty = item.confirmedQuantity ?? 0;
    const newValue = Number(targetValue);

    if (Number.isNaN(newValue) || newValue < confirmedQty || newValue > item.quantity) {
      dispatch(
        showAlert({
          message: `SL thực nhận của "${item.productName}" phải từ ${confirmedQty} đến ${item.quantity}.`,
          type: "amber",
        })
      );
      setEditValues((prev) => {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      });
      return;
    }

    if (newValue === (localReceived[item.id] ?? 0)) {
      setEditValues((prev) => {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      });
      return;
    }

    setLocalReceived((prev) => ({ ...prev, [item.id]: newValue }));
    setSavingIds((prev) => new Set(prev).add(item.id));

    try {
      await dispatch(
        updateReceivedQuantity({
          orderId,
          detailId: item.id,
          receivedQuantity: newValue,
        })
      ).unwrap();

      setEditValues((prev) => {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      });
      dispatch(fetchImportOrderSummary());
    } catch (e) {
      setLocalReceived((prev) => ({
        ...prev,
        [item.id]: item.receivedQuantity ?? 0,
      }));
      dispatch(
        showAlert({
          message: extractImportOrderError(e, "Không thể cập nhật số lượng thực nhận"),
          type: "red",
        })
      );
    } finally {
      setSavingIds((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }
  };

  const handleSave = (item) => {
    const rawValue = editValues[item.id];
    if (rawValue === undefined) return;
    commitReceivedValue(item, rawValue);
  };

  const handleReceiveAll = async () => {
    try {
      setReceivingAll(true);
      await dispatch(receiveAllImportOrder(orderId)).unwrap();
      await dispatch(
        fetchImportOrderDetails({ orderId, page: (detailPage?.number || 0) + 1 })
      ).unwrap();
      dispatch(fetchImportOrderSummary());
      dispatch(
        showAlert({
          message: "Đã ghi nhận đủ số lượng cho toàn bộ mặt hàng trong phiếu!",
          type: "green",
        })
      );
    } catch (e) {
      dispatch(
        showAlert({
          message: extractImportOrderError(e, "Không thể cập nhật nhận đủ tất cả"),
          type: "red",
        })
      );
    } finally {
      setReceivingAll(false);
    }
  };

  const handleDetailPageChange = (newPage) => {
    dispatch(fetchImportOrderDetails({ orderId, page: newPage + 1 }));
  };

  const headerTitle = canEdit
    ? "Kiểm đếm thực nhận & xác nhận nhập kho"
    : rawStatus === "IMPORTED"
    ? "Danh sách mặt hàng đã xác nhận nhập kho"
    : rawStatus === "CANCELLED"
    ? "Chi tiết đơn nhập hàng đã hủy"
    : "Chi tiết mặt hàng đặt nhập";

  return (
    <div className="bg-surface rounded-xl p-4 sm:p-5 border border-border">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <DocumentCheckIcon
            className={`w-5 h-5 shrink-0 ${
              rawStatus === "IMPORTED"
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-brand-600 dark:text-accent-400"
            }`}
          />
          <div>
            <span className="font-semibold text-sm text-content-primary block">
              {headerTitle}
            </span>
            {canEdit && (
              <span className="text-xs text-content-secondary">
                Nhập SL thực nhận rồi nhấn Enter, bấm &quot;Lưu&quot; hoặc &quot;Nhận đủ tất cả&quot;, sau đó bấm nút &quot;Nhập kho&quot; ở dòng đơn hàng.
              </span>
            )}
          </div>
        </div>

        {canEdit ? (
          <Button
            size="sm"
            variant="outlined"
            color="amber"
            disabled={receivingAll}
            onClick={handleReceiveAll}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold normal-case rounded-xl border-brand-300 dark:border-brand-700 text-brand-700 dark:text-accent-400 hover:bg-brand-50 dark:hover:bg-brand-950/40 shrink-0"
          >
            <CheckIcon className="w-3.5 h-3.5" />
            <span>{receivingAll ? "Đang cập nhật..." : "Nhận đủ tất cả"}</span>
          </Button>
        ) : rawStatus === "IMPORTED" ? (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            ✓ Đã chốt số lượng & cập nhật giá vốn
          </span>
        ) : rawStatus === "DRAFT" ? (
          <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            Bấm &quot;Kiểm tra &amp; Duyệt&quot; để rà soát / đổi số lượng trước khi đặt NCC
          </span>
        ) : !isFinalized ? (
          <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-accent-300 border border-brand-200 dark:border-brand-800">
            Kiểm nhận & nhập kho tại mục &quot;Xác Nhận Nhập Hàng&quot;
          </span>
        ) : null}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-auto border border-border rounded-xl overflow-hidden text-left">
          <thead>
            <tr className="bg-canvas-subtle text-content-secondary border-b border-border">
              <th className="p-3 text-xs font-semibold">Sản phẩm</th>
              <th className="p-3 text-xs font-semibold text-right">Giá nhập</th>
              <th className="p-3 text-xs font-semibold text-center">SL Đặt</th>
              <th className="p-3 text-xs font-semibold text-center">Đã vào kho</th>
              <th className="p-3 text-xs font-semibold text-center">SL Thực nhận</th>
              <th className="p-3 text-xs font-semibold text-right">
                {isFinalized ? "Thành tiền thực nhập" : "Thành tiền đặt"}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {(detailPage?.content || []).map((item) => {
              const isSaving = savingIds.has(item.id);
              const isDirty = editValues[item.id] !== undefined;
              const confirmedQty = item.confirmedQuantity ?? 0;
              const displayValue = editValues[item.id] ?? localReceived[item.id] ?? 0;
              const actualLineTotal =
                item.actualLineTotal ?? Number(item.importPrice || 0) * confirmedQty;
              const orderedLineTotal =
                item.lineTotal ?? Number(item.importPrice || 0) * item.quantity;

              return (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="p-3 text-xs text-content-primary">
                    <div className="font-bold">{item.productName}</div>
                    {(item.productCode || item.unit) && (
                      <div className="text-xs font-mono text-content-muted">
                        {item.productCode || ""} {item.unit ? `• ${item.unit}` : ""}
                        {rawStatus === "DRAFT" && item.currentStock !== undefined
                          ? ` • Tồn: ${item.currentStock} (Min ${item.minStock ?? 5})`
                          : ""}
                      </div>
                    )}
                  </td>

                  <td className="p-3 text-xs text-right font-mono text-content-secondary">
                    {item.importPrice?.toLocaleString()} đ
                  </td>

                  <td className="p-3 text-xs text-center font-bold text-content-primary">
                    {item.quantity}
                  </td>

                  <td className="p-3 text-xs text-center font-bold text-emerald-600 dark:text-emerald-400">
                    {confirmedQty}
                  </td>

                  <td className="p-3 text-xs text-center">
                    {canEdit ? (
                      <div className="inline-flex items-center gap-1.5">
                        <input
                          type="number"
                          min={confirmedQty}
                          max={item.quantity}
                          disabled={isSaving || receivingAll}
                          value={displayValue}
                          onChange={(e) => handleChange(item.id, e.target.value)}
                          onBlur={() => handleSave(item)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSave(item);
                          }}
                          className={`h-8 w-20 rounded-lg text-xs text-center font-mono font-black border transition ${
                            isSaving
                              ? "bg-amber-50 border-amber-300 dark:bg-amber-950/40 text-amber-700"
                              : "border-border bg-surface text-brand-600 dark:text-accent-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
                          }`}
                        />
                        {isDirty && !isSaving && (
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleSave(item);
                            }}
                            className="px-2 py-1 rounded-lg bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition"
                          >
                            Lưu
                          </button>
                        )}
                        {!isDirty && (localReceived[item.id] ?? 0) < item.quantity && !isSaving && (
                          <button
                            type="button"
                            onClick={() => commitReceivedValue(item, item.quantity)}
                            className="px-2 py-1 rounded-lg border border-border text-xs font-medium text-content-secondary hover:text-emerald-600 hover:border-emerald-300 transition"
                            title={`Đặt bằng SL đặt (${item.quantity})`}
                          >
                            Đủ
                          </button>
                        )}
                        {isSaving && (
                          <div className="w-3.5 h-3.5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                        )}
                      </div>
                    ) : (
                      <span className="font-mono font-bold text-content-primary">
                        {item.receivedQuantity ?? 0}
                      </span>
                    )}
                  </td>

                  <td className="p-3 text-xs text-right font-black text-emerald-600 dark:text-emerald-400">
                    {isFinalized ? (
                      <>
                        <div>{Number(actualLineTotal).toLocaleString()} đ</div>
                        {Number(actualLineTotal) !== Number(orderedLineTotal) && (
                          <div className="text-xs font-normal text-content-muted">
                            Đặt: {Number(orderedLineTotal).toLocaleString()} đ
                          </div>
                        )}
                      </>
                    ) : (
                      <span>{Number(orderedLineTotal).toLocaleString()} đ</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {detailPage?.totalPages > 1 && (
        <div className="flex gap-1.5 mt-3 justify-end">
          {[...Array(detailPage.totalPages).keys()].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleDetailPageChange(p)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                p === detailPage.number
                  ? "bg-brand-600 text-white shadow-xs"
                  : "bg-surface border border-border text-content-secondary hover:text-content-primary"
              }`}
            >
              {p + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

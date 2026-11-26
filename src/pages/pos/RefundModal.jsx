import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { refundItems, fetchRefundHistory, fetchOrderById } from "@/features/payment/paymentThunks";

const RefundModal = ({ open, payment, onClose, onSuccess }) => {
  const dispatch = useDispatch();
  const { refunding } = useSelector((s) => s.payment);

  const [reason, setReason] = useState("");
  const [selectedItems, setSelectedItems] = useState({});
  const [orderItems, setOrderItems] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [itemsError, setItemsError] = useState(false);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState("form");
  const [errorMsg, setErrorMsg] = useState("");
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const reasonRef = useRef(null);

  useEffect(() => {
    if (open && payment) {
      setStep("form");
      setReason("");
      setErrors({});
      setErrorMsg("");
      setOrderItems([]);
      setSelectedItems({});
      fetchItems();
      loadHistory();
      setTimeout(() => reasonRef.current?.focus(), 120);
    }
  }, [open, payment?.id]);

  // ✅ FIX: đọc đúng field "orderDetails" và map "name" thay vì "productName"
  const fetchItems = async () => {
    if (!payment?.orderId) return;
    setItemsLoading(true);
    setItemsError(false);
    try {
      const res = await dispatch(fetchOrderById(payment.orderId));
      const items = res.payload?.orderDetails || []; // ✅ fix 1

      setOrderItems(items);
      const init = {};
      items.forEach((item) => {
        init[item.productId] = {
          checked: false,
          quantity: 1,
          max: item.quantity,
          name: item.name,   // ✅ fix 2
          price: item.price,
        };
      });
      setSelectedItems(init);
    } catch {
      setItemsError(true);
    } finally {
      setItemsLoading(false);
    }
  };

  const loadHistory = async () => {
    if (!payment?.id) return;
    setHistoryLoading(true);
    try {
      const res = await dispatch(fetchRefundHistory(payment.id));
      setHistory(res.payload || []);
    } catch {
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const formatVND = (v) => Number(v).toLocaleString("vi-VN") + " đ";

  const checkedItems = Object.entries(selectedItems).filter(([, v]) => v.checked);

  const validate = () => {
    const e = {};
    if (!reason.trim()) e.reason = "Vui lòng nhập lý do hoàn tiền.";
    if (checkedItems.length === 0) e.items = "Vui lòng chọn ít nhất 1 sản phẩm để hoàn.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setStep("confirm");
  };

  const handleConfirm = async () => {
    setStep("form");
    const payload = {
      reason: reason.trim(),
      items: checkedItems.map(([productId, v]) => ({
        productId,
        quantity: Number(v.quantity),
      })),
    };
    try {
      const result = await dispatch(refundItems({ paymentId: payment.id, data: payload }));
      if (result.error) throw new Error(result.payload || "Refund failed");
      setStep("success");
      onSuccess?.(result.payload);
      loadHistory();
    } catch (err) {
      setErrorMsg(err.message || "Đã xảy ra lỗi. Vui lòng thử lại.");
      setStep("error");
    }
  };

  const toggleItem = (productId) => {
    setSelectedItems((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], checked: !prev[productId].checked },
    }));
    if (errors.items) setErrors((p) => ({ ...p, items: null }));
  };

  const changeQty = (productId, val) => {
    const max = selectedItems[productId].max;
    const qty = Math.max(1, Math.min(Number(val) || 1, max));
    setSelectedItems((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], quantity: qty },
    }));
  };

  if (!open || !payment) return null;

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px]"
        style={{ animation: "fadeIn 0.18s ease" }}
      />

      <div className="fixed z-50 inset-0 flex items-center justify-center p-4" style={{ pointerEvents: "none" }}>
        <div
          className="relative bg-surface rounded-2xl shadow-pos-modal border border-border w-full max-w-[520px] flex flex-col overflow-hidden text-content-primary"
          style={{ pointerEvents: "auto", animation: "slideUp 0.22s ease" }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between px-6 pt-6 pb-4 border-b border-border bg-surface-elevated/60">
            <div>
              <h2 className="text-[17px] font-bold tracking-tight text-content-primary">Hoàn tiền theo sản phẩm</h2>
              <p className="text-xs text-content-secondary mt-0.5 font-medium">
                #{payment.transactionId}&nbsp;·&nbsp;{payment.fullName}
              </p>
            </div>
            <button
              onClick={onClose}
              aria-label="Đóng cửa sổ hoàn tiền"
              className="text-content-muted hover:text-content-primary p-1.5 rounded-lg hover:bg-surface-elevated text-lg leading-none transition"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="overflow-y-auto max-h-[75vh]">

            {(step === "form" || step === "confirm") && (
              <div className="px-6 pt-5 pb-4 space-y-5">

                {/* Lý do */}
                <div>
                  <label className="block text-xs font-bold text-content-secondary mb-1.5 uppercase tracking-wide">
                    Lý do hoàn tiền <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    ref={reasonRef}
                    rows={2}
                    value={reason}
                    onChange={(e) => {
                      setReason(e.target.value);
                      if (errors.reason) setErrors((p) => ({ ...p, reason: null }));
                    }}
                    placeholder="Khách trả lại sản phẩm lỗi..."
                    className={`w-full border rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 bg-surface text-content-primary placeholder:text-content-muted transition ${
                      errors.reason ? "border-red-400 bg-red-50 dark:bg-red-950/20" : "border-border"
                    }`}
                  />
                  {errors.reason && <p className="text-xs text-red-500 mt-1">{errors.reason}</p>}
                </div>

                {/* Danh sách items */}
                <div>
                  <label className="block text-xs font-bold text-content-secondary mb-2 uppercase tracking-wide">
                    Chọn sản phẩm hoàn <span className="text-red-500">*</span>
                  </label>

                  {itemsLoading && (
                    <div className="flex items-center gap-2 py-4 text-sm text-content-secondary">
                      <span className="w-4 h-4 border-2 border-border border-t-brand-600 rounded-full animate-spin" />
                      Đang tải sản phẩm...
                    </div>
                  )}

                  {!itemsLoading && itemsError && (
                    <div className="flex items-center justify-between py-3 px-4 bg-red-50 border border-red-100 rounded-xl text-sm text-red-500">
                      Không thể tải sản phẩm.
                      <button onClick={fetchItems} className="underline text-xs">Thử lại</button>
                    </div>
                  )}

                  {!itemsLoading && !itemsError && orderItems.length === 0 && (
                    <p className="text-xs text-content-secondary py-2">Không có sản phẩm nào.</p>
                  )}

                  {!itemsLoading && !itemsError && orderItems.length > 0 && (
                    <div className="space-y-2">
                      {orderItems.map((item) => {
                        const si = selectedItems[item.productId] || {};
                        return (
                          <div
                            key={item.productId}
                            onClick={() => toggleItem(item.productId)}
                            className={`flex items-center gap-3 border rounded-xl px-4 py-3 cursor-pointer transition select-none ${
                              si.checked
                                ? "border-brand-600 bg-brand-50/70 dark:bg-brand-950/40"
                                : "border-border hover:border-brand-300 dark:hover:border-brand-800"
                            }`}
                          >
                            <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                              si.checked ? "bg-brand-600 border-brand-600" : "border-border"
                            }`}>
                              {si.checked && <span className="text-white text-[10px] font-bold">✓</span>}
                            </div>

                            <div className="flex-1 min-w-0">
                              {/* ✅ fix 3: dùng item.name */}
                              <p className="text-sm font-bold text-content-primary truncate">{item.name}</p>
                              <p className="text-xs text-content-secondary font-medium">
                                {item.quantity} x {formatVND(item.price)}
                              </p>
                            </div>

                            {si.checked && (
                              <div
                                className="flex items-center gap-1.5"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  onClick={() => changeQty(item.productId, si.quantity - 1)}
                                  className="w-6 h-6 rounded-md border border-border text-sm hover:bg-surface-elevated flex items-center justify-center font-bold"
                                >−</button>
                                <input
                                  type="number"
                                  min={1}
                                  max={item.quantity}
                                  value={si.quantity}
                                  onChange={(e) => changeQty(item.productId, e.target.value)}
                                  className="w-10 text-center border border-border bg-surface text-content-primary rounded-md text-sm py-0.5 focus:outline-none focus:ring-1 focus:ring-brand-500/20"
                                />
                                <button
                                  onClick={() => changeQty(item.productId, si.quantity + 1)}
                                  className="w-6 h-6 rounded-md border border-border text-sm hover:bg-surface-elevated flex items-center justify-center font-bold"
                                >+</button>
                                <span className="text-xs text-content-secondary font-medium">/ {item.quantity}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {errors.items && <p className="text-xs text-red-500 mt-1.5">{errors.items}</p>}
                </div>

                {/* Confirm preview */}
                {step === "confirm" && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
                    <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide">Xác nhận hoàn tiền</p>
                    <div className="space-y-1">
                      {checkedItems.map(([productId, v]) => (
                        <div key={productId} className="flex justify-between text-sm">
                          <span className="text-gray-600 truncate max-w-[65%]">{v.name}</span>
                          <span className="text-amber-700 font-medium">x{v.quantity}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-amber-200 pt-2 flex justify-between text-sm">
                      <span className="text-gray-500">Lý do</span>
                      <span className="text-right text-gray-700 max-w-[60%] truncate">{reason}</span>
                    </div>
                    <p className="text-[11px] text-amber-600 pt-1">⚠️ Thao tác này không thể hoàn tác. Bạn có chắc chắn?</p>
                  </div>
                )}
              </div>
            )}

            {/* SUCCESS */}
            {step === "success" && (
              <div className="flex flex-col items-center px-6 py-10 gap-3">
                <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-2xl text-emerald-700 dark:text-emerald-300">✓</div>
                <p className="font-bold text-content-primary">Hoàn tiền thành công!</p>
                <p className="text-sm text-content-secondary text-center">Các sản phẩm đã được hoàn trả.</p>
                <button onClick={onClose} className="mt-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-xs transition">Đóng</button>
              </div>
            )}

            {/* ERROR */}
            {step === "error" && (
              <div className="flex flex-col items-center px-6 py-10 gap-3">
                <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-950/60 flex items-center justify-center text-2xl text-red-700 dark:text-red-300">✕</div>
                <p className="font-bold text-content-primary">Hoàn tiền thất bại</p>
                <p className="text-sm text-red-500 text-center">{errorMsg}</p>
                <button onClick={() => setStep("form")} className="mt-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-xs transition">Thử lại</button>
              </div>
            )}

            {/* Refund history */}
            {(step === "form" || step === "confirm") && (
              <div className="px-6 pb-6">
                <p className="text-xs font-bold text-content-secondary uppercase tracking-wide mb-2">Lịch sử hoàn tiền</p>
                {historyLoading ? (
                  <p className="text-xs text-content-secondary py-2">Đang tải...</p>
                ) : history.length === 0 ? (
                  <p className="text-xs text-content-secondary py-2">Chưa có lần hoàn tiền nào.</p>
                ) : (
                  <div className="space-y-2">
                    {history.map((h, i) => (
                      <div key={i} className="flex items-center justify-between text-xs bg-surface-elevated border border-border rounded-lg px-3 py-2">
                        <div>
                          {/* ✅ fix 4: đọc đúng field từ RefundRecord backend trả về */}
                          <p className="text-content-primary font-medium">{h.reason || "—"}</p>
                          <p className="text-content-muted">
                            {h.date ? new Date(h.date).toLocaleString("vi-VN") : "—"}
                          </p>
                        </div>
                        <span className="text-red-500 font-bold">-{formatVND(h.amount || 0)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          {(step === "form" || step === "confirm") && (
            <div className="flex gap-2.5 px-6 py-4 border-t border-border bg-surface shrink-0">
              {step === "form" ? (
                <>
                  <button
                    onClick={onClose}
                    className="flex-1 border border-border rounded-xl py-2.5 text-sm font-semibold text-content-primary hover:bg-surface-elevated transition"
                  >
                    Hủy
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="flex-1 bg-brand-600 hover:bg-brand-700 text-white rounded-xl py-2.5 text-sm font-bold shadow-xs transition"
                  >
                    Tiếp tục
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setStep("form")}
                    className="flex-1 border border-border rounded-xl py-2.5 text-sm font-semibold text-content-primary hover:bg-surface-elevated transition"
                  >
                    Quay lại
                  </button>
                  <button
                    onClick={handleConfirm}
                    disabled={refunding}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-xl py-2.5 text-sm font-bold transition disabled:opacity-60 flex items-center justify-center gap-2 shadow-xs"
                  >
                    {refunding && <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
                    Xác nhận hoàn tiền
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn  { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: translateY(0) } }
      `}</style>
    </>
  );
};

export default RefundModal;
import React, { useEffect } from "react";
import { BookmarkIcon, XMarkIcon, TrashIcon, ArrowUturnLeftIcon } from "@heroicons/react/24/solid";

export default function HeldOrdersModal({
  open = false,
  onClose,
  heldOrders = [],
  onRestore,
  onDelete,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full shadow-pos-modal border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[85vh] animate-fadeIn">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-brand-600 text-white">
          <div className="flex items-center gap-2 font-bold text-base">
            <BookmarkIcon className="h-5 w-5 text-amber-300" />
            <span>Danh sách đơn hàng tạm ({heldOrders.length})</span>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-brand-700 p-1.5 rounded-lg transition"
            aria-label="Đóng"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 overflow-y-auto space-y-3">
          {heldOrders.length === 0 ? (
            <div className="text-center py-10 text-content-secondary">
              <BookmarkIcon className="h-14 w-14 mx-auto mb-2.5 text-content-muted opacity-60" />
              <p className="text-base font-bold text-content-primary">
                Hiện không có đơn hàng tạm nào
              </p>
              <p className="text-xs text-content-secondary mt-1">
                Bấm nút "Treo đơn" trong giỏ hàng để tạm lưu đơn phục vụ khách khác.
              </p>
            </div>
          ) : (
            heldOrders.map((held, idx) => (
              <div
                key={held.id}
                className="bg-surface-elevated rounded-xl p-3.5 border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-brand-500/50 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm text-content-primary flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>Đơn tạm #{idx + 1}</span>
                    <span className="text-xs font-mono font-medium text-content-muted">
                      • {held.createdAt}
                    </span>
                  </div>
                  <div className="text-sm text-content-secondary mt-1">
                    {held.items.length} món •{" "}
                    <strong className="text-brand-600 dark:text-accent-400 text-base font-black">
                      {(held.subtotal || 0).toLocaleString()} đ
                    </strong>
                  </div>
                  <div className="text-xs text-content-muted truncate mt-1 font-medium">
                    {held.items.map((i) => `${i.name} (x${i.quantity})`).join(", ")}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 flex-shrink-0">
                  <button
                    onClick={() => onRestore(held)}
                    className="h-11 bg-emerald-600 hover:bg-emerald-500 text-white px-5 rounded-xl text-sm font-extrabold shadow-sm transition flex items-center gap-2 cursor-pointer"
                  >
                    <ArrowUturnLeftIcon className="h-5 w-5" />
                    <span>Mở đơn</span>
                  </button>
                  <button
                    onClick={() => onDelete(held.id)}
                    className="w-11 h-11 flex items-center justify-center text-red-500 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/60 border border-red-200 dark:border-red-900/50 rounded-xl transition cursor-pointer"
                    title="Xóa đơn tạm này"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex justify-end">
          <button
            onClick={onClose}
            className="h-11 px-6 text-sm font-extrabold text-slate-700 dark:text-slate-200 border-2 border-slate-300 dark:border-slate-700 rounded-xl hover:bg-white dark:hover:bg-slate-800 transition cursor-pointer"
          >
            Đóng (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}

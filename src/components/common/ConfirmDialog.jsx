import React, { useEffect, useRef } from "react";
import { Dialog, DialogFooter, Button } from "@material-tailwind/react";
import {
  ExclamationTriangleIcon,
  InformationCircleIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

export default function ConfirmDialog({
  open = false,
  title = "Xác nhận hành động",
  message = "Bạn có chắc chắn muốn thực hiện thao tác này?",
  confirmText = "Xác nhận",
  cancelText = "Hủy bỏ",
  confirmColor = "red",
  onConfirm,
  onClose,
  loading = false,
}) {
  const confirmBtnRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => confirmBtnRef.current?.focus(), 50);
    }
  }, [open]);

  if (!open) return null;

  const getIcon = () => {
    switch (confirmColor) {
      case "red":
        return <TrashIcon className="h-5 w-5 text-status-danger" />;
      case "amber":
        return <ExclamationTriangleIcon className="h-5 w-5 text-status-warning" />;
      default:
        return <InformationCircleIcon className="h-5 w-5 text-brand-600" />;
    }
  };

  const getBgIcon = () => {
    switch (confirmColor) {
      case "red":
        return "bg-status-danger-bg border-status-danger-border";
      case "amber":
        return "bg-status-warning-bg border-status-warning-border";
      default:
        return "bg-brand-50 border-brand-200";
    }
  };

  return (
    <Dialog
      open={open}
      handler={onClose}
      size="xs"
      className="p-5 sm:p-6 rounded-2xl shadow-pos-modal border border-border bg-surface text-content-primary w-[calc(100vw-2rem)] sm:w-full max-w-[420px] mx-auto"
      dismiss={{ escapeKey: true }}
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`w-10 h-10 rounded-xl border flex-shrink-0 flex items-center justify-center ${getBgIcon()}`}
        >
          {getIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-content-heading">
            {title}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-content-secondary leading-relaxed whitespace-pre-line">
            {message}
          </p>
        </div>
      </div>

      <DialogFooter className="mt-5 pt-4 border-t border-border flex items-center justify-end gap-2 p-0">
        <Button
          variant="text"
          onClick={onClose}
          disabled={loading}
          className="h-9 normal-case text-xs font-semibold text-content-secondary hover:text-content-primary hover:bg-canvas-subtle rounded-lg px-3.5"
        >
          {cancelText}
        </Button>
        <Button
          ref={confirmBtnRef}
          color={confirmColor === "red" ? "red" : "amber"}
          onClick={onConfirm}
          disabled={loading}
          className={`h-9 normal-case text-xs font-semibold flex items-center gap-1.5 rounded-lg shadow-none px-4 transition-colors ${
            confirmColor === "red"
              ? "bg-red-600 hover:bg-red-700 text-white"
              : "bg-brand-600 hover:bg-brand-700 text-white"
          }`}
        >
          {loading ? (
            <>
              <span className="animate-spin inline-block h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full" />
              <span>Đang xử lý...</span>
            </>
          ) : (
            confirmText
          )}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

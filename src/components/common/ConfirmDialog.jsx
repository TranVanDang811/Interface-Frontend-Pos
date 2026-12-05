import React, { useEffect, useRef } from "react";
import {
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Button,
  Typography,
} from "@material-tailwind/react";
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
  confirmColor = "red", // "red" | "blue" | "amber" | "green"
  onConfirm,
  onClose,
  loading = false,
}) {
  const confirmBtnRef = useRef(null);

  // Focus confirm button when dialog opens & listen for Escape
  useEffect(() => {
    if (open) {
      setTimeout(() => confirmBtnRef.current?.focus(), 50);
    }
  }, [open]);

  if (!open) return null;

  const getIcon = () => {
    switch (confirmColor) {
      case "red":
        return <TrashIcon className="h-6 w-6 text-red-600" />;
      case "amber":
        return <ExclamationTriangleIcon className="h-6 w-6 text-amber-600" />;
      default:
        return <InformationCircleIcon className="h-6 w-6 text-brand-600" />;
    }
  };

  const getBgIcon = () => {
    switch (confirmColor) {
      case "red":
        return "bg-red-50 border-red-200";
      case "amber":
        return "bg-amber-50 border-amber-200";
      default:
        return "bg-brand-50 border-brand-200";
    }
  };

  return (
    <Dialog
      open={open}
      handler={onClose}
      size="xs"
      className="p-4 sm:p-5 rounded-2xl shadow-pos-modal border border-border bg-surface text-content-primary w-[calc(100vw-2rem)] sm:w-full max-w-[420px] mx-auto"
      dismiss={{ escapeKey: true }}
    >
      <div className="flex items-start gap-4">
        <div
          className={`p-3 rounded-xl border flex-shrink-0 flex items-center justify-center ${getBgIcon()}`}
        >
          {getIcon()}
        </div>
        <div className="flex-1">
          <Typography variant="h6" className="font-bold text-content-primary">
            {title}
          </Typography>
          <Typography
            variant="small"
            className="mt-1 font-normal text-xs sm:text-sm text-content-secondary leading-relaxed whitespace-pre-line"
          >
            {message}
          </Typography>
        </div>
      </div>

      <DialogFooter className="mt-5 pt-3 border-t border-border flex items-center justify-end gap-2 p-0">
        <Button
          variant="text"
          onClick={onClose}
          disabled={loading}
          className="normal-case text-xs font-semibold text-content-secondary hover:text-content-primary rounded-xl px-3"
        >
          {cancelText}
        </Button>
        <Button
          ref={confirmBtnRef}
          color={confirmColor === "red" ? "red" : "amber"}
          onClick={onConfirm}
          disabled={loading}
          className={`normal-case text-xs font-bold flex items-center gap-1.5 rounded-xl shadow-xs px-4 py-2 transition ${
            confirmColor === "red"
              ? "bg-red-600 hover:bg-red-700 text-white"
              : "bg-brand-600 hover:bg-brand-700 text-white"
          }`}
        >
          {loading ? (
            <>
              <span className="animate-spin inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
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

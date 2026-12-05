import React, { useEffect } from "react";
import PropTypes from "prop-types";
import {
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Button,
  Typography,
} from "@material-tailwind/react";
import { PrinterIcon, XMarkIcon, CheckCircleIcon } from "@heroicons/react/24/solid";
import ThermalReceipt from "./ThermalReceipt";
import PosTerminalBadge from "./PosTerminalBadge";
import { printThermalInvoice } from "@/utils/printInvoice";

export default function ThermalInvoiceModal({
  open = false,
  htmlContent = "",
  loading = false,
  paymentId = null,
  terminalId = null,
  shiftCode = null,
  onClose,
  title = "Hóa Đơn Bán Hàng",
}) {
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Enter" && !loading && htmlContent) {
        e.preventDefault();
        handlePrint();
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, loading, htmlContent, onClose]);

  const handlePrint = () => {
    if (!htmlContent) return;
    const ok = printThermalInvoice(htmlContent, `HoaDon-${paymentId || "POS"}`);
    if (!ok) {
      alert("Trình duyệt đã chặn cửa sổ pop-up. Vui lòng cấp quyền mở pop-up để in hóa đơn!");
    }
  };

  if (!open) return null;

  return (
    <Dialog
      open={open}
      handler={onClose}
      size="sm"
      className="w-[calc(100vw-1.5rem)] sm:w-full max-w-[440px] p-0 rounded-2xl bg-surface border border-border shadow-pos-modal overflow-hidden select-none mx-auto"
      dismiss={{ escapeKey: true }}
    >
      {/* Header */}
      <DialogHeader className="bg-canvas-subtle border-b border-border px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 flex items-center justify-center">
            <CheckCircleIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <Typography variant="h6" className="text-sm font-bold text-content-primary">
                {title}
              </Typography>
              {terminalId && <PosTerminalBadge terminalId={terminalId} />}
            </div>
            {(paymentId || shiftCode) && (
              <span className="text-[11px] font-mono text-content-muted">
                {paymentId ? `Mã GD: ${paymentId}` : ""}
                {paymentId && shiftCode ? " • " : ""}
                {shiftCode ? `Ca: ${shiftCode}` : ""}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-content-muted hover:text-content-primary hover:bg-canvas transition"
          aria-label="Đóng"
        >
          <XMarkIcon className="w-5 h-5" />
        </button>
      </DialogHeader>

      {/* Body with Thermal Receipt Preview */}
      <DialogBody className="p-4 sm:p-5 max-h-[70vh] overflow-y-auto bg-canvas">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 text-content-muted gap-3">
            <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-semibold">Đang tạo nội dung hóa đơn...</span>
          </div>
        ) : (
          <ThermalReceipt html={htmlContent} />
        )}
      </DialogBody>

      {/* Footer */}
      <DialogFooter className="bg-surface border-t border-border px-5 py-3.5 flex items-center justify-between gap-2">
        <span className="text-[11px] text-content-muted hidden sm:inline">
          Nhấn <kbd className="px-1.5 py-0.5 bg-canvas-subtle border border-border rounded text-[10px] font-mono">Enter</kbd> để in, <kbd className="px-1.5 py-0.5 bg-canvas-subtle border border-border rounded text-[10px] font-mono">Esc</kbd> để đóng
        </span>

        <div className="flex items-center gap-2.5 ml-auto">
          <Button
            variant="outlined"
            size="md"
            onClick={onClose}
            className="normal-case text-sm font-bold text-content-primary border-border-strong hover:bg-canvas-subtle rounded-xl h-11 px-5"
          >
            Đóng
          </Button>

          <Button
            size="md"
            onClick={handlePrint}
            disabled={loading || !htmlContent}
            className="normal-case text-sm font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl h-11 px-5 flex items-center gap-2 shadow-md transition"
          >
            <PrinterIcon className="w-5 h-5" />
            <span>In hóa đơn</span>
          </Button>
        </div>
      </DialogFooter>
    </Dialog>
  );
}

ThermalInvoiceModal.propTypes = {
  open: PropTypes.bool,
  htmlContent: PropTypes.string,
  loading: PropTypes.bool,
  paymentId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  terminalId: PropTypes.string,
  shiftCode: PropTypes.string,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string,
};

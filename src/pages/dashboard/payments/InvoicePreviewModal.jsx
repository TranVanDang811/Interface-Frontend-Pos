import React from "react";
import { Button } from "@material-tailwind/react";
import { XMarkIcon, PrinterIcon } from "@heroicons/react/24/solid";

export default function InvoicePreviewModal({
  modal,
  onClose,
  onPrint,
}) {
  if (!modal.open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface rounded-2xl w-full max-w-[420px] max-h-[92vh] flex flex-col shadow-pos-modal border border-border overflow-hidden animate-fadeIn select-none"
      >
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between bg-canvas-subtle/80">
          <div>
            <div className="font-bold text-content-primary text-sm">
              Xem Trước Hóa Đơn Bán Lẻ
            </div>
            <div className="text-xs font-mono text-content-secondary mt-0.5">
              Mã GD: #{modal.paymentId}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-content-muted hover:text-content-primary p-1.5 rounded-lg hover:bg-canvas-subtle transition"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Content: Cuộn bill in nhiệt */}
        <div className="p-4 overflow-y-auto bg-canvas-subtle/50 flex items-center justify-center min-h-[320px]">
          {modal.loading ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs text-content-secondary font-medium">Đang tạo bản in hóa đơn...</span>
            </div>
          ) : modal.htmlContent ? (
            <div className="bg-white p-4 sm:p-5 shadow-sm rounded-lg border border-border w-full max-w-[290px] overflow-x-auto text-[11px] font-mono leading-tight text-neutral-900">
              <div
                dangerouslySetInnerHTML={{ __html: modal.htmlContent }}
              />
            </div>
          ) : (
            <div className="text-xs text-red-500 font-medium">
              Không thể tải nội dung hóa đơn
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2.5 p-4 border-t border-border bg-surface">
          <Button
            size="sm"
            variant="outlined"
            className="font-semibold rounded-xl text-xs normal-case border-border text-content-secondary hover:text-content-primary"
            onClick={onClose}
          >
            Đóng
          </Button>
          <Button
            size="sm"
            color="emerald"
            className="flex items-center gap-1.5 font-bold rounded-xl shadow-pos-action text-xs normal-case"
            onClick={onPrint}
            disabled={!modal.htmlContent}
          >
            <PrinterIcon className="w-4 h-4" />
            <span>In ngay</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

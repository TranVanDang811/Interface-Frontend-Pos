import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";
import { ClipboardDocumentIcon, CheckIcon, QrCodeIcon } from "@heroicons/react/24/outline";

const BANK_LABELS = {
  VCB: "Vietcombank (VCB)",
  MB: "MB Bank (MB)",
  TCB: "Techcombank (TCB)",
  ACB: "ACB",
  BIDV: "BIDV",
  ICB: "VietinBank (CTG)",
  VPB: "VPBank",
  TPB: "TPBank",
};

export default function BankQrPaymentBox({ amount, terminalLabel, orderCode }) {
  const bankId = (import.meta.env.VITE_VIETQR_BANK_ID || "VCB").trim().toUpperCase();
  const accountNo = (import.meta.env.VITE_VIETQR_ACCOUNT_NO || "9366415525").trim();
  const accountName = (import.meta.env.VITE_VIETQR_ACCOUNT_NAME || "").trim();

  const [copiedField, setCopiedField] = useState(null);
  const [imgError, setImgError] = useState(false);

  const safeAmount = Math.max(0, Math.round(Number(amount) || 0));
  const transferNote = useMemo(() => {
    const cleanTerminal = (terminalLabel || "POS").replace(/[^A-Za-z0-9]/g, "");
    const cleanRef = orderCode ? orderCode.replace(/[^A-Za-z0-9]/g, "") : "THANHTOAN";
    return `POS ${cleanTerminal} ${cleanRef}`.trim().slice(0, 50);
  }, [terminalLabel, orderCode]);

  const qrUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (safeAmount > 0) {
      params.set("amount", String(safeAmount));
    }
    params.set("addInfo", transferNote);
    if (accountName) {
      params.set("accountName", accountName);
    }
    return `https://img.vietqr.io/image/${encodeURIComponent(bankId)}-${encodeURIComponent(accountNo)}-compact2.png?${params.toString()}`;
  }, [bankId, accountNo, accountName, safeAmount, transferNote]);

  const handleCopy = async (field, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="pt-5 border-t border-border">
      <div className="rounded-xl bg-canvas-subtle/80 border border-blue-200 dark:border-blue-900/60 p-4 flex flex-col sm:flex-row items-center gap-4">
        <div className="shrink-0 w-44 h-44 rounded-xl bg-white p-2 border border-border flex items-center justify-center shadow-2xs">
          {!imgError ? (
            <img
              src={qrUrl}
              alt={`VietQR ${bankId} ${accountNo}`}
              onError={() => setImgError(true)}
              className="w-full h-full object-contain rounded-lg"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-center text-xs text-gray-500 px-2">
              <QrCodeIcon className="w-10 h-10 text-blue-500 mb-1" />
              <span>Không tải được ảnh VietQR. Vui lòng chuyển khoản theo STK bên cạnh.</span>
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-extrabold text-blue-700 dark:text-blue-400">
              Quét mã VietQR để thanh toán
            </span>
            <span className="text-lg font-mono font-black text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
              {safeAmount.toLocaleString()} đ
            </span>
          </div>

          <div className="grid grid-cols-1 gap-1.5 text-xs bg-surface rounded-lg p-3 border border-border">
            <div className="flex items-center justify-between gap-2">
              <span className="text-content-secondary">Ngân hàng:</span>
              <span className="font-bold text-content-primary">{BANK_LABELS[bankId] || bankId}</span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-content-secondary">Số tài khoản:</span>
              <button
                type="button"
                onClick={() => handleCopy("acc", accountNo)}
                className="inline-flex items-center gap-1 font-mono font-bold text-content-primary hover:text-blue-600 cursor-pointer"
                title="Sao chép số tài khoản"
              >
                <span>{accountNo}</span>
                {copiedField === "acc" ? (
                  <CheckIcon className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <ClipboardDocumentIcon className="w-3.5 h-3.5 text-content-secondary" />
                )}
              </button>
            </div>

            {accountName && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-content-secondary">Chủ tài khoản:</span>
                <span className="font-bold text-content-primary uppercase">{accountName}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="text-content-secondary">Nội dung CK:</span>
              <button
                type="button"
                onClick={() => handleCopy("note", transferNote)}
                className="inline-flex items-center gap-1 font-mono font-semibold text-content-primary hover:text-blue-600 cursor-pointer"
                title="Sao chép nội dung chuyển khoản"
              >
                <span>{transferNote}</span>
                {copiedField === "note" ? (
                  <CheckIcon className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <ClipboardDocumentIcon className="w-3.5 h-3.5 text-content-secondary" />
                )}
              </button>
            </div>
          </div>

          <p className="text-[11px] text-content-secondary leading-relaxed">
            Khách hàng quét mã bằng ứng dụng ngân hàng. Sau khi xác nhận tiền đã vào tài khoản, bấm{" "}
            <strong className="text-content-primary">Thanh toán (F4)</strong> để hoàn tất đơn và in hóa đơn.
          </p>
        </div>
      </div>
    </div>
  );
}

BankQrPaymentBox.propTypes = {
  amount: PropTypes.number.isRequired,
  terminalLabel: PropTypes.string,
  orderCode: PropTypes.string,
};

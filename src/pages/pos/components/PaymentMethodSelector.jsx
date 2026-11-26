import React from "react";
import PropTypes from "prop-types";
import {
  BanknotesIcon,
  QrCodeIcon,
  CreditCardIcon,
  DevicePhoneMobileIcon,
} from "@heroicons/react/24/solid";

const PAYMENT_METHODS = [
  {
    id: "CASH",
    name: "Tiền mặt",
    subtext: "Thanh toán trực tiếp",
    icon: BanknotesIcon,
    color: "text-emerald-600 dark:text-emerald-400",
    bgActive: "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30",
  },
  {
    id: "BANK_TRANSFER",
    name: "Chuyển khoản QR",
    subtext: "VietQR / Mobile Banking",
    icon: QrCodeIcon,
    color: "text-blue-600 dark:text-blue-400",
    bgActive: "border-blue-500 bg-blue-50/50 dark:bg-blue-950/30",
  },
  {
    id: "MOMO",
    name: "Ví MoMo",
    subtext: "Quét mã MoMo",
    icon: DevicePhoneMobileIcon,
    color: "text-pink-600 dark:text-pink-400",
    bgActive: "border-pink-500 bg-pink-50/50 dark:bg-pink-950/30",
  },
  {
    id: "CREDIT_CARD",
    name: "Thẻ / Quẹt POS",
    subtext: "Visa, Master, Napas",
    icon: CreditCardIcon,
    color: "text-indigo-600 dark:text-indigo-400",
    bgActive: "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30",
  },
];

export default function PaymentMethodSelector({ selectedMethod, onSelectMethod }) {
  return (
    <div className="bg-canvas-subtle/80 rounded-2xl p-4 sm:p-5 border border-border mb-4 shadow-2xs">
      <div className="flex items-center gap-2.5 mb-3.5">
        <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
          <BanknotesIcon className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-content-primary uppercase tracking-wide">
            Phương Thức Thanh Toán
          </h2>
          <p className="text-[11px] text-content-muted">Chọn kênh thanh toán khách yêu cầu</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {PAYMENT_METHODS.map((method) => {
          const Icon = method.icon;
          const isSelected = selectedMethod === method.id;

          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onSelectMethod(method.id)}
              className={`p-3 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between select-none ${
                isSelected
                  ? `${method.bgActive} border-2 shadow-sm -translate-y-0.5`
                  : "border-border bg-surface hover:border-brand-500/40 hover:bg-canvas-subtle"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className={`w-5 h-5 ${method.color}`} />
                {isSelected && (
                  <span className="w-2 h-2 rounded-full bg-brand-600 dark:bg-accent-400 animate-pulse" />
                )}
              </div>
              <div>
                <div className="text-xs font-bold text-content-primary leading-tight">
                  {method.name}
                </div>
                <div className="text-[10px] text-content-muted mt-0.5 line-clamp-1">
                  {method.subtext}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

PaymentMethodSelector.propTypes = {
  selectedMethod: PropTypes.string.isRequired,
  onSelectMethod: PropTypes.func.isRequired,
};

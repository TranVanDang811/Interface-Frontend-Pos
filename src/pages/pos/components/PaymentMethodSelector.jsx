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
    <div className="space-y-3">
      <h2 className="text-sm font-extrabold text-content-primary uppercase tracking-wide">
        Phương thức thanh toán
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {PAYMENT_METHODS.map((method) => {
          const Icon = method.icon;
          const isSelected = selectedMethod === method.id;

          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onSelectMethod(method.id)}
              className={`min-h-[84px] p-3.5 rounded-xl border-2 text-left transition-all duration-150 flex flex-col justify-between select-none cursor-pointer active:scale-[0.98] ${
                isSelected
                  ? `${method.bgActive} shadow-sm`
                  : "border-border bg-canvas-subtle/60 dark:bg-[#2B231E] hover:border-brand-500/50 hover:bg-canvas-subtle dark:hover:bg-[#362C25]"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className={`w-6 h-6 ${method.color}`} />
                {isSelected && (
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                )}
              </div>
              <div>
                <div className="text-sm font-extrabold text-content-primary leading-tight">
                  {method.name}
                </div>
                <div className="text-[11px] text-content-secondary mt-0.5 line-clamp-1">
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

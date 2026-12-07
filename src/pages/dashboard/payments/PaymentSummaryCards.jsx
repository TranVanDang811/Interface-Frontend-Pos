import React from "react";
import PropTypes from "prop-types";
import {
  CurrencyDollarIcon,
  BanknotesIcon,
  CreditCardIcon,
  ShoppingBagIcon,
} from "@heroicons/react/24/solid";
import { StatCard } from "@/components/common";

export default function PaymentSummaryCards({ displaySummary, formatMoney }) {
  const rev = Number(displaySummary?.totalRevenue) || 0;
  const cash = Number(displaySummary?.totalCash) || 0;
  const digital = Number(displaySummary?.totalDigital) || 0;

  const cashPercent = rev > 0 ? Math.round((cash / rev) * 100) : 0;
  const digitalPercent = rev > 0 ? Math.round((digital / rev) * 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {/* Card 1: Tổng Doanh Thu Thực Thu */}
      <StatCard
        title="Tổng Doanh Thu Thực Thu"
        value={formatMoney(displaySummary?.totalRevenue)}
        subtitle="Giao dịch thành công trong kỳ"
        icon={CurrencyDollarIcon}
        iconColor="emerald"
        badge="Thực thu"
        badgeColor="emerald"
        isHero={true}
      />

      {/* Card 2: Tiền mặt tại két */}
      <StatCard
        title="Doanh Thu Tiền Mặt (Két)"
        value={formatMoney(displaySummary?.totalCash)}
        subtitle={`Chiếm ${cashPercent}% tổng thu tiền mặt`}
        icon={BanknotesIcon}
        iconColor="brand"
        badge={`${cashPercent}% Két`}
        badgeColor="brand"
      />

      {/* Card 3: Chuyển khoản & Ví điện tử */}
      <StatCard
        title="Chuyển Khoản & Ví Điện Tử"
        value={formatMoney(displaySummary?.totalDigital)}
        subtitle={`Chiếm ${digitalPercent}% qua TK / MoMo / QR`}
        icon={CreditCardIcon}
        iconColor="neutral"
        badge={`${digitalPercent}% Digital`}
        badgeColor="neutral"
      />

      {/* Card 4: Tiền hoàn & Tổng đơn */}
      <StatCard
        title="Tiền Đã Hoàn & Giao Dịch"
        value={formatMoney(displaySummary?.totalRefunded)}
        subtitle={`${displaySummary?.totalTransactions || 0} lượt thanh toán ghi nhận`}
        icon={ShoppingBagIcon}
        iconColor="amber"
        badge={`${displaySummary?.totalTransactions || 0} GD`}
        badgeColor="amber"
      />
    </div>
  );
}

PaymentSummaryCards.propTypes = {
  displaySummary: PropTypes.shape({
    totalRevenue: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    totalCash: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    totalDigital: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    totalRefunded: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    totalTransactions: PropTypes.number,
  }),
  formatMoney: PropTypes.func.isRequired,
};

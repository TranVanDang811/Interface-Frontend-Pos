import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  ClipboardDocumentListIcon,
  ChevronRightIcon,
  DocumentDuplicateIcon,
  CheckIcon,
  ShoppingBagIcon,
} from "@heroicons/react/24/solid";
import { StatusBadge } from "@/components/common";
import PosTerminalBadge from "@/components/pos/PosTerminalBadge";
import { formatMoney, formatDateTime } from "@/utils/format";

function getRelativeTimeLabel(dateInput) {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (diffSec < 60) return "Vừa xong";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} phút trước`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} giờ trước`;
  return `${Math.floor(diffSec / 86400)} ngày trước`;
}

export default function RecentOrdersTable({ recentOrders = [] }) {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState("ALL"); // "ALL" | "PAID" | "OTHER"
  const [copiedCode, setCopiedCode] = useState(null);

  const filteredOrders = useMemo(() => {
    const list = Array.isArray(recentOrders) ? recentOrders : [];
    if (statusFilter === "PAID") {
      return list.filter((o) =>
        ["PAID", "COMPLETED", "SUCCESS"].includes((o.status || "").toUpperCase())
      );
    }
    if (statusFilter === "OTHER") {
      return list.filter(
        (o) =>
          !["PAID", "COMPLETED", "SUCCESS"].includes(
            (o.status || "").toUpperCase()
          )
      );
    }
    return list;
  }, [recentOrders, statusFilter]);

  // Display maximum 5 recent orders to prevent card stretching
  const displayedOrders = useMemo(() => {
    return filteredOrders.slice(0, 5);
  }, [filteredOrders]);

  const handleCopy = (e, code) => {
    e.stopPropagation();
    if (!code || !navigator?.clipboard) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-5 sm:p-6 flex flex-col justify-between h-full min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-canvas-subtle text-brand-700 dark:text-accent-300 border border-border flex items-center justify-center flex-shrink-0">
            <ClipboardDocumentListIcon className="w-4.5 h-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-content-heading tracking-tight">
                Đơn Hàng Gần Đây
              </h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-canvas-subtle border border-border text-content-secondary tabular-nums">
                {displayedOrders.length}
              </span>
            </div>
            <p className="text-xs text-content-muted mt-0.5">
              Cập nhật những giao dịch mới nhất tại quầy
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Quick Filter Tabs */}
          <div className="inline-flex items-center p-0.5 rounded-lg bg-canvas-subtle border border-border">
            {[
              { id: "ALL", label: "Tất cả" },
              { id: "PAID", label: "Đã TT" },
              { id: "OTHER", label: "Khác" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  statusFilter === tab.id
                    ? "bg-surface text-content-heading border border-border"
                    : "text-content-muted hover:text-content-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate("/dashboard/orders-history")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-accent-400 hover:underline px-2 py-1"
          >
            <span>Tất cả đơn</span>
            <ChevronRightIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Body */}
      {displayedOrders.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 rounded-xl bg-canvas-subtle border border-dashed border-border min-h-[220px]">
          <div className="w-11 h-11 rounded-xl bg-surface border border-border flex items-center justify-center text-content-muted mb-3">
            <ShoppingBagIcon className="w-5 h-5 opacity-70" />
          </div>
          <p className="text-sm font-semibold text-content-primary">
            Không có đơn hàng phù hợp
          </p>
          <p className="text-xs text-content-muted mt-1 max-w-xs">
            {statusFilter === "ALL"
              ? "Đơn hàng tạo từ màn hình POS sẽ xuất hiện tại đây."
              : "Thử chọn bộ lọc Tất cả để xem các đơn gần đây."}
          </p>
          {statusFilter !== "ALL" && (
            <button
              type="button"
              onClick={() => setStatusFilter("ALL")}
              className="mt-3 px-3 py-1.5 text-xs font-semibold rounded-lg bg-surface border border-border text-brand-600 dark:text-accent-400 hover:bg-surface-elevated transition-colors"
            >
              Xem tất cả đơn
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-xs font-semibold text-content-secondary">
                  <th className="py-2.5 px-3">Mã đơn hàng</th>
                  <th className="py-2.5 px-3">Thời gian</th>
                  <th className="py-2.5 px-3 text-center">Trạng thái</th>
                  <th className="py-2.5 px-3 text-right">Tổng tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-sm">
                {displayedOrders.map((order, idx) => (
                  <tr
                    key={`${order.orderCode}-${idx}`}
                    onClick={() => navigate("/dashboard/orders-history")}
                    className="pos-table-row cursor-pointer group hover:bg-canvas-subtle/80 transition-colors"
                  >
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-xs sm:text-sm font-semibold text-content-heading group-hover:text-brand-600 dark:group-hover:text-accent-400 transition-colors">
                          {order.orderCode}
                        </span>
                        {order.terminalId && (
                          <PosTerminalBadge terminalId={order.terminalId} showIcon={false} />
                        )}
                        <button
                          type="button"
                          onClick={(e) => handleCopy(e, order.orderCode)}
                          className="p-1 rounded-md text-content-muted hover:text-content-primary hover:bg-surface-elevated transition-colors"
                          title="Sao chép mã đơn"
                          aria-label={`Sao chép ${order.orderCode}`}
                        >
                          {copiedCode === order.orderCode ? (
                            <CheckIcon className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>

                    <td className="py-2.5 px-3">
                      <div className="text-xs sm:text-sm font-medium text-content-primary">
                        {getRelativeTimeLabel(order.createdAt)}
                      </div>
                      <div className="text-xs text-content-muted tabular-nums">
                        {formatDateTime(order.createdAt)}
                      </div>
                    </td>

                    <td className="py-2.5 px-3 text-center">
                      <StatusBadge status={order.status} />
                    </td>

                    <td className="py-2.5 px-3 text-right font-semibold text-content-heading tabular-nums">
                      {formatMoney(order.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Cards */}
          <div className="md:hidden space-y-2.5 flex-1">
            {displayedOrders.map((order, idx) => (
              <div
                key={`${order.orderCode}-m-${idx}`}
                onClick={() => navigate("/dashboard/orders-history")}
                className="p-3 rounded-lg bg-canvas-subtle border border-border-subtle flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-semibold text-content-heading truncate">
                      {order.orderCode}
                    </span>
                    {order.terminalId && (
                      <PosTerminalBadge terminalId={order.terminalId} showIcon={false} />
                    )}
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="text-xs text-content-muted tabular-nums">
                    {getRelativeTimeLabel(order.createdAt)} &bull;{" "}
                    {formatDateTime(order.createdAt)}
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <div className="text-sm font-semibold text-content-heading tabular-nums">
                    {formatMoney(order.amount)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Footer matching TopProductsLeaderboard */}
      <div className="pt-3.5 mt-3.5 border-t border-border-subtle flex items-center justify-between text-xs">
        <span className="text-content-muted">
          Hiển thị tối đa 5 đơn gần nhất
        </span>
        <button
          type="button"
          onClick={() => navigate("/dashboard/orders-history")}
          className="inline-flex items-center gap-1 font-semibold text-brand-600 dark:text-accent-400 hover:underline"
        >
          <span>Xem tất cả đơn</span>
          <ChevronRightIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

RecentOrdersTable.propTypes = {
  recentOrders: PropTypes.arrayOf(PropTypes.object),
};

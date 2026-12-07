import React from "react";
import PropTypes from "prop-types";
import { BuildingStorefrontIcon } from "@heroicons/react/24/solid";
import { formatTerminalLabel } from "@/utils/posTerminal";

export default function PosTerminalBadge({
  terminalId,
  size = "sm",
  showIcon = true,
  fallback = "—",
}) {
  const label = formatTerminalLabel(terminalId);
  if (!label) {
    return <span className="text-xs text-content-muted">{fallback}</span>;
  }

  const isPos2 = label === "POS 2";
  const colorClasses = isPos2
    ? "bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-900/30 dark:text-accent-300 dark:border-brand-700/50"
    : "bg-canvas-subtle text-content-primary border-border dark:bg-surface-muted dark:text-content-primary dark:border-border";

  const sizeClasses =
    size === "md"
      ? "px-2.5 py-1 text-xs rounded-lg gap-1.5"
      : "px-2.5 py-0.5 text-xs rounded-full gap-1";

  return (
    <span
      className={`inline-flex items-center font-medium border whitespace-nowrap ${colorClasses} ${sizeClasses}`}
    >
      {showIcon && <BuildingStorefrontIcon className="w-3.5 h-3.5 shrink-0" />}
      <span>{label}</span>
    </span>
  );
}

PosTerminalBadge.propTypes = {
  terminalId: PropTypes.string,
  size: PropTypes.oneOf(["sm", "md"]),
  showIcon: PropTypes.bool,
  fallback: PropTypes.string,
};

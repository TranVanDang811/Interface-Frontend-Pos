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
    ? "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800/50"
    : "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/50";

  const sizeClasses =
    size === "md"
      ? "px-2.5 py-1 text-xs rounded-lg gap-1.5"
      : "px-2 py-0.5 text-[11px] rounded-full gap-1";

  return (
    <span
      className={`inline-flex items-center font-bold border whitespace-nowrap ${colorClasses} ${sizeClasses}`}
    >
      {showIcon && <BuildingStorefrontIcon className="w-3 h-3 shrink-0" />}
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

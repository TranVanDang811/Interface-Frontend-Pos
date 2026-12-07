import React from "react";
import PropTypes from "prop-types";
import {
  ArrowUpRightIcon,
  ArrowDownRightIcon,
  MinusIcon,
} from "@heroicons/react/24/solid";

/**
 * Clean Minimal KPI Stat Card (Flat + 1px Border, restrained color usage).
 */
export default function StatCard({
  icon: Icon,
  iconColor = "brand",
  title,
  value,
  subtitle,
  badge,
  badgeColor = "neutral",
  trend,
  trendType = "neutral",
  isHero = false,
  loading = false,
  onClick,
  className = "",
}) {
  // Restrained semantic icon map (defaults to neutral surface, only subtle tint for alerts/success)
  const colorMap = {
    brand: "bg-brand-50 text-brand-700 border-brand-200/70 dark:text-accent-300 dark:border-brand-800/40",
    primary: "bg-brand-50 text-brand-700 border-brand-200/70 dark:text-accent-300 dark:border-brand-800/40",
    emerald: "bg-status-success-bg text-status-success border-status-success-border",
    amber: "bg-status-warning-bg text-status-warning border-status-warning-border",
    rose: "bg-status-danger-bg text-status-danger border-status-danger-border",
    secondary: "bg-canvas-subtle text-content-secondary border-border",
    purple: "bg-canvas-subtle text-content-secondary border-border",
    blue: "bg-canvas-subtle text-content-secondary border-border",
    neutral: "bg-canvas-subtle text-content-secondary border-border",
  };

  const badgeMap = {
    emerald: "bg-status-success-bg text-status-success border-status-success-border",
    amber: "bg-status-warning-bg text-status-warning border-status-warning-border",
    rose: "bg-status-danger-bg text-status-danger border-status-danger-border",
    brand: "bg-brand-50 text-brand-700 border-brand-200/70 dark:text-accent-300",
    primary: "bg-brand-50 text-brand-700 border-brand-200/70 dark:text-accent-300",
    secondary: "bg-canvas-subtle text-content-secondary border-border",
    purple: "bg-canvas-subtle text-content-secondary border-border",
    blue: "bg-canvas-subtle text-content-secondary border-border",
    neutral: "bg-canvas-subtle text-content-secondary border-border",
  };

  const trendMap = {
    up: "text-status-success bg-status-success-bg border-status-success-border",
    down: "text-status-danger bg-status-danger-bg border-status-danger-border",
    neutral: "text-content-secondary bg-canvas-subtle border-border",
  };

  if (loading) {
    return (
      <div
        className={`h-full flex flex-col justify-between bg-surface border border-border rounded-xl p-5 animate-pulse ${className}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="h-3.5 w-24 bg-canvas-subtle rounded" />
          <div className="w-9 h-9 rounded-lg bg-canvas-subtle" />
        </div>
        <div className="my-3">
          <div className="h-7 w-28 bg-canvas-subtle rounded" />
        </div>
        <div className="h-3.5 w-32 bg-canvas-subtle rounded" />
      </div>
    );
  }

  const isClickable = typeof onClick === "function";

  return (
    <div
      onClick={onClick}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      className={`
        flex flex-col justify-between h-full select-none
        bg-surface border rounded-xl p-5 transition-colors
        ${isHero ? "border-brand-300/80 dark:border-brand-800/60" : "border-border"}
        ${
          isClickable
            ? "cursor-pointer hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
            : ""
        }
        ${className}
      `}
    >
      <div className="flex items-start justify-between gap-3 min-w-0">
        <span
          className="text-xs font-medium text-content-secondary truncate"
          title={typeof title === "string" ? title : undefined}
        >
          {title}
        </span>

        {Icon && (
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center border flex-shrink-0 ${
              colorMap[iconColor] || colorMap.neutral
            }`}
          >
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="my-2.5">
        <div
          className="text-2xl font-bold text-content-heading tracking-tight tabular-nums truncate leading-tight"
          title={typeof value === "string" ? value : undefined}
        >
          {value}
        </div>
      </div>

      <div className="flex items-center gap-2 min-w-0 flex-wrap mt-auto">
        {trend && (
          <span
            className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-xs font-semibold border flex-shrink-0 tabular-nums ${
              trendMap[trendType] || trendMap.neutral
            }`}
          >
            {trendType === "up" && <ArrowUpRightIcon className="w-3 h-3" />}
            {trendType === "down" && <ArrowDownRightIcon className="w-3 h-3" />}
            {trendType === "neutral" && <MinusIcon className="w-3 h-3" />}
            <span>{trend}</span>
          </span>
        )}

        {badge && !trend && (
          <span
            className={`px-2 py-0.5 rounded-md text-xs font-medium border flex-shrink-0 ${
              badgeMap[badgeColor] || badgeMap.neutral
            }`}
          >
            {badge}
          </span>
        )}

        {subtitle && (
          <span
            className="text-xs text-content-muted truncate"
            title={typeof subtitle === "string" ? subtitle : undefined}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}

StatCard.propTypes = {
  icon: PropTypes.elementType,
  iconColor: PropTypes.oneOf([
    "brand",
    "primary",
    "secondary",
    "emerald",
    "amber",
    "purple",
    "rose",
    "blue",
    "neutral",
  ]),
  title: PropTypes.node.isRequired,
  value: PropTypes.node.isRequired,
  subtitle: PropTypes.node,
  badge: PropTypes.node,
  badgeColor: PropTypes.oneOf([
    "emerald",
    "brand",
    "primary",
    "secondary",
    "amber",
    "purple",
    "rose",
    "blue",
    "neutral",
  ]),
  trend: PropTypes.string,
  trendType: PropTypes.oneOf(["up", "down", "neutral"]),
  isHero: PropTypes.bool,
  loading: PropTypes.bool,
  onClick: PropTypes.func,
  className: PropTypes.string,
};

import React from "react";
import PropTypes from "prop-types";
import {
  ArrowUpRightIcon,
  ArrowDownRightIcon,
  MinusIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/solid";

/**
 * Enterprise-grade Dashboard Statistic / KPI Card
 * Designed for Dang Cap Coffee POS & Retail Management System
 * Conforms to WCAG 2.2 AA Contrast & Clean Micro-interaction Standards
 */
export default function StatCard({
  icon: Icon,
  iconColor = "brand", // "brand" | "primary" | "secondary" | "emerald" | "amber" | "purple" | "rose" | "blue" | "neutral"
  title,
  value,
  subtitle,
  badge,
  badgeColor = "emerald", // "emerald" | "brand" | "primary" | "secondary" | "amber" | "purple" | "rose" | "blue" | "neutral"
  trend, // Optional string e.g. "+12.4%", "-3.2%"
  trendType = "neutral", // "up" | "down" | "neutral"
  isHero = false,
  loading = false,
  onClick,
  className = "",
}) {
  // Semantic Color Palette for Icon Containers (validated Tailwind tokens)
  const colorMap = {
    brand:
      "bg-brand-50 text-brand-700 dark:bg-accent-500/15 dark:text-accent-300 border-brand-200/80 dark:border-accent-500/30",
    primary:
      "bg-brand-50 text-brand-700 dark:bg-accent-500/15 dark:text-accent-300 border-brand-200/80 dark:border-accent-500/30",
    secondary:
      "bg-secondary-50 text-secondary-700 dark:bg-secondary-700/25 dark:text-secondary-300 border-secondary-200/80 dark:border-secondary-600/30",
    emerald:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-500/30",
    amber:
      "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 border-amber-200/80 dark:border-amber-500/30",
    purple:
      "bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300 border-purple-200/80 dark:border-purple-500/30",
    rose:
      "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400 border-rose-200/80 dark:border-rose-500/30",
    blue:
      "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300 border-sky-200/80 dark:border-sky-500/30",
    neutral:
      "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300 border-slate-200 dark:border-white/15",
  };

  // Semantic Color Palette for Status Badges
  const badgeMap = {
    emerald:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30",
    brand:
      "bg-brand-50 text-brand-700 dark:bg-accent-500/15 dark:text-accent-300 border-brand-200/80 dark:border-accent-500/30",
    primary:
      "bg-brand-50 text-brand-700 dark:bg-accent-500/15 dark:text-accent-300 border-brand-200/80 dark:border-accent-500/30",
    secondary:
      "bg-secondary-50 text-secondary-700 dark:bg-secondary-700/25 dark:text-secondary-300 border-secondary-200/80 dark:border-secondary-600/30",
    amber:
      "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 border-amber-200/80 dark:border-amber-500/30",
    purple:
      "bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300 border-purple-200/80 dark:border-purple-500/30",
    rose:
      "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300 border-rose-200/80 dark:border-rose-500/30",
    blue:
      "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300 border-sky-200/80 dark:border-sky-500/30",
    neutral:
      "bg-canvas-subtle text-content-secondary border-border",
  };

  // Trend Indicator Styling
  const trendMap = {
    up:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30",
    down:
      "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300 border-rose-200/80 dark:border-rose-500/30",
    neutral:
      "bg-canvas-subtle text-content-secondary border-border",
  };

  if (loading) {
    return (
      <div
        className={`h-full flex flex-col justify-between bg-surface border border-border/80 rounded-2xl p-5 shadow-pos-card animate-pulse ${className}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="h-3.5 w-24 bg-surface-elevated rounded" />
          <div className="w-10 h-10 rounded-xl bg-surface-elevated" />
        </div>
        <div className="my-3 space-y-1.5">
          <div className="h-7 w-32 bg-surface-elevated rounded" />
        </div>
        <div className="pt-3 border-t border-border/40 flex items-center justify-between">
          <div className="h-3 w-36 bg-surface-elevated/70 rounded" />
        </div>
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
        group relative flex flex-col justify-between h-full select-none overflow-hidden
        bg-surface border border-border/90 rounded-2xl p-4 sm:p-5
        shadow-pos-card transition-all duration-200 ease-out
        ${
          isClickable
            ? "cursor-pointer hover:border-brand-500/50 dark:hover:border-accent-500/50 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50"
            : "hover:border-border-strong hover:shadow-md hover:-translate-y-0.5"
        }
        ${
          isHero
            ? "ring-1 ring-brand-500/20 dark:ring-accent-500/20 before:absolute before:top-0 before:left-0 before:right-0 before:h-1 before:bg-gradient-to-r before:from-brand-600 before:via-accent-500 before:to-emerald-500"
            : ""
        }
        ${className}
      `}
    >
      {/* 1. TOP HEADER: TITLE & ICON CONTAINER */}
      <div className="flex items-start justify-between gap-3 min-w-0">
        <div className="flex-1 min-w-0 pt-0.5">
          <span
            className="block text-[11px] font-bold text-content-secondary uppercase tracking-wider truncate"
            title={typeof title === "string" ? title : undefined}
          >
            {title}
          </span>
        </div>

        {Icon && (
          <div
            className={`
              w-10 h-10 rounded-xl
              flex items-center justify-center border flex-shrink-0
              transition-transform duration-200 group-hover:scale-105
              ${colorMap[iconColor] || colorMap.brand}
            `}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {/* 2. BODY: PRIMARY STAT VALUE */}
      <div className="my-2.5 sm:my-3">
        <div
          className={`
            font-extrabold text-content-heading tracking-tight tabular-nums truncate leading-tight
            ${isHero ? "text-2xl sm:text-[28px]" : "text-xl sm:text-2xl"}
          `}
          title={typeof value === "string" ? value : undefined}
        >
          {value}
        </div>
      </div>

      {/* 3. FOOTER: SUBTITLE, BADGE, TREND & INTERACTIVE HINT */}
      <div className="pt-2.5 border-t border-border-subtle/80 flex items-center justify-between gap-2 mt-auto min-h-[34px]">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          {trend && (
            <span
              className={`
                inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold border flex-shrink-0 leading-tight tabular-nums
                ${trendMap[trendType] || trendMap.neutral}
              `}
            >
              {trendType === "up" && (
                <ArrowUpRightIcon className="w-3 h-3 stroke-[2.5]" />
              )}
              {trendType === "down" && (
                <ArrowDownRightIcon className="w-3 h-3 stroke-[2.5]" />
              )}
              {trendType === "neutral" && <MinusIcon className="w-3 h-3" />}
              <span>{trend}</span>
            </span>
          )}

          {badge && (
            <span
              className={`
                px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold border flex-shrink-0 leading-tight
                ${badgeMap[badgeColor] || badgeMap.emerald}
              `}
            >
              {badge}
            </span>
          )}

          {subtitle && (
            <span
              className="text-xs text-content-muted font-medium truncate leading-tight"
              title={typeof subtitle === "string" ? subtitle : undefined}
            >
              {subtitle}
            </span>
          )}

          {!badge && !trend && !subtitle && (
            <span className="text-[11px] text-content-muted/50 italic leading-tight">
              &mdash;
            </span>
          )}
        </div>

        {isClickable && (
          <ChevronRightIcon className="w-3.5 h-3.5 text-content-muted group-hover:text-brand-600 dark:group-hover:text-accent-400 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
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

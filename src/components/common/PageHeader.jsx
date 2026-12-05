import React from "react";
import { Typography, Breadcrumbs } from "@material-tailwind/react";
import { Link } from "react-router-dom";
import { HomeIcon, ChevronRightIcon } from "@heroicons/react/24/solid";

export default function PageHeader({
  icon: Icon,
  title,
  subtitle,
  breadcrumbs = [],
  action,
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-surface p-4 sm:p-6 rounded-2xl shadow-pos-card border border-border transition-colors">
      <div className="flex items-start sm:items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
        {Icon && (
          <div className="p-2.5 sm:p-3 bg-brand-50 dark:bg-brand-950/40 rounded-xl text-brand-600 dark:text-accent-400 border border-brand-200/60 dark:border-brand-900/40 shadow-2xs flex-shrink-0">
            <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          {breadcrumbs.length > 0 && (
            <Breadcrumbs
              separator={<ChevronRightIcon className="w-3 h-3 text-content-muted" />}
              className="bg-transparent p-0 mb-1 flex-wrap"
            >
              <Link to="/dashboard/home" className="text-content-muted hover:text-brand-600 dark:hover:text-accent-400 transition">
                <HomeIcon className="w-3.5 h-3.5" />
              </Link>
              {breadcrumbs.map((crumb, idx) => (
                <span
                  key={idx}
                  className={`text-xs ${
                    idx === breadcrumbs.length - 1
                      ? "text-content-primary font-semibold"
                      : "text-content-muted hover:text-brand-600 dark:hover:text-accent-400"
                  }`}
                >
                  {crumb.path ? (
                    <Link to={crumb.path}>{crumb.label}</Link>
                  ) : (
                    crumb.label
                  )}
                </span>
              ))}
            </Breadcrumbs>
          )}
          <Typography
            variant="h5"
            className="font-bold text-content-primary tracking-tight text-base sm:text-xl break-words"
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography
              variant="small"
              className="text-content-secondary font-normal mt-0.5 text-xs sm:text-sm leading-relaxed"
            >
              {subtitle}
            </Typography>
          )}
        </div>
      </div>

      {action && (
        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap w-full md:w-auto md:justify-end flex-shrink-0">
          {action}
        </div>
      )}
    </div>
  );
}

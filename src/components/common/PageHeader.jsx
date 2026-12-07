import React from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { ChevronRightIcon } from "@heroicons/react/24/solid";

export default function PageHeader({
  icon: Icon,
  title,
  subtitle,
  breadcrumbs = [],
  action,
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-1">
      <div className="flex items-start gap-3 min-w-0 flex-1">
        {Icon && (
          <div className="w-10 h-10 rounded-xl bg-surface border border-border text-brand-600 dark:text-accent-400 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Icon className="w-5 h-5" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          {breadcrumbs.length > 0 && (
            <nav
              className="flex items-center gap-1.5 flex-wrap mb-1 text-xs text-content-muted"
              aria-label="Breadcrumb"
            >
              <Link
                to="/dashboard/home"
                className="hover:text-content-primary transition-colors"
              >
                Trang chủ
              </Link>
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={idx}>
                  <ChevronRightIcon className="w-3 h-3 text-content-muted flex-shrink-0" />
                  {crumb.path ? (
                    <Link
                      to={crumb.path}
                      className="hover:text-content-primary transition-colors"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-content-secondary font-medium">
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          )}

          <h1 className="text-xl sm:text-2xl font-bold text-content-heading tracking-tight break-words">
            {title}
          </h1>

          {subtitle && (
            <p className="text-xs sm:text-sm text-content-secondary mt-1 leading-relaxed max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {action && (
        <div className="flex items-center gap-2.5 flex-wrap w-full md:w-auto md:justify-end flex-shrink-0">
          {action}
        </div>
      )}
    </div>
  );
}

PageHeader.propTypes = {
  icon: PropTypes.elementType,
  title: PropTypes.node.isRequired,
  subtitle: PropTypes.node,
  breadcrumbs: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.node.isRequired,
      path: PropTypes.string,
    })
  ),
  action: PropTypes.node,
};

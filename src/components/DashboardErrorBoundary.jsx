import React from "react";
import PropTypes from "prop-types";
import { ExclamationTriangleIcon, ArrowPathIcon, HomeIcon } from "@heroicons/react/24/solid";

export class DashboardErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("DashboardErrorBoundary caught an error:", error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-surface border border-border rounded-2xl p-8 text-center space-y-4 max-w-lg mx-auto mt-12 shadow-pos-modal">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto shadow-2xs">
            <ExclamationTriangleIcon className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-base font-bold text-content-heading">
              Gặp sự cố khi hiển thị nội dung Tổng quan
            </h2>
            <p className="text-xs text-content-muted mt-1.5 leading-relaxed">
              {this.state.error?.message ||
                "Đã có lỗi giao diện xảy ra trong khu vực này. Bạn có thể bấm thử lại hoặc làm mới trang."}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-xs font-semibold shadow-xs transition-all"
            >
              <ArrowPathIcon className="w-4 h-4" />
              <span>Tải lại trang</span>
            </button>
            <a
              href="/pos"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-surface-elevated hover:bg-surface text-content-primary text-xs font-semibold shadow-2xs transition-all"
            >
              <HomeIcon className="w-4 h-4 text-brand-600 dark:text-accent-400" />
              <span>Về màn hình POS</span>
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

DashboardErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
};

export default DashboardErrorBoundary;

import React from "react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full py-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-content-muted select-none">
      <div className="flex items-center gap-1.5 flex-wrap justify-center sm:justify-start">
        <span className="font-semibold text-content-secondary">ĐẲNG CẤP COFFEE POS</span>
        <span>•</span>
        <span>© {currentYear} Hệ thống quản lý bán hàng</span>
      </div>
      <div className="flex items-center gap-2 text-xs text-content-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>Trực tuyến</span>
        </span>
        <span>•</span>
        <span>v2.1.0</span>
      </div>
    </footer>
  );
}

export default Footer;

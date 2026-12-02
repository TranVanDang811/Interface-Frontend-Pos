import React from "react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full py-4 border-t border-border/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-content-muted select-none transition-colors">
      <div className="flex items-center gap-1.5 flex-wrap justify-center sm:justify-start">
        <span className="font-bold text-content-secondary">ĐẲNG CẤP COFFEE POS</span>
        <span>•</span>
        <span>© {currentYear} Bản quyền thuộc hệ thống bán lẻ Đẳng Cấp Coffee</span>
      </div>
      <div className="flex items-center gap-3 text-[11px] font-medium text-content-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Hệ thống hoạt động</span>
        </span>
        <span>•</span>
        <span>Phiên bản v2.1.0</span>
      </div>
    </footer>
  );
}

export default Footer;

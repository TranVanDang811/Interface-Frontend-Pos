import React from "react";
import PropTypes from "prop-types";

/**
 * Renders thermal receipt paper simulation (standard 80mm width)
 */
export default function ThermalReceipt({ html, className = "" }) {
  if (!html) {
    return (
      <div className="w-full max-w-[300px] mx-auto p-6 bg-white text-gray-500 font-mono text-xs text-center border border-dashed border-gray-300 rounded-lg shadow-sm">
        Đang tải nội dung hóa đơn...
      </div>
    );
  }

  return (
    <div className={`relative mx-auto w-full max-w-[310px] overflow-x-auto bg-white text-black p-3.5 sm:p-4 pt-5 pb-6 shadow-md rounded-sm font-mono text-[11px] leading-relaxed border border-gray-200 select-text ${className}`}>
      {/* Paper tear jagged top effect */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-repeat-x bg-[length:10px_6px] opacity-20 pointer-events-none" />

      {/* Actual receipt body */}
      <div
        className="receipt-content [&_table]:w-full [&_hr]:border-dashed [&_hr]:border-gray-400 [&_hr]:my-2 [&_h1]:text-sm [&_h1]:font-bold [&_h2]:text-xs [&_h2]:font-bold"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {/* Paper tear jagged bottom effect */}
      <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-repeat-x bg-[length:10px_6px] opacity-20 pointer-events-none" />
    </div>
  );
}

ThermalReceipt.propTypes = {
  html: PropTypes.string,
  className: PropTypes.string,
};

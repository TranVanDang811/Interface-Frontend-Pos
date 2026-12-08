/**
 * Standardized Cross-Browser Thermal Receipt Printing Utility (80mm / 58mm K80 POS)
 * Generates an isolated print window with optimized print CSS to avoid grey backgrounds,
 * page margins, cutoffs, or font distortions.
 */

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function printThermalInvoice(htmlContent, title = "Hóa Đơn Bán Hàng") {
  if (!htmlContent) return false;

  const safeTitle = escapeHtml(title);
  const printWindow = window.open("", "_blank", "width=420,height=680");
  if (!printWindow) {
    return false;
  }

  const printDocument = `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="utf-8" />
      <title>${safeTitle}</title>
      <style>
        @page {
          size: 80mm auto;
          margin: 0;
        }
        @media print {
          html, body {
            margin: 0;
            padding: 3mm 4mm;
            width: 80mm;
            background: #ffffff !important;
            color: #000000 !important;
            font-family: 'Courier New', Courier, monospace, -apple-system, sans-serif;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
        }
        body {
          margin: 0;
          padding: 8px;
          background: #ffffff;
          color: #000000;
          font-family: 'Courier New', Courier, monospace, sans-serif;
          font-size: 11px;
          line-height: 1.35;
        }
        table {
          width: 100%;
          border-collapse: collapse;
        }
        hr {
          border: none;
          border-top: 1px dashed #000000;
          margin: 6px 0;
        }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .font-bold { font-weight: bold; }
        .uppercase { text-transform: uppercase; }
      </style>
    </head>
    <body>
      <div id="receipt-root">
        ${htmlContent}
      </div>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(printDocument);
  printWindow.document.close();
  printWindow.onload = () => {
    printWindow.focus();
    printWindow.print();
    setTimeout(() => {
      try {
        printWindow.close();
      } catch {
        // Ignore if user already closed the print window
      }
    }, 500);
  };
  return true;
}

export default printThermalInvoice;

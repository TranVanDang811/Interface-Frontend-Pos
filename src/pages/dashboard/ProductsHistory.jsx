import React, { useEffect, useState, useMemo } from "react";
import {
  Card,
  CardBody,
  Typography,
  Button,
} from "@material-tailwind/react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProductReport } from "@/features/report/reportThunks";
import { fetchCategories } from "@/features/category/categoryThunks";
import { showAlert } from "@/features/alert/alertSlice";
import {
  PageHeader,
  StatCard,
  TableSkeleton,
  EmptyState,
} from "@/components/common";
import {
  MagnifyingGlassIcon,
  XMarkIcon,
  FunnelIcon,
  ArrowPathIcon,
  CurrencyDollarIcon,
  ShoppingBagIcon,
  TagIcon,
  TrophyIcon,
  CalendarDaysIcon,
  ArrowDownTrayIcon,
  DocumentDuplicateIcon,
  CheckIcon,
} from "@heroicons/react/24/solid";

export function ProductsHistory() {
  const dispatch = useDispatch();

  const { products, loading } = useSelector((state) => state.report);
  const { list: categories } = useSelector((state) => state.category);

  // Filter States
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [keyword, setKeyword] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [datePreset, setDatePreset] = useState("all");
  const [sortBy, setSortBy] = useState("quantity_desc");
  const [copiedCode, setCopiedCode] = useState(null);

  // Load categories on mount
  useEffect(() => {
    dispatch(fetchCategories({ page: 1, size: 100 }));
  }, [dispatch]);

  // Format Date to YYYY-MM-DD
  const formatDateStr = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Convert Date to ISO string with full time
  const toIsoStart = (dateStr) => {
    if (!dateStr) return null;
    return `${dateStr}T00:00:00`;
  };

  const toIsoEnd = (dateStr) => {
    if (!dateStr) return null;
    return `${dateStr}T23:59:59`;
  };

  // Trigger search with params
  const executeFetch = (from, to, kw, cat) => {
    dispatch(
      fetchProductReport({
        fromDate: from ? toIsoStart(from) : null,
        toDate: to ? toIsoEnd(to) : null,
        keyword: kw?.trim() || null,
        categoryName: cat || null,
      })
    );
  };

  // Default to ALL on mount
  useEffect(() => {
    const now = new Date();
    const endStr = formatDateStr(now);
    const startStr = "2020-01-01";
    setFromDate(startStr);
    setToDate(endStr);
    setDatePreset("all");

    executeFetch(startStr, endStr, "", "");
  }, [dispatch]);

  // Quick Date Preset handler
  const handleDatePreset = (preset) => {
    setDatePreset(preset);
    const now = new Date();
    let startStr = "";
    let endStr = formatDateStr(now);

    if (preset === "today") {
      startStr = endStr;
    } else if (preset === "yesterday") {
      const yesterday = new Date();
      yesterday.setDate(now.getDate() - 1);
      startStr = formatDateStr(yesterday);
      endStr = startStr;
    } else if (preset === "week") {
      const pastWeek = new Date();
      pastWeek.setDate(now.getDate() - 7);
      startStr = formatDateStr(pastWeek);
    } else if (preset === "month") {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      startStr = formatDateStr(startOfMonth);
    } else if (preset === "all") {
      startStr = "2020-01-01";
      endStr = formatDateStr(now);
    }

    setFromDate(startStr);
    setToDate(endStr);
    executeFetch(startStr, endStr, keyword, categoryName);
  };

  // Handle Search submit
  const handleSearch = (e) => {
    if (e) e.preventDefault();
    executeFetch(fromDate, toDate, keyword, categoryName);
  };

  // Reset Filters
  const handleResetFilters = () => {
    const now = new Date();
    const endStr = formatDateStr(now);
    const startStr = "2020-01-01";
    setFromDate(startStr);
    setToDate(endStr);
    setKeyword("");
    setCategoryName("");
    setDatePreset("all");
    setSortBy("quantity_desc");

    executeFetch(startStr, endStr, "", "");
  };

  // Currency Formatter
  const formatMoney = (val) => {
    return `${Number(val || 0).toLocaleString("vi-VN")} đ`;
  };

  // Copy code helper
  const handleCopyCode = (code, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Sorted and Processed Products List
  const processedProducts = useMemo(() => {
    if (!products || !Array.isArray(products)) return [];
    const list = [...products];

    switch (sortBy) {
      case "revenue_desc":
        return list.sort((a, b) => (b.totalRevenue || 0) - (a.totalRevenue || 0));
      case "revenue_asc":
        return list.sort((a, b) => (a.totalRevenue || 0) - (b.totalRevenue || 0));
      case "quantity_asc":
        return list.sort((a, b) => (a.totalQuantity || 0) - (b.totalQuantity || 0));
      case "name_asc":
        return list.sort((a, b) => (a.productName || "").localeCompare(b.productName || ""));
      case "quantity_desc":
      default:
        return list.sort((a, b) => (b.totalQuantity || 0) - (a.totalQuantity || 0));
    }
  }, [products, sortBy]);

  // Summary Metrics
  const totalProducts = processedProducts.length;
  const totalSold = processedProducts.reduce(
    (sum, p) => sum + (p.totalQuantity || 0),
    0
  );
  const totalRevenue = processedProducts.reduce(
    (sum, p) => sum + (p.totalRevenue || 0),
    0
  );
  const topProduct = processedProducts.length > 0 ? processedProducts[0] : null;

  // Export CSV Handler
  const handleExportCSV = () => {
    if (processedProducts.length === 0) {
      dispatch(showAlert({ message: "Không có dữ liệu để xuất file!", type: "amber" }));
      return;
    }

    const headers = [
      "Hạng",
      "Mã Sản Phẩm",
      "Tên Sản Phẩm",
      "Danh Mục",
      "Số Lượng Bán",
      "Đơn Giá TB (VNĐ)",
      "Doanh Thu (VNĐ)",
      "Tỷ Trọng (%)",
    ];

    const rows = processedProducts.map((p, idx) => {
      const avgPrice = p.totalQuantity > 0 ? Math.round(p.totalRevenue / p.totalQuantity) : 0;
      const share = totalRevenue > 0 ? ((p.totalRevenue / totalRevenue) * 100).toFixed(1) : 0;
      return [
        idx + 1,
        `"${p.productCode || ""}"`,
        `"${(p.productName || "").replace(/"/g, '""')}"`,
        `"${(p.categoryName || "").replace(/"/g, '""')}"`,
        p.totalQuantity || 0,
        avgPrice,
        p.totalRevenue || 0,
        `${share}%`,
      ];
    });

    const csvContent =
      "\uFEFF" +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Bao_Cao_Doanh_So_San_Pham_${fromDate}_den_${toDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mt-4 mb-8 flex flex-col gap-6">
      {/* ===== HEADER & TITLE ===== */}
      <PageHeader
        icon={TrophyIcon}
        title="Báo Cáo Doanh Số Sản Phẩm"
        subtitle="Phân tích số lượng tiêu thụ, doanh thu và xếp hạng sản phẩm bán chạy theo danh mục và thời gian"
        breadcrumbs={[
          { label: "Báo cáo", path: "/dashboard/home" },
          { label: "Doanh số sản phẩm" },
        ]}
        action={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outlined"
              onClick={() => executeFetch(fromDate, toDate, keyword, categoryName)}
              className="flex items-center gap-2 normal-case py-2.5 px-3.5 font-semibold text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition text-xs"
            >
              <ArrowPathIcon className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Làm mới
            </Button>

            <Button
              size="sm"
              onClick={handleExportCSV}
              disabled={processedProducts.length === 0}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white normal-case text-xs font-semibold py-2.5 px-4 rounded-xl shadow-sm transition disabled:opacity-50"
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
              Xuất Excel / CSV
            </Button>
          </div>
        }
      />

      {/* ===== 4 THẺ KPI PHÂN TÍCH DOANH SỐ ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Tổng Doanh Thu Sản Phẩm"
          value={formatMoney(totalRevenue)}
          subtitle="Doanh thu từ các đơn hàng thành công"
          icon={CurrencyDollarIcon}
          iconColor="emerald"
        />

        <StatCard
          title="Tổng Lượng Tiêu Thụ"
          value={`${totalSold.toLocaleString("vi-VN")} món`}
          subtitle="Tổng số lượng sản phẩm bán ra"
          icon={ShoppingBagIcon}
          iconColor="brand"
        />

        <StatCard
          title="Số Mặt Hàng Đã Bán"
          value={`${totalProducts} mặt hàng`}
          subtitle="Phát sinh doanh số trong kỳ"
          icon={TagIcon}
          iconColor="purple"
        />

        <StatCard
          title="#1 Quán Quân Bán Chạy"
          value={topProduct?.productName || "Chưa có"}
          subtitle={
            topProduct
              ? `${topProduct.totalQuantity} đã bán • ${formatMoney(topProduct.totalRevenue)}`
              : "Chưa phát sinh doanh số"
          }
          icon={TrophyIcon}
          iconColor="amber"
        />
      </div>

      {/* ===== BỘ LỌC & TÌM KIẾM NÂNG CAO ===== */}
      <Card className="border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-4 sm:p-5 rounded-2xl">
        <form onSubmit={handleSearch} className="flex flex-col gap-4">
          {/* Quick date presets & row counter */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <CalendarDaysIcon className="w-4 h-4 text-content-muted" />
              <span className="text-xs font-semibold text-content-secondary">
                Mốc thời gian:
              </span>
              <div className="inline-flex flex-wrap rounded-xl border border-border p-0.5 bg-surface-elevated gap-0.5">
                {[
                  { id: "all", label: "Toàn thời gian" },
                  { id: "today", label: "Hôm nay" },
                  { id: "yesterday", label: "Hôm qua" },
                  { id: "week", label: "7 ngày qua" },
                  { id: "month", label: "Tháng này" },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleDatePreset(preset.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                      datePreset === preset.id
                        ? "bg-surface text-brand-600 dark:text-accent-400 shadow-xs font-bold"
                        : "text-content-secondary hover:text-content-primary"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-content-secondary">
              Có <span className="font-bold text-content-primary">{processedProducts.length}</span> sản phẩm trong kết quả
            </div>
          </div>

          {/* Form inputs */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Search Input (4 cols) */}
            <div className="md:col-span-4 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-content-muted">
                <MagnifyingGlassIcon className="w-4 h-4" />
              </div>
              <input
                type="text"
                placeholder="Tìm Tên sản phẩm, Mã sản phẩm..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 text-xs bg-surface-elevated border border-border rounded-xl text-content-primary placeholder:text-content-muted focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              />
              {keyword && (
                <button
                  type="button"
                  onClick={() => setKeyword("")}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-content-muted hover:text-content-primary"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Danh mục (2 cols) */}
            <div className="md:col-span-2">
              <select
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                className="w-full px-3 py-2.5 text-xs bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              >
                <option value="">-- Tất cả danh mục --</option>
                {categories?.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Sắp xếp (2 cols) */}
            <div className="md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2.5 text-xs bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              >
                <option value="quantity_desc">Bán chạy nhất (SL ↓)</option>
                <option value="revenue_desc">Doanh thu cao nhất (VNĐ ↓)</option>
                <option value="quantity_asc">Bán ít nhất (SL ↑)</option>
                <option value="revenue_asc">Doanh thu thấp nhất (VNĐ ↑)</option>
                <option value="name_asc">Tên sản phẩm (A-Z)</option>
              </select>
            </div>

            {/* Từ ngày (2 cols) */}
            <div className="md:col-span-2">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setDatePreset("custom");
                }}
                className="w-full px-2.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                title="Từ ngày"
              />
            </div>

            {/* Đến ngày (2 cols) */}
            <div className="md:col-span-2">
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setDatePreset("custom");
                }}
                className="w-full px-2.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                title="Đến ngày"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              size="sm"
              variant="text"
              color="gray"
              className="normal-case text-xs font-semibold text-content-secondary hover:text-content-primary rounded-xl"
              onClick={handleResetFilters}
            >
              Đặt lại bộ lọc
            </Button>
            <Button
              type="submit"
              size="sm"
              className="flex items-center gap-1.5 normal-case text-xs font-semibold shadow-xs px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl transition"
            >
              <FunnelIcon className="w-3.5 h-3.5" />
              Lọc dữ liệu
            </Button>
          </div>
        </form>
      </Card>

      {/* ===== BẢNG BÁO CÁO DOANH SỐ SẢN PHẨM ===== */}
      <Card className="border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-2xl overflow-hidden">
        <CardBody className="p-0">
          {loading ? (
            <TableSkeleton rows={8} cols={8} />
          ) : processedProducts.length === 0 ? (
            <div className="p-12">
              <EmptyState
                icon={ShoppingBagIcon}
                title="Không tìm thấy dữ liệu bán hàng"
                description="Không có sản phẩm nào phát sinh doanh số trong khoảng thời gian hoặc danh mục đã chọn."
                action={
                  <Button
                    size="sm"
                    variant="outlined"
                    className="border-slate-200 dark:border-slate-700 normal-case text-xs font-semibold rounded-xl"
                    onClick={handleResetFilters}
                  >
                    Xóa bộ lọc
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] table-auto text-left">
                <thead>
                  <tr className="bg-canvas-subtle/80 border-b border-border text-content-secondary text-[11px] font-bold uppercase tracking-wider">
                    {[
                      "Xếp Hạng",
                      "Mã Sản Phẩm",
                      "Tên Sản Phẩm",
                      "Danh Mục",
                      "Đơn Giá TB",
                      "Số Lượng Bán",
                      "Doanh Thu Thu Được",
                      "Tỷ Trọng Doanh Thu",
                    ].map((el) => (
                      <th
                        key={el}
                        className="py-3.5 px-5"
                      >
                        {el}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {processedProducts.map((p, index) => {
                    const avgPrice =
                      p.totalQuantity > 0
                        ? Math.round(p.totalRevenue / p.totalQuantity)
                        : 0;
                    const sharePercent =
                      totalRevenue > 0
                        ? ((p.totalRevenue / totalRevenue) * 100).toFixed(1)
                        : 0;

                    return (
                      <tr
                        key={p.productCode || index}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        {/* Hạng Rank */}
                        <td className="py-3.5 px-5">
                          {index === 0 ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/40">
                              🥇 Top 1
                            </span>
                          ) : index === 1 ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                              🥈 Top 2
                            </span>
                          ) : index === 2 ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800/40">
                              🥉 Top 3
                            </span>
                          ) : (
                            <span className="font-mono text-xs font-semibold text-content-muted pl-2">
                              #{index + 1}
                            </span>
                          )}
                        </td>

                        {/* Mã SP */}
                        <td className="py-3.5 px-5">
                          <button
                            type="button"
                            onClick={(e) => handleCopyCode(p.productCode, e)}
                            className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/40 px-2 py-0.5 rounded-lg border border-brand-200 dark:border-brand-800/40 hover:bg-brand-100 transition flex items-center gap-1"
                            title="Sao chép mã sản phẩm"
                          >
                            {p.productCode}
                            {copiedCode === p.productCode ? (
                              <CheckIcon className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <DocumentDuplicateIcon className="w-3 h-3 opacity-60" />
                            )}
                          </button>
                        </td>

                        {/* Tên SP */}
                        <td className="py-3.5 px-5">
                          <Typography className="text-xs font-bold text-slate-900 dark:text-white">
                            {p.productName}
                          </Typography>
                        </td>

                        {/* Danh Mục */}
                        <td className="py-3.5 px-5">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                            {p.categoryName || "Khác"}
                          </span>
                        </td>

                        {/* Đơn Giá TB */}
                        <td className="py-3.5 px-5 font-mono text-xs text-content-secondary">
                          {formatMoney(avgPrice)}
                        </td>

                        {/* Số Lượng Bán */}
                        <td className="py-3.5 px-5">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/40">
                            {p.totalQuantity} món
                          </span>
                        </td>

                        {/* Doanh Thu */}
                        <td className="py-3.5 px-5">
                          <Typography className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                            {formatMoney(p.totalRevenue)}
                          </Typography>
                        </td>

                        {/* Tỷ Trọng Doanh Thu */}
                        <td className="py-3.5 px-5">
                          <div className="w-36">
                            <div className="flex items-center justify-between text-[11px] mb-1">
                              <span className="font-bold text-slate-700 dark:text-slate-300">
                                {sharePercent}%
                              </span>
                            </div>
                            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                              <div
                                className="bg-emerald-500 h-1.5 rounded-full"
                                style={{ width: `${Math.min(sharePercent, 100)}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

                {/* Footer Tổng kết */}
                <tfoot>
                  <tr className="bg-slate-100/80 dark:bg-slate-800/80 font-bold text-xs text-slate-800 dark:text-slate-200 border-t border-slate-200 dark:border-slate-700">
                    <td colSpan="5" className="py-3.5 px-5 text-right uppercase tracking-wider">
                      Tổng Cộng Toàn Bộ:
                    </td>
                    <td className="py-3.5 px-5 text-brand-600 dark:text-brand-400 font-extrabold font-mono">
                      {totalSold.toLocaleString("vi-VN")} món
                    </td>
                    <td className="py-3.5 px-5 text-emerald-600 dark:text-emerald-400 font-extrabold text-sm font-mono">
                      {formatMoney(totalRevenue)}
                    </td>
                    <td className="py-3.5 px-5 text-slate-500 font-bold">
                      100%
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

export default ProductsHistory;
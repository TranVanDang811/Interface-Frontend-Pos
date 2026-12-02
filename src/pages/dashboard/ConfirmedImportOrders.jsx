import {
  Card,
  CardBody,
  Typography,
  Button,
} from "@material-tailwind/react";

import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState, useMemo, Fragment } from "react";
import {
  fetchImportOrders,
  fetchImportOrderDetails,
} from "@/features/importOrder/importOrderThunks";
import importOrderAPI from "@/features/importOrder/importOrderAPI";
import { useNavigate } from "react-router-dom";
import { formatDate } from "@/utils/dateUtils";
import { getLocalDateStr } from "@/utils/format";
import { fetchSuppliers } from "@/features/supplier/supplierThunks";
import { showAlert } from "@/features/alert/alertSlice";
import {
  PageHeader,
  StatusBadge,
  TableSkeleton,
  EmptyState,
  StatCard,
} from "@/components/common";
import Pagination from "@/utils/Pagination";
import {
  ArrowDownTrayIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  DocumentCheckIcon,
  TruckIcon,
  BanknotesIcon,
  CubeIcon,
  XCircleIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  EyeIcon,
} from "@heroicons/react/24/solid";

export function ConfirmedImportOrders() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [detailLoading, setDetailLoading] = useState({});
  const { list, loading, page, totalPages, totalElements, details } = useSelector(
    (state) => state.importOrder
  );
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const suppliers = useSelector((state) => state.supplier.list);
  const [status, setStatus] = useState("");
  const [exporting, setExporting] = useState(false);
  const pageSize = 10;

  // Load danh sách đơn đã xác nhận (scope: CONFIRMED)
  useEffect(() => {
    dispatch(
      fetchImportOrders({
        page: 1,
        size: pageSize,
        scope: "CONFIRMED",
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
        supplierName: supplierName || undefined,
        status: status || undefined,
      })
    );
  }, [dispatch, fromDate, toDate, supplierName, status]);

  // Load danh mục nhà cung cấp
  useEffect(() => {
    dispatch(fetchSuppliers());
  }, [dispatch]);

  // Quick stats calculation for confirmed orders
  const confirmedStats = useMemo(() => {
    if (!list || list.length === 0) {
      return { total: totalElements || 0, totalAmount: 0, totalItems: 0, cancelled: 0 };
    }
    const importedOrders = list.filter((o) => (o.status || "").toUpperCase() === "IMPORTED");
    const cancelledOrders = list.filter((o) => (o.status || "").toUpperCase() === "CANCELLED");
    const totalAmount = importedOrders.reduce((sum, o) => sum + (Number(o.totalPrice) || 0), 0);
    const totalItems = importedOrders.reduce((sum, o) => sum + (Number(o.totalReceivedQuantity) || Number(o.totalQuantity) || 0), 0);

    return {
      total: totalElements || list.length,
      importedCount: importedOrders.length,
      totalAmount,
      totalItems,
      cancelled: cancelledOrders.length,
    };
  }, [list, totalElements]);

  const handlePageChange = (newPage) => {
    dispatch(
      fetchImportOrders({
        page: newPage,
        size: pageSize,
        scope: "CONFIRMED",
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
        supplierName: supplierName || undefined,
        status: status || undefined,
      })
    );
  };

  const handleResetFilters = () => {
    setFromDate("");
    setToDate("");
    setSupplierName("");
    setStatus("");
    dispatch(fetchImportOrders({ page: 1, size: pageSize, scope: "CONFIRMED" }));
  };

  const handleExpand = async (id) => {
    if (expandedOrderId === id) {
      setExpandedOrderId(null);
      return;
    }

    setExpandedOrderId(id);

    if (!details[id] && !detailLoading[id]) {
      setDetailLoading((prev) => ({ ...prev, [id]: true }));
      await dispatch(fetchImportOrderDetails({ orderId: id }));
      setDetailLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleExportExcel = async () => {
    try {
      setExporting(true);
      const res = await importOrderAPI.exportExcel("CONFIRMED");
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `confirmed-orders-${getLocalDateStr()}.xlsx`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      dispatch(
        showAlert({
          message: "Xuất file Excel đơn xác nhận thành công!",
          type: "green",
        })
      );
    } catch (e) {
      dispatch(
        showAlert({
          message: "Xuất file Excel thất bại: " + (e.message || "Lỗi máy chủ"),
          type: "red",
        })
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="mt-4 mb-8 flex flex-col gap-6 select-none">
      {/* NAVIGATION TABS: TÁCH RIÊNG ĐƠN NHẬP VÀ ĐƠN XÁC NHẬN */}
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <button
          onClick={() => navigate("/dashboard/import-orders")}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-content-secondary hover:text-content-primary hover:bg-canvas-subtle transition"
        >
          <TruckIcon className="w-4 h-4 text-brand-500" />
          <span>Đơn Nhập Hàng (Chờ nhận & Kiểm đếm)</span>
        </button>

        <button
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 transition shadow-xs"
        >
          <DocumentCheckIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Xác Nhận Đơn Hàng (Đã nhập kho)</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-emerald-500 text-white font-black">
            {confirmedStats.total}
          </span>
        </button>
      </div>

      {/* PAGE HEADER */}
      <PageHeader
        icon={DocumentCheckIcon}
        title="Xác Nhận Đơn Hàng & Lịch Sử Nhập Kho"
        subtitle="Quản lý và tra cứu các đơn hàng đã xác nhận nhập kho thành công, đối soát số lượng và giá vốn bình quân"
        breadcrumbs={[
          { label: "Hàng Hóa & Kho", path: "/dashboard/products" },
          { label: "Xác nhận đơn hàng" },
        ]}
        action={
          <div className="flex items-center gap-2.5">
            <Button
              size="sm"
              variant="outlined"
              color="blue-gray"
              className="flex items-center gap-1.5 normal-case text-xs font-bold rounded-xl border-border bg-surface text-content-primary px-3.5 py-2 shadow-xs hover:bg-canvas-subtle"
              onClick={handleExportExcel}
              disabled={exporting}
            >
              <ArrowDownTrayIcon className="w-3.5 h-3.5" />
              <span>{exporting ? "Đang xuất..." : "Xuất Excel Báo Cáo"}</span>
            </Button>
          </div>
        }
      />

      {/* QUICK KPI METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Đã Nhập Kho Thành Công"
          value={`${confirmedStats.importedCount.toLocaleString()} đơn`}
          subtitle="Hàng đã ghi nhận vào kho"
          icon={CheckCircleIcon}
          iconColor="emerald"
          badge="Hoàn tất"
          badgeColor="emerald"
        />

        <StatCard
          title="Tổng Tiền Nhập Kho"
          value={`${confirmedStats.totalAmount.toLocaleString()} đ`}
          subtitle="Giá trị hàng thực tế nhập"
          icon={BanknotesIcon}
          iconColor="brand"
          badge="Chi phí vốn"
          badgeColor="brand"
        />

        <StatCard
          title="Tổng Hàng Hóa Vào Kho"
          value={`${confirmedStats.totalItems.toLocaleString()} món`}
          subtitle="Đã cộng vào tồn kho POS"
          icon={CubeIcon}
          iconColor="blue"
          badge="Sản phẩm"
          badgeColor="blue"
        />

        <StatCard
          title="Đơn Đã Hủy"
          value={`${confirmedStats.cancelled.toLocaleString()} đơn`}
          subtitle="Đơn hủy không nhập kho"
          icon={XCircleIcon}
          iconColor="rose"
          badge="Đã hủy"
          badgeColor="rose"
        />
      </div>

      {/* FILTER & DATA CARD */}
      <Card className="border border-border bg-surface shadow-pos-card rounded-2xl overflow-hidden">
        {/* BỘ LỌC TÌM KIẾM */}
        <div className="p-4 sm:p-5 border-b border-border bg-canvas-subtle/70 flex flex-wrap items-end gap-3">
          <div className="flex flex-col min-w-[140px]">
            <label className="text-xs font-bold text-content-secondary mb-1">
              Từ ngày
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-10 px-3 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
            />
          </div>

          <div className="flex flex-col min-w-[140px]">
            <label className="text-xs font-bold text-content-secondary mb-1">
              Đến ngày
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="h-10 px-3 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
            />
          </div>

          <div className="flex flex-col min-w-[170px] flex-1">
            <label className="text-xs font-bold text-content-secondary mb-1">
              Nhà cung cấp
            </label>
            <select
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              className="h-10 px-3 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
            >
              <option value="">Tất cả nhà cung cấp</option>
              {suppliers?.map((s) => (
                <option key={s.id || s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col min-w-[160px]">
            <label className="text-xs font-bold text-content-secondary mb-1">
              Trạng thái
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="h-10 px-3 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-surface text-content-primary"
            >
              <option value="">Tất cả đơn đã chốt</option>
              <option value="IMPORTED">Đã nhập kho (IMPORTED)</option>
              <option value="CANCELLED">Đã hủy (CANCELLED)</option>
            </select>
          </div>

          <Button
            size="sm"
            className="h-10 px-4 flex items-center gap-1.5 font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-sm"
            onClick={() =>
              dispatch(
                fetchImportOrders({
                  page: 1,
                  size: pageSize,
                  scope: "CONFIRMED",
                  fromDate: fromDate || undefined,
                  toDate: toDate || undefined,
                  supplierName: supplierName || undefined,
                  status: status || undefined,
                })
              )
            }
          >
            <span>Áp dụng lọc</span>
          </Button>

          <Button
            size="sm"
            variant="outlined"
            className="h-10 px-3.5 flex items-center gap-1 text-xs font-semibold border-border rounded-xl text-content-secondary hover:text-content-primary"
            onClick={handleResetFilters}
          >
            <ArrowPathIcon className="h-3.5 w-3.5" />
            <span>Làm mới</span>
          </Button>
        </div>

        {/* BẢNG DANH SÁCH ĐƠN XÁC NHẬN */}
        <CardBody className="overflow-x-auto px-0 pt-0 pb-2">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] table-auto text-left">
              <thead>
                <tr className="bg-canvas-subtle/80 border-b border-border">
                  {[
                    "Mã đơn",
                    "Nhà cung cấp",
                    "SL Đặt / Đã vào kho",
                    "Tổng tiền nhập (VNĐ)",
                    "Ngày xác nhận",
                    "Trạng thái",
                    "Ghi chú xác nhận",
                    "Thao tác",
                  ].map((el) => (
                    <th
                      key={el}
                      className="py-3.5 px-5 text-[11px] font-bold uppercase text-content-secondary tracking-wider"
                    >
                      {el}
                    </th>
                  ))}
                </tr>
              </thead>

              {loading ? (
                <TableSkeleton rows={pageSize} cols={8} />
              ) : !list || list.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={8} className="p-8">
                      <EmptyState
                        icon={DocumentCheckIcon}
                        title="Chưa có đơn hàng nào được xác nhận"
                        description="Các đơn hàng sau khi hoàn tất kiểm đếm và bấm 'Nhập kho' sẽ xuất hiện tại đây."
                        actionText="Xem Đơn Nhập Hàng đang chờ"
                        onAction={() => navigate("/dashboard/import-orders")}
                      />
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody className="divide-y divide-border">
                  {list?.map((order) => {
                    const orderDetail = details[order.id];
                    const rawStatus = (order.status || "").toUpperCase();
                    const isImported = rawStatus === "IMPORTED";
                    const isCancelled = rawStatus === "CANCELLED";
                    const isExpanded = expandedOrderId === order.id;

                    const totalQty = order.totalQuantity || 1;
                    const recQty = order.totalReceivedQuantity || 0;
                    const percentReceived = Math.min(
                      Math.round((recQty / totalQty) * 100),
                      100
                    );

                    return (
                      <Fragment key={order.id}>
                        {/* MAIN ROW */}
                        <tr className="hover:bg-emerald-50/20 dark:hover:bg-slate-800/40 transition-colors">
                          {/* Mã đơn */}
                          <td className="py-3.5 px-5">
                            <button
                              onClick={() => handleExpand(order.id)}
                              className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-900/50 hover:underline flex items-center gap-1.5 transition"
                              title="Bấm để xem chi tiết sản phẩm đã nhập kho"
                            >
                              <span
                                className={`transform transition-transform duration-200 ${
                                  isExpanded ? "rotate-90" : ""
                                }`}
                              >
                                ▶
                              </span>
                              <span>{order.id.substring(0, 10)}...</span>
                            </button>
                          </td>

                          {/* Nhà cung cấp */}
                          <td className="py-3.5 px-5">
                            <div className="font-bold text-xs text-content-primary">
                              {order.supplierName}
                            </div>
                          </td>

                          {/* SL Đặt / Đã vào kho */}
                          <td className="py-3.5 px-5">
                            <div className="flex flex-col gap-1 max-w-[140px]">
                              <div className="text-xs font-bold text-content-primary">
                                <span>{order.totalQuantity}</span> đặt /{" "}
                                <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                                  {recQty} đã vào kho
                                </span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    isImported
                                      ? "bg-emerald-500"
                                      : "bg-red-500"
                                  }`}
                                  style={{ width: `${percentReceived}%` }}
                                />
                              </div>
                            </div>
                          </td>

                          {/* Tổng tiền */}
                          <td className="py-3.5 px-5">
                            <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
                              {order.totalPrice?.toLocaleString()} đ
                            </span>
                          </td>

                          {/* Ngày xác nhận */}
                          <td className="py-3.5 px-5">
                            <div className="text-xs text-content-secondary font-medium">
                              {formatDate(order.importDate)}
                            </div>
                          </td>

                          {/* Trạng thái */}
                          <td className="py-3.5 px-5">
                            <StatusBadge status={order.status} />
                          </td>

                          {/* Ghi chú xác nhận */}
                          <td className="py-3.5 px-5">
                            <span
                              className="text-xs text-content-secondary italic max-w-[180px] block truncate"
                              title={order.note || "Không có ghi chú"}
                            >
                              {order.note || "—"}
                            </span>
                          </td>

                          {/* Thao tác */}
                          <td className="py-3.5 px-5">
                            <Button
                              size="sm"
                              variant="outlined"
                              onClick={() => handleExpand(order.id)}
                              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-xl normal-case border-border text-content-primary hover:bg-canvas-subtle shadow-2xs"
                            >
                              <EyeIcon className="w-3.5 h-3.5 text-emerald-600" />
                              <span>{isExpanded ? "Đóng" : "Chi tiết"}</span>
                            </Button>
                          </td>
                        </tr>

                        {/* DETAIL ACCORDION ROW (READ-ONLY FOR CONFIRMED ORDERS) */}
                        {isExpanded && (
                          <tr>
                            <td
                              colSpan={8}
                              className="bg-emerald-50/10 dark:bg-emerald-950/10 p-4 border-b border-border"
                            >
                              {detailLoading[order.id] ? (
                                <div className="flex items-center gap-2.5 py-4 px-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                  <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                                  <span>Đang tải danh sách sản phẩm nhập kho...</span>
                                </div>
                              ) : !orderDetail ? null : (
                                <ConfirmedDetailTable
                                  orderId={order.id}
                                  detailPage={orderDetail}
                                  orderStatus={rawStatus}
                                />
                              )}
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              )}
            </table>
          </div>

          {/* PHÂN TRANG */}
          {!loading && list && list.length > 0 && (
            <div className="border-t border-border py-3.5 px-5 flex items-center justify-between flex-wrap gap-3">
              <div className="text-xs text-content-secondary">
                Trang <span className="font-bold text-content-primary">{page + 1}</span> / {totalPages || 1}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

export default ConfirmedImportOrders;

function ConfirmedDetailTable({ orderId, detailPage, orderStatus }) {
  const dispatch = useDispatch();

  const handleDetailPageChange = (newPage) => {
    dispatch(fetchImportOrderDetails({ orderId, page: newPage + 1 }));
  };

  return (
    <div className="bg-surface rounded-2xl p-4 sm:p-5 shadow-sm border border-border">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <DocumentCheckIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <span className="font-bold text-sm text-content-primary">
            Danh sách mặt hàng đã xác nhận nhập kho
          </span>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          ✓ Đã chốt số lượng & cập nhật giá vốn
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-auto border border-border rounded-xl overflow-hidden text-left">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/80 text-content-secondary border-b border-border">
              <th className="p-3 text-xs font-bold uppercase">Sản phẩm</th>
              <th className="p-3 text-xs font-bold uppercase text-right">Giá vốn nhập</th>
              <th className="p-3 text-xs font-bold uppercase text-center">SL Đặt</th>
              <th className="p-3 text-xs font-bold uppercase text-center">SL Thực nhận vào kho</th>
              <th className="p-3 text-xs font-bold uppercase text-right">Tổng thành tiền</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {detailPage.content.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
              >
                <td className="p-3 text-xs font-bold text-content-primary">
                  {item.productName}
                </td>

                <td className="p-3 text-xs text-right font-mono text-content-secondary">
                  {item.importPrice?.toLocaleString()} đ
                </td>

                <td className="p-3 text-xs text-center font-bold text-content-secondary">
                  {item.quantity}
                </td>

                <td className="p-3 text-xs text-center font-extrabold text-emerald-600 dark:text-emerald-400">
                  <span className="bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800">
                    {item.confirmedQuantity || item.receivedQuantity || 0}
                  </span>
                </td>

                <td className="p-3 text-xs text-right font-black text-emerald-600 dark:text-emerald-400">
                  {(
                    item.lineTotal || item.importPrice * (item.confirmedQuantity || item.quantity)
                  )?.toLocaleString()} đ
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detailPage.totalPages > 1 && (
        <div className="flex gap-1.5 mt-3 justify-end">
          {[...Array(detailPage.totalPages).keys()].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleDetailPageChange(p)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                p === detailPage.number
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-surface border border-border text-content-secondary hover:text-content-primary"
              }`}
            >
              {p + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

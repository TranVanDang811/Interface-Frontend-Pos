import {
  Card,
  CardBody,
  Button,
} from "@material-tailwind/react";

import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState, useMemo, Fragment } from "react";
import {
  fetchImportOrders,
  fetchImportOrderSummary,
  cancelImportOrder,
  deleteImportOrder,
  fetchImportOrderDetails,
} from "@/features/importOrder/importOrderThunks";
import { clearImportOrders } from "@/features/importOrder/importOrderSlice";
import importOrderAPI from "@/features/importOrder/importOrderAPI";
import { useNavigate } from "react-router-dom";
import { formatDate } from "@/utils/dateUtils";
import { getLocalDateStr } from "@/utils/format";
import { fetchSuppliers } from "@/features/supplier/supplierThunks";
import { showAlert } from "@/features/alert/alertSlice";
import {
  ConfirmDialog,
  PageHeader,
  StatusBadge,
  TableSkeleton,
  EmptyState,
  StatCard,
} from "@/components/common";
import ImportOrderDetailPanel, {
  extractImportOrderError,
} from "@/components/importOrder/ImportOrderDetailPanel";
import ImportOrderFilterBar, {
  getDatePresetRange,
} from "@/components/importOrder/ImportOrderFilterBar";
import Pagination from "@/utils/Pagination";
import {
  TruckIcon,
  ArrowDownTrayIcon,
  PlusIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  DocumentCheckIcon,
  PencilSquareIcon,
  EyeIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/solid";

export function ImportOrders() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [detailLoading, setDetailLoading] = useState({});
  const { list, loading, page, totalPages, totalElements, details, summary } = useSelector(
    (state) => state.importOrder
  );
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const suppliers = useSelector((state) => state.supplier.list);
  const [status, setStatus] = useState("");
  const [exporting, setExporting] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const pageSize = 10;

  const [confirmConfig, setConfirmConfig] = useState({
    open: false,
    title: "",
    message: "",
    confirmColor: "blue",
    confirmText: "Xác nhận",
    onConfirm: async () => {},
  });

  const hasSelectedDate = Boolean(fromDate || toDate);

  const refreshListAndSummary = (targetPage = page + 1) => {
    dispatch(fetchImportOrderSummary());
    if (!fromDate && !toDate) {
      dispatch(clearImportOrders());
      return;
    }
    if (fromDate && toDate && fromDate > toDate) {
      dispatch(showAlert({ message: "Từ ngày không được lớn hơn Đến ngày.", type: "amber" }));
      dispatch(clearImportOrders());
      return;
    }
    dispatch(
      fetchImportOrders({
        page: targetPage,
        size: pageSize,
        scope: "PENDING",
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
        supplierName: supplierName || undefined,
        status: status || undefined,
      })
    );
  };

  // Chỉ tải đơn khi đã chọn ngày (Từ ngày / Đến ngày)
  useEffect(() => {
    refreshListAndSummary(1);
  }, [dispatch, fromDate, toDate, supplierName, status]);

  const handleSelectDatePreset = (presetKey) => {
    const { from, to } = getDatePresetRange(presetKey);
    setFromDate(from);
    setToDate(to);
  };

  const handleApplyFilters = () => {
    if (!hasSelectedDate) {
      dispatch(showAlert({ message: "Vui lòng chọn Từ ngày hoặc Đến ngày trước khi lọc đơn.", type: "amber" }));
      return;
    }
    refreshListAndSummary(1);
  };

  // Load đầy đủ danh mục nhà cung cấp cho filter
  useEffect(() => {
    dispatch(fetchSuppliers({ page: 1, size: 200 }));
  }, [dispatch]);

  const orderStats = useMemo(() => {
    if (summary) {
      return {
        total: summary.totalPending ?? totalElements ?? 0,
        receiving: (summary.receivingCount ?? 0) + (summary.partiallyImportedCount ?? 0),
        draft: summary.draftCount ?? 0,
        overdue: summary.overdueCount ?? 0,
      };
    }
    if (!list || list.length === 0) {
      return { total: totalElements || 0, receiving: 0, draft: 0, overdue: 0 };
    }
    const receiving = list.filter(
      (o) =>
        (o.status || "").toUpperCase() === "RECEIVING" ||
        (o.status || "").toUpperCase() === "PARTIALLY_IMPORTED"
    ).length;
    const draft = list.filter((o) => (o.status || "").toUpperCase() === "DRAFT").length;
    const overdue = list.filter(
      (o) =>
        o.overdue &&
        (o.status || "").toUpperCase() !== "IMPORTED" &&
        (o.status || "").toUpperCase() !== "CANCELLED"
    ).length;
    return {
      total: totalElements || list.length,
      receiving,
      draft,
      overdue,
    };
  }, [summary, list, totalElements]);

  const handlePageChange = (newPage) => {
    refreshListAndSummary(newPage);
  };

  const handleResetFilters = () => {
    setFromDate("");
    setToDate("");
    setSupplierName("");
    setStatus("");
    dispatch(clearImportOrders());
    dispatch(fetchImportOrderSummary());
  };

  const runConfirmAction = async (actionFn, successMsg, alertType = "green", targetPage = 1) => {
    await actionFn();
    dispatch(showAlert({ message: successMsg, type: alertType }));
    refreshListAndSummary(targetPage);
  };

  const handleCancel = (id) => {
    setConfirmConfig({
      open: true,
      title: "Hủy phiếu nhập hàng",
      message: "Bạn có chắc chắn muốn hủy phiếu nhập hàng này không? Đơn đã hủy sẽ chuyển sang mục lịch sử trong Xác Nhận Nhập Hàng.",
      confirmColor: "amber",
      confirmText: "Hủy phiếu",
      onConfirm: () =>
        runConfirmAction(
          () => dispatch(cancelImportOrder(id)).unwrap(),
          "Đã hủy phiếu nhập hàng thành công!",
          "amber"
        ),
    });
  };

  const handleDelete = (id) => {
    setConfirmConfig({
      open: true,
      title: "Xóa phiếu nháp",
      message: "Bạn có chắc muốn xóa hẳn phiếu nháp này khỏi hệ thống?",
      confirmColor: "red",
      confirmText: "Xóa phiếu",
      onConfirm: () =>
        runConfirmAction(
          () => dispatch(deleteImportOrder(id)).unwrap(),
          "Đã xóa phiếu nháp thành công!",
          "green"
        ),
    });
  };

  const handleExpand = async (id) => {
    if (expandedOrderId === id) {
      setExpandedOrderId(null);
      return;
    }

    setExpandedOrderId(id);

    if (!details[id] && !detailLoading[id]) {
      setDetailLoading((prev) => ({ ...prev, [id]: true }));
      try {
        await dispatch(fetchImportOrderDetails({ orderId: id })).unwrap();
      } catch (err) {
        dispatch(
          showAlert({
            message: extractImportOrderError(err, "Không thể tải chi tiết đơn nhập hàng"),
            type: "red",
          })
        );
      } finally {
        setDetailLoading((prev) => ({ ...prev, [id]: false }));
      }
    }
  };

  const handleExportExcel = async () => {
    try {
      setExporting(true);
      const res = await importOrderAPI.exportExcel("PENDING");
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `import-orders-pending-${getLocalDateStr()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      dispatch(showAlert({ message: "Xuất file Excel đơn nhập hàng thành công!", type: "green" }));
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
      {/* NAVIGATION TABS */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <button
          type="button"
          className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-brand-500/10 text-brand-600 dark:text-accent-400 border border-brand-500/30 transition shadow-xs"
        >
          <TruckIcon className="w-4 h-4 text-brand-600 dark:text-accent-400 shrink-0" />
          <span>Đơn Nhập Hàng (Tạo đơn & Phiếu nháp)</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-brand-600 text-white font-black">
            {orderStats.total}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate("/dashboard/confirmed-import-orders")}
          className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-content-secondary hover:text-content-primary hover:bg-canvas-subtle transition"
        >
          <DocumentCheckIcon className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>Xác Nhận Nhập Hàng (Kiểm nhận & Nhập kho)</span>
        </button>
      </div>

      {/* PAGE HEADER */}
      <PageHeader
        icon={TruckIcon}
        title="Quản Lý Đơn Nhập Hàng"
        subtitle="Tạo đơn đặt nhập hàng mới từ nhà cung cấp, chỉnh sửa phiếu nháp và chuyển sang mục Xác Nhận Nhập Hàng khi kiểm nhận hàng vào kho"
        breadcrumbs={[
          { label: "Hàng Hóa & Kho", path: "/dashboard/products" },
          { label: "Đơn nhập hàng" },
        ]}
        action={
          <div className="flex items-center gap-2.5">
            <Button
              size="sm"
              variant="outlined"
              color="blue-gray"
              className="flex items-center gap-1.5 normal-case text-xs font-bold rounded-xl border-border bg-surface text-content-primary px-3.5 py-2 shadow-xs"
              onClick={handleExportExcel}
              disabled={exporting}
            >
              <ArrowDownTrayIcon className="w-3.5 h-3.5" />
              <span>{exporting ? "Đang xuất..." : "Xuất Excel"}</span>
            </Button>
            <Button
              size="sm"
              className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 active:scale-95 text-white normal-case text-xs font-bold rounded-xl shadow-sm py-2.5 px-4 transition"
              onClick={() => navigate("/dashboard/import-orders/create")}
            >
              <PlusIcon className="w-4 h-4" />
              <span>Tạo phiếu nhập</span>
            </Button>
          </div>
        }
      />

      {/* QUICK KPI METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Tổng Đơn Đang Xử Lý"
          value={`${orderStats.total.toLocaleString()} đơn`}
          subtitle="Đang chờ giao & kiểm đếm"
          icon={TruckIcon}
          iconColor="brand"
          badge="Đang xử lý"
          badgeColor="brand"
        />

        <StatCard
          title="Đang Nhận Hàng"
          value={`${orderStats.receiving.toLocaleString()} đơn`}
          subtitle="Đang kiểm đếm thực nhận"
          icon={ClockIcon}
          iconColor="blue"
          badge="Nhận hàng"
          badgeColor="blue"
        />

        <StatCard
          title="Phiếu Nháp (Draft)"
          value={`${orderStats.draft.toLocaleString()} đơn`}
          subtitle="Chưa gửi NCC / chưa nhận"
          icon={DocumentCheckIcon}
          iconColor="amber"
          badge="Bản nháp"
          badgeColor="amber"
        />

        <StatCard
          title="Cảnh Báo Quá Hạn (>3 ngày)"
          value={`${orderStats.overdue.toLocaleString()} đơn`}
          subtitle="NCC chậm giao / cần chốt"
          icon={ExclamationTriangleIcon}
          iconColor="rose"
          badge="Quá hạn"
          badgeColor="rose"
        />
      </div>

      {/* FILTER & DATA CARD */}
      <Card className="border border-border bg-surface shadow-pos-card rounded-2xl overflow-hidden">
        {/* BỘ LỌC TÌM KIẾM */}
        <ImportOrderFilterBar
          fromDate={fromDate}
          toDate={toDate}
          onFromDateChange={setFromDate}
          onToDateChange={setToDate}
          onSelectPreset={handleSelectDatePreset}
          supplierName={supplierName}
          onSupplierChange={setSupplierName}
          suppliers={suppliers}
          status={status}
          onStatusChange={setStatus}
          allStatusLabel="Tất cả trạng thái đang chờ"
          statusOptions={[
            { value: "DRAFT", label: "Bản nháp (Draft)" },
            { value: "RECEIVING", label: "Đang nhận hàng" },
            { value: "PARTIALLY_IMPORTED", label: "Nhập một phần" },
          ]}
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
          applyColorClass="bg-brand-600 hover:bg-brand-700"
        />

        {/* BẢNG DANH SÁCH */}
        <CardBody className="overflow-x-auto px-0 pt-0 pb-2">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] table-auto text-left">
              <thead>
                <tr className="bg-canvas-subtle/80 border-b border-border">
                  {[
                    "Mã đơn",
                    "Nhà cung cấp",
                    "SL Đặt / Đã nhận",
                    "Tổng tiền (VNĐ)",
                    "Ngày tạo",
                    "Trạng thái",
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

              {!hasSelectedDate ? (
                <tbody>
                  <tr>
                    <td colSpan={7} className="p-8">
                      <EmptyState
                        icon={CalendarDaysIcon}
                        title="Vui lòng chọn ngày để hiển thị đơn nhập hàng"
                        description="Chọn Từ ngày hoặc Đến ngày (hoặc bấm Hôm nay) ở bộ lọc phía trên để xem các đơn nhập hàng tương ứng."
                        actionText="Xem đơn hôm nay"
                        onAction={() => handleSelectDatePreset("today")}
                      />
                    </td>
                  </tr>
                </tbody>
              ) : loading ? (
                <TableSkeleton rows={pageSize} cols={7} />
              ) : !list || list.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={7} className="p-8">
                      <EmptyState
                        icon={TruckIcon}
                        title="Không có đơn nhập hàng nào phù hợp"
                        description="Hãy thử thay đổi điều kiện lọc ngày hoặc đặt lại bộ lọc nhà cung cấp."
                        actionText="Đặt lại bộ lọc"
                        onAction={handleResetFilters}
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
                        <tr className="hover:bg-brand-50/20 dark:hover:bg-slate-800/40 transition-colors">
                          {/* Mã đơn */}
                          <td className="py-3.5 px-5">
                            <button
                              onClick={() => handleExpand(order.id)}
                              className="font-mono text-xs font-bold text-brand-600 dark:text-accent-400 bg-brand-50 dark:bg-brand-950/40 px-2 py-0.5 rounded border border-brand-200 dark:border-brand-900/50 hover:underline flex items-center gap-1.5 transition"
                              title="Bấm để xem chi tiết sản phẩm kiểm đếm"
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

                          {/* SL Đặt / Đã nhận */}
                          <td className="py-3.5 px-5">
                            <div className="flex flex-col gap-1 max-w-[140px]">
                              <div className="text-xs font-bold text-content-primary">
                                <span>{order.totalQuantity}</span> món /{" "}
                                <span className="text-brand-600 dark:text-accent-400 font-extrabold">
                                  {recQty} đã nhận
                                </span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    isImported
                                      ? "bg-emerald-500"
                                      : "bg-brand-500"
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

                          {/* Ngày tạo & Quá hạn */}
                          <td className="py-3.5 px-5">
                            <div className="text-xs text-content-secondary font-medium">
                              {formatDate(order.importDate)}
                            </div>
                            {order.overdue && !isImported && !isCancelled && (
                              <span
                                className="inline-block mt-1 text-[10px] bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 font-bold px-1.5 py-0.5 rounded border border-red-200 dark:border-red-900/60"
                                title={`Đơn hàng đã quá hạn 3 ngày (${order.daysSinceOrder} ngày kể từ ngày đặt)`}
                              >
                                Quá hạn {order.daysSinceOrder} ngày
                              </span>
                            )}
                          </td>

                          {/* Trạng thái */}
                          <td className="py-3.5 px-5">
                            <div className="flex flex-col gap-1 items-start">
                              <StatusBadge status={order.status} />
                              {order.note && (
                                <span
                                  className="text-[11px] text-content-secondary italic max-w-[140px] truncate"
                                  title={order.note}
                                >
                                  {order.note}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Thao tác */}
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Button
                                size="sm"
                                variant="outlined"
                                onClick={() => handleExpand(order.id)}
                                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-xl normal-case border-border text-content-primary hover:bg-canvas-subtle shadow-2xs"
                                title="Xem chi tiết mặt hàng đặt nhập"
                              >
                                <EyeIcon className="w-3.5 h-3.5 text-brand-600 dark:text-accent-400" />
                                <span>{isExpanded ? "Đóng" : "Chi tiết"}</span>
                              </Button>

                              {/* Nút Hủy đơn */}
                              {!isImported && !isCancelled && rawStatus !== "PARTIALLY_IMPORTED" && (
                                <button
                                  type="button"
                                  onClick={() => handleCancel(order.id)}
                                  className="px-2.5 py-1.5 text-xs font-semibold text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-xl transition border border-amber-200 dark:border-amber-900/40"
                                >
                                  Hủy
                                </button>
                              )}

                              {/* Nút Sửa phiếu nháp */}
                              {rawStatus === "DRAFT" && (
                                <button
                                  type="button"
                                  onClick={() => navigate(`/dashboard/import-orders/edit/${order.id}`)}
                                  className="px-2.5 py-1.5 text-xs font-semibold text-brand-600 dark:text-accent-400 hover:bg-brand-50 dark:hover:bg-brand-950/40 rounded-xl transition border border-brand-200 dark:border-brand-900/40 inline-flex items-center gap-1"
                                  title="Chỉnh sửa phiếu nháp"
                                >
                                  <PencilSquareIcon className="w-3.5 h-3.5" />
                                  <span>Sửa</span>
                                </button>
                              )}

                              {/* Nút Xóa phiếu nháp */}
                              {rawStatus === "DRAFT" && (
                                <button
                                  type="button"
                                  onClick={() => handleDelete(order.id)}
                                  className="px-2.5 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition"
                                  title="Xóa hẳn đơn nháp"
                                >
                                  Xóa
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>

                        {/* DETAIL ACCORDION ROW (XEM CHI TIẾT ĐẶT HÀNG) */}
                        {isExpanded && (
                          <tr>
                            <td
                              colSpan={7}
                              className="bg-brand-50/20 dark:bg-brand-950/20 p-4 border-b border-border"
                            >
                              {detailLoading[order.id] ? (
                                <div className="flex items-center gap-2.5 py-4 px-2 text-xs font-bold text-brand-600 dark:text-accent-400">
                                  <div className="w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                                  <span>Đang tải chi tiết danh sách mặt hàng...</span>
                                </div>
                              ) : !orderDetail ? null : (
                                <ImportOrderDetailPanel
                                  orderId={order.id}
                                  detailPage={orderDetail}
                                  orderStatus={rawStatus}
                                  editable={false}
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

      {/* Confirm Action Dialog */}
      <ConfirmDialog
        open={confirmConfig.open}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmText={confirmConfig.confirmText}
        confirmColor={confirmConfig.confirmColor}
        loading={confirmLoading}
        onConfirm={async () => {
          try {
            setConfirmLoading(true);
            await confirmConfig.onConfirm?.();
            setConfirmConfig((prev) => ({ ...prev, open: false }));
          } catch (err) {
            dispatch(
              showAlert({
                message: extractImportOrderError(err, "Thao tác thất bại, vui lòng thử lại."),
                type: "red",
              })
            );
          } finally {
            setConfirmLoading(false);
          }
        }}
        onClose={() => {
          if (!confirmLoading) {
            setConfirmConfig((prev) => ({ ...prev, open: false }));
          }
        }}
      />
    </div>
  );
}

export default ImportOrders;

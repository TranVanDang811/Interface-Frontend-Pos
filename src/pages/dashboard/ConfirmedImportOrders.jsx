import {
  Card,
  CardBody,
  Button,
} from "@material-tailwind/react";

import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState, useMemo, Fragment } from "react";
import {
  fetchImportOrders,
  fetchImportOrderDetails,
  fetchImportOrderSummary,
  confirmImportOrder,
  cancelImportOrder,
} from "@/features/importOrder/importOrderThunks";
import { clearImportOrders } from "@/features/importOrder/importOrderSlice";
import importOrderAPI from "@/features/importOrder/importOrderAPI";
import { useNavigate, useSearchParams } from "react-router-dom";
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
  ArrowDownTrayIcon,
  CheckCircleIcon,
  DocumentCheckIcon,
  TruckIcon,
  BanknotesIcon,
  CubeIcon,
  ClockIcon,
  EyeIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/solid";

export function ConfirmedImportOrders() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramOrderId = searchParams.get("orderId");
  const paramScope = searchParams.get("scope");

  const [expandedOrderId, setExpandedOrderId] = useState(paramOrderId || null);
  const [detailLoading, setDetailLoading] = useState({});
  const { list, loading, page, totalPages, totalElements, details, summary } = useSelector(
    (state) => state.importOrder
  );

  // Scope filter trong Xác Nhận Nhập Hàng: "" (Tất cả), "PENDING" (Chờ nhập kho), "CONFIRMED" (Đã nhập kho / Hủy)
  const [scopeFilter, setScopeFilter] = useState(() => {
    if (paramOrderId) return "PENDING";
    if (paramScope === "PENDING" || paramScope === "CONFIRMED") return paramScope;
    return "";
  });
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
    onConfirm: async () => { },
  });

  const hasSelectedDate = Boolean(fromDate || toDate || paramOrderId);

  const buildFetchParams = (targetPage = 1, overrideScope = scopeFilter) => ({
    page: targetPage,
    size: pageSize,
    ...(overrideScope ? { scope: overrideScope } : {}),
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
    supplierName: supplierName || undefined,
    status: status || undefined,
  });

  const refreshListAndSummary = (targetPage = page + 1) => {
    dispatch(fetchImportOrderSummary());
    if (!fromDate && !toDate && !paramOrderId) {
      dispatch(clearImportOrders());
      return;
    }
    if (fromDate && toDate && fromDate > toDate) {
      dispatch(showAlert({ message: "Từ ngày không được lớn hơn Đến ngày.", type: "amber" }));
      dispatch(clearImportOrders());
      return;
    }
    dispatch(fetchImportOrders(buildFetchParams(targetPage)));
  };

  // Chỉ tải đơn khi đã chọn ngày (Từ ngày / Đến ngày) hoặc có orderId chỉ định
  useEffect(() => {
    refreshListAndSummary(1);
  }, [dispatch, scopeFilter, fromDate, toDate, supplierName, status, paramOrderId]);

  // Nếu điều hướng từ Tab 1 (?orderId=...), tự mở rộng chi tiết để kiểm đếm & nhập kho ngay
  useEffect(() => {
    if (!paramOrderId) return;
    setScopeFilter("PENDING");
    setExpandedOrderId(paramOrderId);
    if (!details[paramOrderId] && !detailLoading[paramOrderId]) {
      setDetailLoading((prev) => ({ ...prev, [paramOrderId]: true }));
      dispatch(fetchImportOrderDetails({ orderId: paramOrderId }))
        .unwrap()
        .catch((err) => {
          dispatch(
            showAlert({
              message: extractImportOrderError(err, "Không thể tải chi tiết đơn nhập hàng"),
              type: "red",
            })
          );
        })
        .finally(() => {
          setDetailLoading((prev) => ({ ...prev, [paramOrderId]: false }));
        });
    }
  }, [paramOrderId]);

  // Load đầy đủ danh mục nhà cung cấp
  useEffect(() => {
    dispatch(fetchSuppliers({ page: 1, size: 200 }));
  }, [dispatch]);

  const stats = useMemo(() => {
    if (summary) {
      const pendingCount = summary.totalPending ?? 0;
      const confirmedCount = summary.totalConfirmed ?? 0;
      return {
        allCount: pendingCount + confirmedCount,
        pendingCount,
        overdueCount: summary.overdueCount ?? 0,
        confirmedCount,
        importedCount: summary.importedCount ?? 0,
        cancelledCount: summary.cancelledCount ?? 0,
        totalAmount: Number(summary.totalConfirmedAmount) || 0,
        totalItems: Number(summary.totalConfirmedItems) || 0,
      };
    }
    const safeList = list || [];
    const importedOrders = safeList.filter((o) => (o.status || "").toUpperCase() === "IMPORTED");
    const cancelledOrders = safeList.filter((o) => (o.status || "").toUpperCase() === "CANCELLED");
    const pendingOrders = safeList.filter((o) => {
      const s = (o.status || "").toUpperCase();
      return s !== "IMPORTED" && s !== "CANCELLED";
    });
    return {
      allCount: totalElements || safeList.length,
      pendingCount: pendingOrders.length,
      overdueCount: pendingOrders.filter((o) => o.overdue).length,
      confirmedCount: importedOrders.length + cancelledOrders.length,
      importedCount: importedOrders.length,
      cancelledCount: cancelledOrders.length,
      totalAmount: importedOrders.reduce(
        (sum, o) => sum + Number(o.actualTotalPrice ?? o.totalPrice ?? 0),
        0
      ),
      totalItems: importedOrders.reduce(
        (sum, o) => sum + Number(o.totalConfirmedQuantity ?? o.totalReceivedQuantity ?? 0),
        0
      ),
    };
  }, [summary, list, totalElements]);

  const handleScopeSwitch = (nextScope) => {
    setScopeFilter(nextScope);
    setStatus("");
    if (paramOrderId) {
      setSearchParams({});
    }
  };

  const handlePageChange = (newPage) => {
    refreshListAndSummary(newPage);
  };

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

  const handleResetFilters = () => {
    setFromDate("");
    setToDate("");
    setSupplierName("");
    setStatus("");
    setScopeFilter("");
    if (paramOrderId) {
      setSearchParams({});
    }
    dispatch(clearImportOrders());
    dispatch(fetchImportOrderSummary());
  };

  const handleExpand = async (id, forceOpen = false) => {
    if (expandedOrderId === id && !forceOpen) {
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

  const runConfirmAction = async (actionFn, successMsg, alertType = "green", targetPage = 1) => {
    await actionFn();
    dispatch(showAlert({ message: successMsg, type: alertType }));
    refreshListAndSummary(targetPage);
  };

  const handleConfirm = async (order) => {
    const isOverdue = Boolean(order.overdue);
    const rawStatus = (order.status || "").toUpperCase();
    const totalReceived = order.totalReceivedQuantity ?? 0;
    const totalConfirmed = order.totalConfirmedQuantity ?? 0;

    if (isOverdue && totalReceived === 0) {
      setConfirmConfig({
        open: true,
        title: "Xác nhận chốt đơn quá hạn",
        message: `Đơn hàng này đã quá 3 ngày từ ngày đặt (${order.daysSinceOrder} ngày).\nNhà cung cấp không giao hàng (SL nhận = 0).\n\nHệ thống sẽ xác nhận đóng đơn với số lượng nhập kho = 0.\nBạn có chắc chắn muốn chốt đơn không?`,
        confirmColor: "amber",
        confirmText: "Xác nhận chốt đơn",
        onConfirm: () =>
          runConfirmAction(
            () => dispatch(confirmImportOrder({ orderId: order.id, receiveAll: false })).unwrap(),
            "Đã chốt đơn quá hạn hoàn tất!"
          ),
      });
      return;
    }

    if (isOverdue && totalReceived < order.totalQuantity) {
      setConfirmConfig({
        open: true,
        title: "Xác nhận chốt đơn nhận một phần",
        message: `Đơn hàng này đã quá 3 ngày (${order.daysSinceOrder} ngày) và chỉ nhận được ${totalReceived}/${order.totalQuantity} sản phẩm.\n\nPhần thiếu coi như NCC không giao. Hệ thống sẽ nhập ${totalReceived} sản phẩm vào kho và chốt hoàn thành đơn.`,
        confirmColor: "amber",
        confirmText: "Xác nhận nhập kho",
        onConfirm: () =>
          runConfirmAction(
            () => dispatch(confirmImportOrder({ orderId: order.id, receiveAll: false })).unwrap(),
            "Đã xác nhận nhập kho thành công!"
          ),
      });
      return;
    }

    if (!isOverdue && totalReceived === 0) {
      setConfirmConfig({
        open: true,
        title: "Nhận đủ hàng & nhập kho ngay?",
        message: `Phiếu này chưa nhập số lượng kiểm đếm từng dòng (hiện SL thực nhận = 0/${order.totalQuantity}).\n\nNếu NCC đã giao đủ hàng, bấm 'Nhận đủ & Nhập kho' để ghi nhận ${order.totalQuantity} sản phẩm vào kho ngay.\nNếu chỉ nhận một phần, bấm 'Hủy bỏ' rồi bấm vào mã đơn (▶) để nhập SL từng món.`,
        confirmColor: "blue",
        confirmText: "Nhận đủ & Nhập kho",
        onConfirm: () =>
          runConfirmAction(
            () => dispatch(confirmImportOrder({ orderId: order.id, receiveAll: true })).unwrap(),
            "Đã nhận đủ và nhập kho thành công! Tồn kho & giá vốn đã được cập nhật."
          ),
      });
      return;
    }

    if (!isOverdue && rawStatus === "PARTIALLY_IMPORTED" && totalReceived <= totalConfirmed) {
      await handleExpand(order.id, true);
      dispatch(
        showAlert({
          message: "Vui lòng cập nhật thêm SL thực nhận mới trong bảng kiểm nhận bên dưới trước khi bấm Nhập kho.",
          type: "amber",
        })
      );
      return;
    }

    const deltaToImport = Math.max(0, totalReceived - totalConfirmed);
    const willBePartial = totalReceived < order.totalQuantity;

    setConfirmConfig({
      open: true,
      title: willBePartial ? "Xác nhận nhập kho một phần" : "Xác nhận nhập kho",
      message: willBePartial
        ? `Xác nhận cộng thêm ${deltaToImport} sản phẩm vào tồn kho (tổng đã nhận ${totalReceived}/${order.totalQuantity}) và cập nhật giá vốn bình quân? Đơn vẫn ở trạng thái 'Nhập một phần' để nhận tiếp phần còn lại.`
        : `Xác nhận nhập ${deltaToImport > 0 ? deltaToImport : totalReceived} sản phẩm vào tồn kho và cập nhật giá vốn bình quân? Đơn sẽ chuyển sang trạng thái 'Đã nhập kho'.`,
      confirmColor: "blue",
      confirmText: "Xác nhận nhập kho",
      onConfirm: () =>
        runConfirmAction(
          () => dispatch(confirmImportOrder({ orderId: order.id, receiveAll: false })).unwrap(),
          willBePartial
            ? "Đã nhập kho một phần! Bạn có thể tiếp tục cập nhật phần hàng còn lại."
            : "Nhập kho thành công! Tồn kho & giá vốn sản phẩm đã được cập nhật."
        ),
    });
  };

  const handleCancel = (id) => {
    setConfirmConfig({
      open: true,
      title: "Hủy phiếu nhập hàng",
      message: "Bạn có chắc chắn muốn hủy phiếu nhập hàng này không?",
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

  const handleExportExcel = async () => {
    try {
      setExporting(true);
      const res = await importOrderAPI.exportExcel(scopeFilter || undefined);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `import-confirm-${getLocalDateStr()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      dispatch(
        showAlert({
          message: "Xuất file Excel báo cáo nhập hàng thành công!",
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
      {/* NAVIGATION TABS */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => navigate("/dashboard/import-orders")}
          className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-content-secondary hover:text-content-primary hover:bg-canvas-subtle transition"
        >
          <TruckIcon className="w-4 h-4 text-brand-500 shrink-0" />
          <span>Đơn Nhập Hàng (Tạo đơn & Phiếu nháp)</span>
        </button>

        <button
          type="button"
          className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 transition shadow-xs"
        >
          <DocumentCheckIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Xác Nhận Nhập Hàng (Kiểm nhận & Nhập kho)</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-emerald-500 text-white font-black">
            {stats.pendingCount > 0 ? stats.pendingCount : stats.allCount}
          </span>
        </button>
      </div>

      {/* PAGE HEADER */}
      <PageHeader
        icon={DocumentCheckIcon}
        title="Xác Nhận Nhập Hàng & Nhập Kho"
        subtitle="Kiểm đếm số lượng thực nhận, xác nhận nhập hàng vào kho để cập nhật tồn kho & giá vốn bình quân, và tra cứu lịch sử đã nhập"
        breadcrumbs={[
          { label: "Hàng Hóa & Kho", path: "/dashboard/products" },
          { label: "Xác nhận nhập hàng" },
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
          title="Chờ Kiểm Nhận & Nhập Kho"
          value={`${stats.pendingCount.toLocaleString()} đơn`}
          subtitle={stats.overdueCount > 0 ? `${stats.overdueCount} đơn quá hạn (>3 ngày)` : "Cần kiểm đếm & xác nhận"}
          icon={ClockIcon}
          iconColor={stats.overdueCount > 0 ? "rose" : "amber"}
          badge={stats.overdueCount > 0 ? "Có quá hạn" : "Chờ nhập"}
          badgeColor={stats.overdueCount > 0 ? "rose" : "amber"}
        />

        <StatCard
          title="Đã Nhập Kho Thành Công"
          value={`${stats.importedCount.toLocaleString()} đơn`}
          subtitle="Hàng đã ghi nhận vào kho"
          icon={CheckCircleIcon}
          iconColor="emerald"
          badge="Hoàn tất"
          badgeColor="emerald"
        />

        <StatCard
          title="Tổng Tiền Thực Nhập"
          value={`${stats.totalAmount.toLocaleString()} đ`}
          subtitle="Giá trị hàng thực tế nhập"
          icon={BanknotesIcon}
          iconColor="brand"
          badge="Chi phí vốn"
          badgeColor="brand"
        />

        <StatCard
          title="Tổng Hàng Đã Vào Kho"
          value={`${stats.totalItems.toLocaleString()} món`}
          subtitle={`${stats.cancelledCount.toLocaleString()} đơn đã hủy`}
          icon={CubeIcon}
          iconColor="blue"
          badge="Sản phẩm"
          badgeColor="blue"
        />
      </div>

      {/* FILTER & DATA CARD */}
      <Card className="border border-border bg-surface shadow-pos-card rounded-2xl overflow-hidden">
        {/* SUB-TABS PHÂN LOẠI NHANH */}
        <div className="px-4 sm:px-5 pt-4 pb-2 border-b border-border/60 bg-canvas-subtle/40 flex flex-wrap items-center gap-2">
          {[
            { key: "", label: "Tất cả đơn", count: stats.allCount },
            { key: "PENDING", label: "Chờ nhập kho", count: stats.pendingCount },
            { key: "CONFIRMED", label: "Đã nhập kho / Hủy", count: stats.confirmedCount },
          ].map((tab) => {
            const active = scopeFilter === tab.key;
            return (
              <button
                key={tab.key || "ALL"}
                type="button"
                onClick={() => handleScopeSwitch(tab.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${active
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                    : "bg-surface text-content-secondary border-border hover:text-content-primary hover:bg-canvas-subtle"
                  }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${active
                      ? "bg-white/20 text-white"
                      : "bg-canvas-subtle text-content-secondary"
                    }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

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
          allStatusLabel="Tất cả trạng thái"
          statusOptions={[
            ...(scopeFilter !== "CONFIRMED"
              ? [
                  { value: "DRAFT", label: "Phiếu nháp (DRAFT)" },
                  { value: "RECEIVING", label: "Đang kiểm nhận (RECEIVING)" },
                  { value: "PARTIALLY_IMPORTED", label: "Nhập một phần (PARTIAL)" },
                ]
              : []),
            ...(scopeFilter !== "PENDING"
              ? [
                  { value: "IMPORTED", label: "Đã nhập kho (IMPORTED)" },
                  { value: "CANCELLED", label: "Đã hủy (CANCELLED)" },
                ]
              : []),
          ]}
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
          applyColorClass="bg-emerald-600 hover:bg-emerald-700"
        />

        {/* BẢNG DANH SÁCH */}
        <CardBody className="overflow-x-auto px-0 pt-0 pb-2">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] table-auto text-left">
              <thead>
                <tr className="bg-canvas-subtle/80 border-b border-border">
                  {[
                    "Mã đơn",
                    "Nhà cung cấp",
                    "Tiến độ kiểm nhận",
                    "Giá trị nhập (VNĐ)",
                    "Ngày cập nhật / Tạo",
                    "Trạng thái",
                    "Ghi chú",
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
                    <td colSpan={8} className="p-8">
                      <EmptyState
                        icon={CalendarDaysIcon}
                        title="Vui lòng chọn ngày để hiển thị danh sách đơn"
                        description="Chọn Từ ngày hoặc Đến ngày (hoặc bấm Hôm nay) ở bộ lọc phía trên để xem và xác nhận nhập kho các đơn tương ứng."
                        actionText="Xem đơn hôm nay"
                        onAction={() => handleSelectDatePreset("today")}
                      />
                    </td>
                  </tr>
                </tbody>
              ) : loading ? (
                <TableSkeleton rows={pageSize} cols={8} />
              ) : !list || list.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={8} className="p-8">
                      <EmptyState
                        icon={DocumentCheckIcon}
                        title={
                          scopeFilter === "PENDING"
                            ? "Hiện không có đơn hàng nào đang chờ nhập kho"
                            : "Không tìm thấy đơn nhập hàng phù hợp"
                        }
                        description={
                          scopeFilter === "PENDING"
                            ? "Bạn có thể tạo phiếu nhập mới ở mục 'Đơn Nhập Hàng' hoặc xem lại lịch sử đơn đã nhập kho."
                            : "Hãy thử thay đổi điều kiện lọc hoặc đặt lại bộ lọc."
                        }
                        actionText={
                          scopeFilter === "PENDING" && stats.confirmedCount > 0
                            ? "Xem tất cả đơn nhập"
                            : "Đặt lại bộ lọc"
                        }
                        onAction={handleResetFilters}
                      />
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody className="divide-y divide-border">
                  {list.map((order) => {
                    const orderDetail = details[order.id];
                    const rawStatus = (order.status || "").toUpperCase();
                    const isImported = rawStatus === "IMPORTED";
                    const isCancelled = rawStatus === "CANCELLED";
                    const isFinalized = isImported || isCancelled;
                    const isExpanded = expandedOrderId === order.id;

                    const totalQty = order.totalQuantity || 1;
                    const receivedQty = order.totalReceivedQuantity ?? 0;
                    const confirmedQty = order.totalConfirmedQuantity ?? 0;
                    const progressQty = isFinalized ? confirmedQty : receivedQty;
                    const percentProgress = Math.min(
                      Math.round((progressQty / totalQty) * 100),
                      100
                    );
                    const actualAmount = order.actualTotalPrice ?? (isCancelled ? 0 : order.totalPrice);

                    return (
                      <Fragment key={order.id}>
                        {/* MAIN ROW */}
                        <tr
                          className={`transition-colors ${!isFinalized
                              ? "hover:bg-amber-50/20 dark:hover:bg-slate-800/40"
                              : "hover:bg-emerald-50/20 dark:hover:bg-slate-800/40"
                            }`}
                        >
                          {/* Mã đơn */}
                          <td className="py-3.5 px-5">
                            <button
                              type="button"
                              onClick={() => handleExpand(order.id)}
                              className={`font-mono text-xs font-bold px-2 py-0.5 rounded border hover:underline flex items-center gap-1.5 transition ${isFinalized
                                  ? "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50"
                                  : "text-brand-600 dark:text-accent-400 bg-brand-50 dark:bg-brand-950/40 border-brand-200 dark:border-brand-900/50"
                                }`}
                              title={
                                isFinalized
                                  ? "Bấm để xem chi tiết sản phẩm đã nhập kho"
                                  : "Bấm để kiểm đếm SL thực nhận"
                              }
                            >
                              <span
                                className={`transform transition-transform duration-200 ${isExpanded ? "rotate-90" : ""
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

                          {/* Tiến độ kiểm nhận / Vào kho */}
                          <td className="py-3.5 px-5">
                            <div className="flex flex-col gap-1 max-w-[165px]">
                              <div className="text-xs font-bold text-content-primary">
                                {isFinalized ? (
                                  <>
                                    <span>{order.totalQuantity}</span> đặt /{" "}
                                    <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                                      {confirmedQty} vào kho
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <span>{order.totalQuantity}</span> đặt /{" "}
                                    <span className="text-brand-600 dark:text-accent-400 font-extrabold">
                                      {receivedQty} thực nhận
                                    </span>
                                  </>
                                )}
                              </div>
                              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${isImported
                                      ? "bg-emerald-500"
                                      : isCancelled
                                        ? "bg-red-500"
                                        : "bg-brand-500"
                                    }`}
                                  style={{ width: `${percentProgress}%` }}
                                />
                              </div>
                            </div>
                          </td>

                          {/* Tổng tiền */}
                          <td className="py-3.5 px-5">
                            {isFinalized ? (
                              <>
                                <div className="text-xs font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
                                  {Number(actualAmount || 0).toLocaleString()} đ
                                </div>
                                {Number(actualAmount || 0) !== Number(order.totalPrice || 0) && (
                                  <div className="text-[10px] text-content-muted">
                                    Đặt: {Number(order.totalPrice || 0).toLocaleString()} đ
                                  </div>
                                )}
                              </>
                            ) : (
                              <div className="text-xs font-black text-content-primary tracking-tight">
                                {Number(order.totalPrice || 0).toLocaleString()} đ
                              </div>
                            )}
                          </td>

                          {/* Ngày cập nhật / Tạo */}
                          <td className="py-3.5 px-5">
                            <div className="text-xs text-content-primary font-medium">
                              {formatDate(order.importUpdateDate || order.importDate)}
                            </div>
                            <div className="text-[10px] text-content-muted">
                              Tạo: {formatDate(order.importDate)}
                            </div>
                            {order.overdue && !isFinalized && (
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
                            <StatusBadge status={order.status} />
                          </td>

                          {/* Ghi chú */}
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
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {!isFinalized ? (
                                <>
                                  <Button
                                    size="sm"
                                    color={order.overdue && receivedQty === 0 ? "amber" : "emerald"}
                                    onClick={() => handleConfirm(order)}
                                    className={`px-3 py-1.5 text-xs font-bold rounded-xl normal-case shadow-xs ${order.overdue && receivedQty === 0
                                        ? "bg-amber-600 hover:bg-amber-700"
                                        : "bg-emerald-600 hover:bg-emerald-700"
                                      }`}
                                    title={
                                      order.overdue && receivedQty === 0
                                        ? "Đơn quá hạn 3 ngày - NCC không giao, chốt SL nhận = 0"
                                        : "Xác nhận nhập kho & cập nhật tồn kho / giá vốn"
                                    }
                                  >
                                    {order.overdue && receivedQty === 0 ? "Chốt quá hạn" : "Nhập kho"}
                                  </Button>

                                  {rawStatus !== "PARTIALLY_IMPORTED" && (
                                    <button
                                      type="button"
                                      onClick={() => handleCancel(order.id)}
                                      className="px-2.5 py-1.5 text-xs font-semibold text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-xl transition border border-amber-200 dark:border-amber-900/40"
                                    >
                                      Hủy
                                    </button>
                                  )}
                                </>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outlined"
                                  onClick={() => handleExpand(order.id)}
                                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-xl normal-case border-border text-content-primary hover:bg-canvas-subtle shadow-2xs"
                                >
                                  <EyeIcon className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>{isExpanded ? "Đóng" : "Chi tiết"}</span>
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>

                        {/* DETAIL ACCORDION ROW */}
                        {isExpanded && (
                          <tr>
                            <td
                              colSpan={8}
                              className={`p-4 border-b border-border ${isFinalized
                                  ? "bg-emerald-50/10 dark:bg-emerald-950/10"
                                  : "bg-brand-50/20 dark:bg-brand-950/20"
                                }`}
                            >
                              {detailLoading[order.id] ? (
                                <div className="flex items-center gap-2.5 py-4 px-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                  <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                                  <span>Đang tải danh sách mặt hàng...</span>
                                </div>
                              ) : !orderDetail ? null : (
                                <ImportOrderDetailPanel
                                  orderId={order.id}
                                  detailPage={orderDetail}
                                  orderStatus={rawStatus}
                                  editable={!isFinalized}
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

export default ConfirmedImportOrders;

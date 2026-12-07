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
  previewAutoReorder,
  runAutoReorder,
  approveAndSendImportOrder,
  updateImportOrder,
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
import AutoReorderModal from "@/components/importOrder/AutoReorderModal";
import ApproveSendOrderModal from "@/components/importOrder/ApproveSendOrderModal";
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
  SparklesIcon,
  ClipboardDocumentCheckIcon,
} from "@heroicons/react/24/solid";

export function ImportOrders() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [detailLoading, setDetailLoading] = useState({});
  const {
    list,
    loading,
    page,
    totalPages,
    totalElements,
    details,
    summary,
    autoReorderPreview,
    autoReorderLoading,
    autoReorderRunning,
  } = useSelector((state) => state.importOrder);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const suppliers = useSelector((state) => state.supplier.list);
  const [status, setStatus] = useState("");
  const [exporting, setExporting] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [autoModalOpen, setAutoModalOpen] = useState(false);
  const [approveModal, setApproveModal] = useState({
    open: false,
    order: null,
    sendEmail: false,
    submitting: false,
  });
  const [exportingPoId, setExportingPoId] = useState(null);
  const pageSize = 10;

  const [confirmConfig, setConfirmConfig] = useState({
    open: false,
    title: "",
    message: "",
    confirmColor: "blue",
    confirmText: "Xác nhận",
    onConfirm: async () => {},
  });

  const canLoadList = Boolean(fromDate || toDate || status === "DRAFT");

  const refreshListAndSummary = (targetPage = page + 1) => {
    dispatch(fetchImportOrderSummary());
    if (!fromDate && !toDate && status !== "DRAFT") {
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
    if (!canLoadList) {
      dispatch(showAlert({ message: "Vui lòng chọn Từ ngày, Đến ngày hoặc trạng thái Bản nháp (Draft) trước khi lọc.", type: "amber" }));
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
        autoDraft: summary.autoDraftCount ?? 0,
        overdue: summary.overdueCount ?? 0,
      };
    }
    if (!list || list.length === 0) {
      return { total: totalElements || 0, receiving: 0, draft: 0, autoDraft: 0, overdue: 0 };
    }
    const receiving = list.filter(
      (o) =>
        (o.status || "").toUpperCase() === "RECEIVING" ||
        (o.status || "").toUpperCase() === "PARTIALLY_IMPORTED"
    ).length;
    const draft = list.filter((o) => (o.status || "").toUpperCase() === "DRAFT").length;
    const autoDraft = list.filter(
      (o) => (o.status || "").toUpperCase() === "DRAFT" && Boolean(o.autoGenerated)
    ).length;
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
      autoDraft,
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

  const handleOpenAutoReorderModal = () => {
    setAutoModalOpen(true);
    dispatch(previewAutoReorder());
  };

  const handleRunAutoReorder = async () => {
    try {
      const res = await dispatch(runAutoReorder()).unwrap();
      setAutoModalOpen(false);
      const created = res?.createdOrdersCount || 0;
      const updated = res?.updatedOrdersCount || 0;
      const count = res?.triggeredProductsCount || 0;
      dispatch(
        showAlert({
          message:
            count > 0
              ? `Đã đề xuất nhập ${count} mặt hàng (${created} phiếu mới, ${updated} phiếu cập nhật).`
              : "Không có mặt hàng mới cần tạo phiếu nhập tự động.",
          type: count > 0 ? "green" : "blue",
        })
      );
      setFromDate("");
      setToDate("");
      setStatus("DRAFT");
      dispatch(fetchImportOrderSummary());
    } catch (e) {
      dispatch(
        showAlert({
          message: extractImportOrderError(e, "Không thể chạy đề xuất nhập hàng tự động"),
          type: "red",
        })
      );
    }
  };

  const handleOpenApproveModal = (order) => {
    setApproveModal({
      open: true,
      order,
      sendEmail: Boolean(order?.supplierEmail),
      submitting: false,
    });
  };

  const handleSaveDraftOnly = async (orderId, draftPayload) => {
    try {
      setApproveModal((prev) => ({ ...prev, submitting: true }));
      await dispatch(updateImportOrder({ orderId, payload: draftPayload })).unwrap();
      setApproveModal({ open: false, order: null, sendEmail: false, submitting: false });
      dispatch(
        showAlert({
          message: "Đã lưu thay đổi số lượng vào phiếu nháp!",
          type: "green",
        })
      );
      refreshListAndSummary(1);
    } catch (e) {
      setApproveModal((prev) => ({ ...prev, submitting: false }));
      dispatch(
        showAlert({
          message: extractImportOrderError(e, "Không thể cập nhật số lượng phiếu nháp"),
          type: "red",
        })
      );
    }
  };

  const handleConfirmApprove = async (orderId, draftPayload, isDirty, shouldSendEmail) => {
    if (!orderId) return;
    try {
      setApproveModal((prev) => ({ ...prev, submitting: true }));
      if (isDirty && draftPayload) {
        await dispatch(updateImportOrder({ orderId, payload: draftPayload })).unwrap();
      }
      await dispatch(
        approveAndSendImportOrder({
          orderId,
          sendEmail: Boolean(shouldSendEmail),
        })
      ).unwrap();
      setApproveModal({ open: false, order: null, sendEmail: false, submitting: false });
      dispatch(
        showAlert({
          message: shouldSendEmail
            ? "Đã lưu kiểm tra, duyệt đơn và gửi email bảng kê đặt hàng cho nhà cung cấp!"
            : "Đã lưu kiểm tra và duyệt đơn đặt hàng sang trạng thái Đang nhận hàng!",
          type: "green",
        })
      );
      refreshListAndSummary(1);
    } catch (e) {
      setApproveModal((prev) => ({ ...prev, submitting: false }));
      dispatch(
        showAlert({
          message: extractImportOrderError(e, "Không thể duyệt/gửi đơn đặt hàng"),
          type: "red",
        })
      );
    }
  };

  const handleExportSinglePO = async (orderId) => {
    try {
      setExportingPoId(orderId);
      const res = await importOrderAPI.exportSinglePurchaseOrder(orderId);
      const shortId = orderId ? orderId.substring(0, 8).toUpperCase() : "PO";
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `purchase-order-${shortId}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      dispatch(
        showAlert({
          message: extractImportOrderError(e, "Không thể tải file PO Excel"),
          type: "red",
        })
      );
    } finally {
      setExportingPoId(null);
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
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              size="sm"
              variant="outlined"
              color="amber"
              className="flex items-center gap-1.5 normal-case text-xs font-bold rounded-xl border-brand-300 dark:border-brand-700 bg-brand-50/70 dark:bg-brand-950/30 text-brand-700 dark:text-accent-300 px-3.5 py-2 shadow-xs"
              onClick={handleOpenAutoReorderModal}
            >
              <SparklesIcon className="w-4 h-4" />
              <span>Đề xuất nhập tự động</span>
            </Button>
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
              className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white normal-case text-xs font-semibold rounded-xl h-10 px-4 transition-colors"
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

      {/* AUTO-GENERATED DRAFTS BANNER */}
      {orderStats.autoDraft > 0 && status !== "DRAFT" && (
        <div className="rounded-xl border border-brand-200 dark:border-brand-700/60 bg-brand-50/70 dark:bg-brand-950/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <SparklesIcon className="w-5 h-5 text-brand-600 dark:text-accent-400 shrink-0" />
            <div className="text-xs sm:text-sm text-content-primary">
              Hệ thống đang có{" "}
              <strong className="font-black text-brand-700 dark:text-accent-300">
                {orderStats.autoDraft} phiếu nháp tự động
              </strong>{" "}
              chờ bạn duyệt và gửi đặt hàng nhà cung cấp.
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => {
              setFromDate("");
              setToDate("");
              setStatus("DRAFT");
            }}
            className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold normal-case rounded-xl px-3.5 py-2"
          >
            Xem ngay phiếu nháp
          </Button>
        </div>
      )}

      {/* FILTER & DATA CARD */}
      <Card className="border border-border bg-surface rounded-xl overflow-hidden shadow-none">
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
                      className="py-3 px-5 text-xs font-semibold text-content-secondary"
                    >
                      {el}
                    </th>
                  ))}
                </tr>
              </thead>

              {!canLoadList ? (
                <tbody>
                  <tr>
                    <td colSpan={7} className="p-8">
                      <EmptyState
                        icon={CalendarDaysIcon}
                        title="Vui lòng chọn ngày hoặc xem phiếu nháp để hiển thị đơn"
                        description="Chọn Từ ngày / Đến ngày (hoặc bấm Xem đơn hôm nay / Xem toàn bộ phiếu nháp chờ duyệt)."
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
                                className="inline-block mt-1 text-xs bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 font-medium px-2 py-0.5 rounded border border-red-200 dark:border-red-900/60"
                                title={`Đơn hàng đã quá hạn 3 ngày (${order.daysSinceOrder} ngày kể từ ngày đặt)`}
                              >
                                Quá hạn {order.daysSinceOrder} ngày
                              </span>
                            )}
                          </td>

                          {/* Trạng thái */}
                          <td className="py-3.5 px-5">
                            <div className="flex flex-col gap-1 items-start">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <StatusBadge status={order.status} />
                                {order.autoGenerated && (
                                  <span
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-accent-300 border border-brand-200 dark:border-brand-800"
                                    title="Phiếu nháp do hệ thống tự động tạo khi tồn kho chạm ngưỡng"
                                  >
                                    <SparklesIcon className="w-3 h-3" />
                                    Tự động
                                  </span>
                                )}
                              </div>
                              {order.supplierSentAt && (
                                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                  Đã gửi email: {order.supplierSentTo || "NCC"}
                                </span>
                              )}
                              {order.note && (
                                <span
                                  className="text-xs text-content-secondary italic max-w-[160px] truncate"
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

                              {/* Nút Kiểm tra SL & Duyệt Đặt NCC (chuyển DRAFT -> RECEIVING) */}
                              {rawStatus === "DRAFT" && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenApproveModal(order)}
                                  className="px-2.5 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 rounded-xl transition border border-emerald-200 dark:border-emerald-800 inline-flex items-center gap-1 cursor-pointer"
                                  title="Kiểm tra, sửa số lượng đặt hàng và duyệt gửi nhà cung cấp"
                                >
                                  <ClipboardDocumentCheckIcon className="w-3.5 h-3.5" />
                                  <span>Kiểm tra &amp; Duyệt</span>
                                </button>
                              )}

                              {/* Tải PO Excel chi tiết từng đơn */}
                              {!isCancelled && (
                                <button
                                  type="button"
                                  onClick={() => handleExportSinglePO(order.id)}
                                  disabled={exportingPoId === order.id}
                                  className="px-2 py-1.5 text-xs font-semibold text-content-secondary hover:text-brand-600 hover:bg-canvas-subtle rounded-xl transition border border-border inline-flex items-center gap-1 cursor-pointer"
                                  title="Tải file Excel đơn đặt hàng gửi NCC"
                                >
                                  <ArrowDownTrayIcon className="w-3.5 h-3.5" />
                                  <span>{exportingPoId === order.id ? "..." : "PO"}</span>
                                </button>
                              )}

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

      {/* Auto-Reorder Preview & Create Modal */}
      <AutoReorderModal
        open={autoModalOpen}
        loading={autoReorderLoading}
        running={autoReorderRunning}
        suggestions={autoReorderPreview}
        onClose={() => setAutoModalOpen(false)}
        onRunAutoReorder={handleRunAutoReorder}
        onGoToProducts={() => {
          setAutoModalOpen(false);
          navigate("/dashboard/products");
        }}
      />

      {/* Approve & Send PO Email Modal */}
      <ApproveSendOrderModal
        open={approveModal.open}
        order={approveModal.order}
        sendEmail={approveModal.sendEmail}
        submitting={approveModal.submitting}
        onSendEmailChange={(val) =>
          setApproveModal((prev) => ({ ...prev, sendEmail: val }))
        }
        onSaveDraft={handleSaveDraftOnly}
        onConfirm={handleConfirmApprove}
        onClose={() =>
          setApproveModal({
            open: false,
            order: null,
            sendEmail: false,
            submitting: false,
          })
        }
      />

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

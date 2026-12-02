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
  confirmImportOrder,
  cancelImportOrder,
  deleteImportOrder,
  fetchImportOrderDetails,
  updateReceivedQuantity,
} from "@/features/importOrder/importOrderThunks";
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
import Pagination from "@/utils/Pagination";
import {
  TruckIcon,
  ArrowDownTrayIcon,
  PlusIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  ArrowPathIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  DocumentCheckIcon,
} from "@heroicons/react/24/solid";

export function ImportOrders() {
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

  const [confirmConfig, setConfirmConfig] = useState({
    open: false,
    title: "",
    message: "",
    confirmColor: "blue",
    confirmText: "Xác nhận",
    onConfirm: () => {},
  });

  // Load danh sách đơn nhập đang xử lý (scope: PENDING)
  useEffect(() => {
    dispatch(
      fetchImportOrders({
        page: 1,
        size: pageSize,
        scope: "PENDING",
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

  // Quick stats calculation cho đơn đang xử lý
  const orderStats = useMemo(() => {
    if (!list || list.length === 0) {
      return { total: totalElements || 0, receiving: 0, draft: 0, overdue: 0 };
    }
    const receiving = list.filter(
      (o) =>
        (o.status || "").toUpperCase() === "RECEIVING" ||
        (o.status || "").toUpperCase() === "PARTIALLY_IMPORTED"
    ).length;
    const draft = list.filter(
      (o) => (o.status || "").toUpperCase() === "DRAFT"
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
      overdue,
    };
  }, [list, totalElements]);

  const handlePageChange = (newPage) => {
    dispatch(
      fetchImportOrders({
        page: newPage,
        size: pageSize,
        scope: "PENDING",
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
    dispatch(fetchImportOrders({ page: 1, size: pageSize, scope: "PENDING" }));
  };

  const handleConfirm = (order) => {
    const isOverdue = order.overdue;
    const totalReceived = order.totalReceivedQuantity || 0;

    if (isOverdue && totalReceived === 0) {
      setConfirmConfig({
        open: true,
        title: "Xác nhận chốt đơn quá hạn",
        message: `Đơn hàng này đã quá 3 ngày từ ngày đặt (đã qua ${order.daysSinceOrder} ngày).\nNhà cung cấp không giao hàng (SL nhận = 0).\n\nTheo quy định, hệ thống sẽ xác nhận hoàn tất đơn với số lượng nhập kho = 0.\nBạn có chắc chắn muốn xác nhận chốt đơn không?`,
        confirmColor: "blue",
        confirmText: "Xác nhận chốt đơn",
        onConfirm: async () => {
          await dispatch(confirmImportOrder(order.id)).unwrap();
          dispatch(
            showAlert({
              message: "Đã chốt đơn quá hạn! Đơn đã được chuyển sang mục 'Xác Nhận Đơn Hàng'.",
              type: "green",
            })
          );
          dispatch(
            fetchImportOrders({
              page: 1,
              size: pageSize,
              scope: "PENDING",
              fromDate: fromDate || undefined,
              toDate: toDate || undefined,
              supplierName: supplierName || undefined,
              status: status || undefined,
            })
          );
        },
      });
      return;
    }

    if (isOverdue && totalReceived < order.totalQuantity) {
      setConfirmConfig({
        open: true,
        title: "Xác nhận chốt đơn nhận một phần",
        message: `Đơn hàng này đã quá 3 ngày (đã qua ${order.daysSinceOrder} ngày) và chỉ nhận được một phần (${totalReceived}/${order.totalQuantity}).\n\nTheo quy định, phần thiếu coi như NCC không giao. Hệ thống sẽ nhập ${totalReceived} sản phẩm vào kho và chốt hoàn thành đơn.\nBạn có chắc chắn muốn xác nhận?`,
        confirmColor: "blue",
        confirmText: "Xác nhận nhập kho",
        onConfirm: async () => {
          await dispatch(confirmImportOrder(order.id)).unwrap();
          dispatch(
            showAlert({
              message: "Đã xác nhận nhập kho thành công! Đơn đã được chuyển sang mục 'Xác Nhận Đơn Hàng'.",
              type: "green",
            })
          );
          dispatch(
            fetchImportOrders({
              page: 1,
              size: pageSize,
              scope: "PENDING",
              fromDate: fromDate || undefined,
              toDate: toDate || undefined,
              supplierName: supplierName || undefined,
              status: status || undefined,
            })
          );
        },
      });
      return;
    }

    setConfirmConfig({
      open: true,
      title: "Xác nhận nhập kho",
      message: "Xác nhận nhập số lượng thực nhận vào kho và cập nhật tồn kho/giá vốn? Đơn sau khi nhập kho sẽ chuyển sang mục 'Xác Nhận Đơn Hàng'.",
      confirmColor: "blue",
      confirmText: "Xác nhận nhập kho",
      onConfirm: async () => {
        await dispatch(confirmImportOrder(order.id)).unwrap();
        dispatch(
          showAlert({
            message: "Nhập kho thành công! Đơn hàng đã chuyển sang mục 'Xác Nhận Đơn Hàng'.",
            type: "green",
          })
        );
        dispatch(
          fetchImportOrders({
            page: 1,
            size: pageSize,
            scope: "PENDING",
            fromDate: fromDate || undefined,
            toDate: toDate || undefined,
            supplierName: supplierName || undefined,
            status: status || undefined,
          })
        );
      },
    });
  };

  const handleCancel = (id) => {
    setConfirmConfig({
      open: true,
      title: "Hủy phiếu nhập hàng",
      message: "Bạn có chắc chắn muốn hủy phiếu nhập hàng này không?",
      confirmColor: "amber",
      confirmText: "Hủy phiếu",
      onConfirm: async () => {
        await dispatch(cancelImportOrder(id)).unwrap();
        dispatch(
          showAlert({
            message: "Đã hủy phiếu nhập hàng thành công!",
            type: "amber",
          })
        );
        dispatch(
          fetchImportOrders({
            page: 1,
            size: pageSize,
            scope: "PENDING",
            fromDate: fromDate || undefined,
            toDate: toDate || undefined,
            supplierName: supplierName || undefined,
            status: status || undefined,
          })
        );
      },
    });
  };

  const handleDelete = (id) => {
    setConfirmConfig({
      open: true,
      title: "Xóa phiếu nháp",
      message: "Bạn có chắc muốn xóa hẳn phiếu nháp này khỏi hệ thống?",
      confirmColor: "red",
      confirmText: "Xóa phiếu",
      onConfirm: async () => {
        await dispatch(deleteImportOrder(id)).unwrap();
        dispatch(
          showAlert({
            message: "Đã xóa phiếu nháp thành công!",
            type: "green",
          })
        );
        dispatch(
          fetchImportOrders({
            page: 1,
            size: pageSize,
            scope: "PENDING",
            fromDate: fromDate || undefined,
            toDate: toDate || undefined,
            supplierName: supplierName || undefined,
            status: status || undefined,
          })
        );
      },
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
      await dispatch(fetchImportOrderDetails({ orderId: id }));
      setDetailLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleExportExcel = async () => {
    try {
      setExporting(true);
      const res = await importOrderAPI.exportExcel();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `import-orders-${getLocalDateStr()}.xlsx`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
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
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-brand-500/10 text-brand-600 dark:text-accent-400 border border-brand-500/30 transition shadow-xs"
        >
          <TruckIcon className="w-4 h-4 text-brand-600 dark:text-accent-400" />
          <span>Đơn Nhập Hàng (Chờ nhận & Kiểm đếm)</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-brand-600 text-white font-black">
            {orderStats.total}
          </span>
        </button>

        <button
          onClick={() => navigate("/dashboard/confirmed-import-orders")}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-content-secondary hover:text-content-primary hover:bg-canvas-subtle transition"
        >
          <DocumentCheckIcon className="w-4 h-4 text-emerald-500" />
          <span>Xác Nhận Đơn Hàng (Đã nhập kho)</span>
        </button>
      </div>

      {/* PAGE HEADER */}
      <PageHeader
        icon={TruckIcon}
        title="Quản Lý Đơn Nhập Hàng"
        subtitle="Theo dõi quy trình nhập kho từ nhà cung cấp, kiểm đếm thực nhận và chốt nhập kho"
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
              <span>+ Tạo phiếu nhập</span>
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
              <option value="">Tất cả trạng thái đang chờ</option>
              <option value="DRAFT">Bản nháp (Draft)</option>
              <option value="RECEIVING">Đang nhận hàng</option>
              <option value="PARTIALLY_IMPORTED">Nhập một phần</option>
            </select>
          </div>

          <Button
            size="sm"
            className="h-10 px-4 flex items-center gap-1.5 font-bold text-xs bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-sm"
            onClick={() =>
              dispatch(
                fetchImportOrders({
                  page: 1,
                  size: pageSize,
                  scope: "PENDING",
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

              {loading ? (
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
                            <div className="flex items-center gap-1.5">
                              {/* Nút Nhập kho */}
                              {!isImported && !isCancelled && (
                                <Button
                                  size="sm"
                                  color={
                                    order.overdue && (!order.totalReceivedQuantity || order.totalReceivedQuantity === 0)
                                      ? "amber"
                                      : "emerald"
                                  }
                                  onClick={() => handleConfirm(order)}
                                  className={`px-3 py-1.5 text-xs font-bold rounded-xl normal-case shadow-xs ${
                                    order.overdue && (!order.totalReceivedQuantity || order.totalReceivedQuantity === 0)
                                      ? "bg-amber-600 hover:bg-amber-700"
                                      : "bg-emerald-600 hover:bg-emerald-700"
                                  }`}
                                  title={
                                    order.overdue && (!order.totalReceivedQuantity || order.totalReceivedQuantity === 0)
                                      ? "Đơn quá hạn 3 ngày - NCC không giao, chốt số lượng nhận = 0"
                                      : "Xác nhận nhập kho thực tế"
                                  }
                                >
                                  {order.overdue && (!order.totalReceivedQuantity || order.totalReceivedQuantity === 0)
                                    ? "Chốt quá hạn"
                                    : "Nhập kho"}
                                </Button>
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

                        {/* DETAIL ACCORDION ROW */}
                        {isExpanded && (
                          <tr>
                            <td
                              colSpan={7}
                              className="bg-brand-50/20 dark:bg-brand-950/20 p-4 border-b border-border"
                            >
                              {detailLoading[order.id] ? (
                                <div className="flex items-center gap-2.5 py-4 px-2 text-xs font-bold text-brand-600 dark:text-accent-400">
                                  <div className="w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                                  <span>Đang tải chi tiết danh sách sản phẩm kiểm đếm...</span>
                                </div>
                              ) : !orderDetail ? null : (
                                <DetailTable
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

      {/* Confirm Action Dialog */}
      <ConfirmDialog
        open={confirmConfig.open}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmText={confirmConfig.confirmText}
        confirmColor={confirmConfig.confirmColor}
        onConfirm={() => {
          confirmConfig.onConfirm?.();
          setConfirmConfig((prev) => ({ ...prev, open: false }));
        }}
        onClose={() => setConfirmConfig((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}

export default ImportOrders;

function DetailTable({ orderId, detailPage, orderStatus }) {
  const dispatch = useDispatch();
  const isFinalized = orderStatus === "IMPORTED" || orderStatus === "CANCELLED";

  const [localReceived, setLocalReceived] = useState(() => {
    const map = {};
    detailPage.content.forEach((item) => {
      map[item.id] = item.receivedQuantity ?? 0;
    });
    return map;
  });

  const [editValues, setEditValues] = useState({});
  const [savingIds, setSavingIds] = useState(new Set());

  useEffect(() => {
    const map = {};
    detailPage.content.forEach((item) => {
      map[item.id] = item.receivedQuantity ?? 0;
    });
    setLocalReceived(map);
    setEditValues({});
  }, [orderId, detailPage.number]);

  const handleChange = (detailId, value) => {
    setEditValues((prev) => ({ ...prev, [detailId]: value }));
  };

  const handleSave = async (item) => {
    const rawValue = editValues[item.id];
    if (rawValue === undefined) return;

    const newValue = Number(rawValue);
    if (isNaN(newValue) || newValue < 0 || newValue > item.quantity) return;
    if (newValue === localReceived[item.id]) return;

    setLocalReceived((prev) => ({ ...prev, [item.id]: newValue }));
    setSavingIds((prev) => new Set(prev).add(item.id));

    try {
      await dispatch(
        updateReceivedQuantity({
          orderId,
          detailId: item.id,
          receivedQuantity: newValue,
        })
      ).unwrap();

      setEditValues((prev) => {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      });
    } catch (e) {
      setLocalReceived((prev) => ({
        ...prev,
        [item.id]: item.receivedQuantity ?? 0,
      }));
    } finally {
      setSavingIds((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }
  };

  const handleDetailPageChange = (newPage) => {
    dispatch(fetchImportOrderDetails({ orderId, page: newPage + 1 }));
  };

  return (
    <div className="bg-surface rounded-2xl p-4 sm:p-5 shadow-sm border border-border">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <DocumentCheckIcon className="w-5 h-5 text-brand-600 dark:text-accent-400" />
          <span className="font-bold text-sm text-content-primary">
            Danh sách mặt hàng kiểm đếm thực nhận
          </span>
        </div>
        {!isFinalized && (
          <span className="text-xs text-brand-600 dark:text-accent-400 font-medium">
            * Nhập số lượng thực nhận vào ô và click ra ngoài (hoặc Enter) để lưu
          </span>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-auto border border-border rounded-xl overflow-hidden text-left">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/80 text-content-secondary border-b border-border">
              <th className="p-3 text-xs font-bold uppercase">Sản phẩm</th>
              <th className="p-3 text-xs font-bold uppercase text-right">Giá nhập</th>
              <th className="p-3 text-xs font-bold uppercase text-center">SL Đặt</th>
              <th className="p-3 text-xs font-bold uppercase text-center">Đã vào kho</th>
              <th className="p-3 text-xs font-bold uppercase text-center">SL Thực nhận</th>
              <th className="p-3 text-xs font-bold uppercase text-right">Thành tiền</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {detailPage.content.map((item) => {
              const isSaving = savingIds.has(item.id);
              const displayValue =
                editValues[item.id] ?? localReceived[item.id] ?? 0;

              return (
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

                  <td className="p-3 text-xs text-center font-bold text-content-primary">
                    {item.quantity}
                  </td>

                  <td className="p-3 text-xs text-center font-bold text-emerald-600 dark:text-emerald-400">
                    {item.confirmedQuantity || 0}
                  </td>

                  <td className="p-3 text-xs text-center">
                    <div className="inline-flex items-center gap-1.5">
                      <input
                        type="number"
                        min="0"
                        max={item.quantity}
                        disabled={isFinalized || isSaving}
                        value={displayValue}
                        onChange={(e) => handleChange(item.id, e.target.value)}
                        onBlur={() => handleSave(item)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSave(item);
                        }}
                        className={`h-8 w-20 rounded-lg text-xs text-center font-mono font-black border transition ${
                          isSaving
                            ? "bg-amber-50 border-amber-300 dark:bg-amber-950/40 text-amber-700"
                            : "border-border"
                        } ${
                          isFinalized
                            ? "bg-canvas-subtle text-content-muted cursor-not-allowed"
                            : "bg-surface text-brand-600 dark:text-accent-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
                        }`}
                      />
                      {isSaving && (
                        <div className="w-3.5 h-3.5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                      )}
                    </div>
                  </td>

                  <td className="p-3 text-xs text-right font-black text-emerald-600 dark:text-emerald-400">
                    {(
                      item.lineTotal || item.importPrice * item.quantity
                    )?.toLocaleString()} đ
                  </td>
                </tr>
              );
            })}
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
                  ? "bg-brand-600 text-white shadow-xs"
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

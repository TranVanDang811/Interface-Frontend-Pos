import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Card, Typography } from "@material-tailwind/react";
import {
  ArrowLeftIcon,
  BanknotesIcon,
  PrinterIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ClockIcon,
  UserIcon,
  BuildingStorefrontIcon,
  CalculatorIcon,
  InformationCircleIcon,
  PlusIcon,
  MinusIcon,
} from "@heroicons/react/24/solid";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { closeShift, exportShiftReport, fetchCurrentShift } from "@/features/shift/shiftThunks";
import { showAlert } from "@/features/alert/alertSlice";
import { logout } from "@/features/auth/authThunks";
import { getErrorMessage } from "@/services/apiErrorHandler";
import ThermalInvoiceModal from "@/components/pos/ThermalInvoiceModal";
import ThermalReceipt from "@/components/pos/ThermalReceipt";

// Danh sách mệnh giá tiền mặt VND với màu sắc đặc trưng của từng loại polymer
const denominations = [
  { label: "500,000", value: 500000, key: "note500k", color: "bg-cyan-50 dark:bg-cyan-950/30 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800" },
  { label: "200,000", value: 200000, key: "note200k", color: "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800" },
  { label: "100,000", value: 100000, key: "note100k", color: "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800" },
  { label: "50,000", value: 50000, key: "note50k", color: "bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800" },
  { label: "20,000", value: 20000, key: "note20k", color: "bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800" },
  { label: "10,000", value: 10000, key: "note10k", color: "bg-yellow-50 dark:bg-yellow-950/30 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800" },
  { label: "5,000", value: 5000, key: "note5k", color: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700" },
  { label: "2,000", value: 2000, key: "note2k", color: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700" },
  { label: "1,000", value: 1000, key: "note1k", color: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700" },
];

const INITIAL_CASH_STATE = {
  note500k: 0,
  note200k: 0,
  note100k: 0,
  note50k: 0,
  note20k: 0,
  note10k: 0,
  note5k: 0,
  note2k: 0,
  note1k: 0,
};

export default function SettlementPos() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const currentShift = useSelector((state) => state.shift?.currentShift);
  const authUser = useSelector((state) => state.auth?.user);
  const currentUser = useSelector((state) => state.user?.currentUser);
  const activeUser = currentUser || authUser;
  const userRoles =
    activeUser?.roles?.map((r) => (typeof r === "string" ? r : r.name)?.replace(/^ROLE_/, "").toUpperCase()) || [];
  const isManagerOrAdmin = userRoles.some((role) => role === "ADMIN" || role === "MANAGE");

  const [cash, setCash] = useState(INITIAL_CASH_STATE);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modal, setModal] = useState({
    open: false,
    htmlContent: "",
  });

  // Tải thông tin ca hiện tại khi vào trang
  useEffect(() => {
    dispatch(fetchCurrentShift());
  }, [dispatch]);

  // 👉 Tính tổng số tiền đã kiểm đếm
  const totalAmount = useMemo(() => {
    return denominations.reduce((sum, item) => {
      return sum + (cash[item.key] || 0) * item.value;
    }, 0);
  }, [cash]);

  // 👉 Tính tổng số tờ tiền
  const totalBills = useMemo(() => {
    return denominations.reduce((sum, item) => {
      return sum + (cash[item.key] || 0);
    }, 0);
  }, [cash]);

  // Tiền mở ca
  const openingCash = Number(currentShift?.openingCash || 0);

  // Tiền nộp két dự kiến (Tiền đếm - Tiền đầu ca)
  const depositDifference = totalAmount - openingCash;

  // 👉 Cập nhật số tờ theo mệnh giá
  const handleChange = (key, value) => {
    const num = Math.max(0, parseInt(value, 10) || 0);
    setCash((prev) => ({
      ...prev,
      [key]: num,
    }));
  };

  // 👉 Tăng / giảm nhanh số lượng tờ
  const handleStep = (key, delta) => {
    setCash((prev) => ({
      ...prev,
      [key]: Math.max(0, (prev[key] || 0) + delta),
    }));
  };

  // 👉 Đặt lại toàn bộ số đếm về 0
  const handleReset = () => {
    setCash(INITIAL_CASH_STATE);
  };

  // 👉 Submit đóng ca
  const handleSubmit = useCallback(async () => {
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      const payload = {
        ...cash,
        terminalId:
          currentShift?.terminalId ||
          sessionStorage.getItem("pos_terminal_id") ||
          localStorage.getItem("pos_terminal_id") ||
          "POS_1",
        totalCash: totalAmount,
        note: note ? note.trim() : undefined,
      };

      const res = await dispatch(closeShift(payload)).unwrap();

      if (!res || !res.shiftCode) {
        throw new Error("Không tìm thấy mã ca làm việc hợp lệ để đóng");
      }

      dispatch(
        showAlert({
          type: "green",
          message: "Đóng ca & kết toán tiền mặt thành công",
        })
      );

      const shiftCode = res.shiftCode;
      const html = await dispatch(exportShiftReport(shiftCode)).unwrap();

      setModal({
        open: true,
        htmlContent: html,
      });
    } catch (err) {
      console.error("Close shift error:", err);
      let message = "Đóng ca thất bại";

      if (typeof err === "string") {
        message = err;
      } else if (err?.message) {
        message = err.message;
      } else if (err?.response?.data?.message) {
        message = err.response.data.message;
      }

      if (message.toLowerCase().includes("shift") || message.includes("ca")) {
        message = "Hiện tại không có ca làm việc nào đang mở";
      }

      dispatch(
        showAlert({
          type: "red",
          message,
        })
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [cash, currentShift, totalAmount, note, isSubmitting, dispatch]);

  // Hỗ trợ phím tắt bàn phím
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (modal.open) {
        if (e.key === "Escape") {
          handleCloseModal();
        }
        return;
      }

      if (e.key === "F4") {
        e.preventDefault();
        handleSubmit();
      } else if (e.key === "F7") {
        e.preventDefault();
        handleReset();
      } else if (e.key === "Escape") {
        e.preventDefault();
        navigate("/pos");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modal.open, handleSubmit, navigate]);

  // Khóa scroll khi mở modal
  useEffect(() => {
    if (modal.open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [modal.open]);

  const handlePrint = () => {
    const w = window.open("", "", "width=350,height=650");
    if (w) {
      w.document.write(`
        <html>
          <head>
            <title>Phiếu kết toán ca - Đẳng Cấp Coffee</title>
            <style>
              body { font-family: 'Courier New', monospace; margin: 0; padding: 10px; font-size: 12px; }
            </style>
          </head>
          <body>${modal.htmlContent}</body>
        </html>
      `);
      w.document.close();
      w.focus();
      w.print();
      w.close();
    }
  };

  const handleCloseModal = async () => {
    setModal({ open: false, htmlContent: "" });
    await dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-canvas text-content-primary p-3 sm:p-5 lg:p-7 select-none">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* TOP BAR / BREADCRUMB */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface p-4 rounded-2xl border border-border shadow-xs">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <button
              onClick={() => navigate("/pos")}
              className="h-11 px-4 rounded-xl bg-surface-elevated dark:bg-[#382D25] hover:bg-canvas-subtle border-2 border-border-strong text-content-primary transition cursor-pointer flex items-center gap-2 text-sm font-extrabold flex-shrink-0 active:scale-95"
              title="Quay lại POS (Esc)"
            >
              <ArrowLeftIcon className="w-5 h-5" />
              <span className="hidden sm:inline">Quay lại POS</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                  <BanknotesIcon className="w-5 h-5" />
                </span>
                <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-content-primary flex flex-wrap items-center gap-2">
                  Kiểm Tiền & Kết Toán Ca
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${(currentShift?.terminalId || sessionStorage.getItem("pos_terminal_id") || "").includes("POS_2")
                    ? "bg-purple-500/10 text-purple-600 border border-purple-500/20"
                    : "bg-blue-500/10 text-blue-600 border border-blue-500/20"
                    }`}>
                    {(currentShift?.terminalId || sessionStorage.getItem("pos_terminal_id") || "POS_1") === "POS_2" ? "POS 2" : "POS 1"}
                  </span>
                </h1>
              </div>
              <p className="text-xs text-content-secondary mt-0.5">
                Kiểm đếm các mệnh giá tiền mặt thực tế trong két để đối soát và đóng ca
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center flex-shrink-0">
            <button
              type="button"
              disabled={!isManagerOrAdmin}
              onClick={() => isManagerOrAdmin && navigate("/pos/shift-history")}
              className={`h-11 px-4 rounded-xl border-2 text-sm font-bold transition flex items-center gap-2 ${
                isManagerOrAdmin
                  ? "border-border-strong bg-surface dark:bg-[#382D25] hover:bg-surface-elevated text-content-primary cursor-pointer active:scale-95"
                  : "border-border bg-canvas-subtle text-content-muted opacity-45 blur-[0.3px] cursor-not-allowed select-none"
              }`}
              title={
                isManagerOrAdmin
                  ? "Xem lịch sử các ca đã kết toán"
                  : "Chỉ tài khoản Quản lý / Admin mới xem được lịch sử kết toán ca"
              }
            >
              <ClockIcon className={`w-4 h-4 ${isManagerOrAdmin ? "text-brand-500" : "text-content-muted"}`} />
              <span>Lịch sử ca</span>
            </button>
            <button
              onClick={handleReset}
              className="h-11 px-4 rounded-xl border-2 border-border-strong bg-surface dark:bg-[#382D25] hover:bg-surface-elevated text-sm font-bold text-content-primary transition flex items-center gap-2 cursor-pointer active:scale-95"
              title="Đặt lại bảng đếm về 0 (F7)"
            >
              <ArrowPathIcon className="w-4 h-4" />
              <span>Xóa đếm (F7)</span>
            </button>
          </div>
        </div>

        {/* THÔNG TIN CA HIỆN TẠI (KPI BAR) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-surface p-3.5 rounded-2xl border border-border shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <ClockIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-content-secondary uppercase tracking-wider truncate">Mã Ca Làm Việc</p>
              <p className="text-sm font-bold text-content-primary truncate font-mono">
                {currentShift?.shiftCode || "Đang tải ca..."}
              </p>
            </div>
          </div>

          <div className="bg-surface p-3.5 rounded-2xl border border-border shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <UserIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-content-secondary uppercase tracking-wider truncate">Thu Ngân Mở Ca</p>
              <p className="text-sm font-bold text-content-primary truncate">
                {currentShift?.openedByName || "Thu ngân viên"}
              </p>
            </div>
          </div>

          <div className="bg-surface p-3.5 rounded-2xl border border-border shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <BuildingStorefrontIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-content-secondary uppercase tracking-wider truncate">Điểm Bán / Quầy</p>
              <p className="text-sm font-bold text-content-primary truncate font-mono">
                {currentShift?.terminalId || sessionStorage.getItem("pos_terminal_id") || "POS_1"}
              </p>
            </div>
          </div>

          <div className="bg-surface p-3.5 rounded-2xl border border-border shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <BanknotesIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-content-secondary uppercase tracking-wider truncate">Tiền Mở Đầu Ca</p>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 truncate font-mono">
                {openingCash.toLocaleString()} đ
              </p>
            </div>
          </div>
        </div>

        {/* MAIN GRID: BẢNG ĐẾM TIỀN (TRÁI) & TỔNG KẾT BÀN GIAO (PHẢI) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* CỘT TRÁI: BẢNG KÊ CHI TIẾT CÁC MỆNH GIÁ */}
          <div className="lg:col-span-7 xl:col-span-8 bg-surface rounded-2xl border border-border shadow-xs p-3.5 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-border">
              <div className="flex items-center gap-2">
                <CalculatorIcon className="w-5 h-5 text-brand-600" />
                <h2 className="text-sm sm:text-base font-bold text-content-primary">
                  Bảng kê số lượng theo mệnh giá
                </h2>
              </div>
              <span className="text-xs text-content-secondary">
                Đã đếm: <strong className="font-mono text-content-primary font-bold">{totalBills}</strong> tờ
              </span>
            </div>

            <div className="space-y-2.5">
              {denominations.map((item) => {
                const count = cash[item.key] || 0;
                const rowTotal = count * item.value;

                return (
                  <div
                    key={item.key}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl border transition-all ${count > 0
                      ? "bg-surface-elevated/70 border-brand-300 dark:border-brand-800 shadow-xs"
                      : "bg-surface hover:bg-surface-elevated/30 border-border"
                      }`}
                  >
                    {/* Badge mệnh giá */}
                    <div className="flex items-center justify-between sm:justify-start gap-3 sm:min-w-[140px]">
                      <span
                        className={`px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-mono font-extrabold shadow-2xs tracking-tight ${item.color}`}
                      >
                        {item.label} đ
                      </span>
                      <span className="sm:hidden font-mono font-bold text-xs text-content-primary">
                        {rowTotal > 0 ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                            {rowTotal.toLocaleString()} đ
                          </span>
                        ) : (
                          <span className="text-content-muted font-normal">0 đ</span>
                        )}
                      </span>
                    </div>

                    {/* Bộ điều khiển số lượng (+ / - / Quick chips) */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStep(item.key, -1)}
                        disabled={count <= 0}
                        className="w-11 h-11 rounded-xl bg-surface dark:bg-[#382D25] border-2 border-border-strong hover:bg-canvas-subtle disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center text-content-primary font-bold transition cursor-pointer active:scale-95"
                        title="Giảm 1 tờ"
                      >
                        <MinusIcon className="w-4 h-4" />
                      </button>

                      <input
                        type="number"
                        min="0"
                        value={count === 0 ? "" : count}
                        placeholder="0"
                        onChange={(e) => handleChange(item.key, e.target.value)}
                        className="w-20 h-11 text-center font-mono font-black text-base bg-surface dark:bg-[#191411] border-2 border-border-strong rounded-xl text-content-primary focus:outline-hidden focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition"
                      />

                      <button
                        type="button"
                        onClick={() => handleStep(item.key, 1)}
                        className="w-11 h-11 rounded-xl bg-surface dark:bg-[#382D25] border-2 border-border-strong hover:bg-canvas-subtle flex items-center justify-center text-content-primary font-bold transition cursor-pointer active:scale-95"
                        title="Tăng 1 tờ"
                      >
                        <PlusIcon className="w-4 h-4" />
                      </button>

                      {/* Quick Add Chips */}
                      <div className="flex items-center gap-1.5 ml-1">
                        {[5, 10, 20].map((inc) => (
                          <button
                            key={inc}
                            type="button"
                            onClick={() => handleStep(item.key, inc)}
                            className="h-11 px-3 text-xs sm:text-sm font-mono font-extrabold text-content-primary hover:text-brand-600 bg-surface dark:bg-[#382D25] hover:bg-brand-50 dark:hover:bg-[#46382E] rounded-xl border-2 border-border-strong transition cursor-pointer active:scale-95"
                          >
                            +{inc}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Thành tiền của dòng (Desktop/Tablet) */}
                    <div className="hidden sm:block text-right min-w-[110px] md:min-w-[130px] font-mono font-bold text-xs sm:text-sm text-content-primary">
                      {rowTotal > 0 ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                          {rowTotal.toLocaleString()} đ
                        </span>
                      ) : (
                        <span className="text-content-muted font-normal">0 đ</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CỘT PHẢI: BẢNG TỔNG HỢP KẾT TOÁN & BÀN GIAO */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-4 lg:sticky lg:top-6">
            {/* THẺ TỔNG TIỀN NỔI BẬT */}
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-5 shadow-lg shadow-emerald-700/20 relative overflow-hidden">
              <div className="absolute -right-4 -bottom-4 opacity-10 pointer-events-none">
                <BanknotesIcon className="w-36 h-36" />
              </div>

              <div className="relative z-10 space-y-2">
                <div className="flex items-center justify-between text-emerald-100 text-xs uppercase tracking-wider font-semibold">
                  <span>Tiền Thực Tế Đã Đếm</span>
                  <span className="font-mono bg-emerald-800/60 px-2 py-0.5 rounded text-[11px]">
                    {totalBills} tờ
                  </span>
                </div>

                <div className="text-2xl sm:text-3xl font-extrabold font-mono tracking-tight text-white drop-shadow-xs">
                  {totalAmount.toLocaleString()} đ
                </div>

                <div className="pt-2 border-t border-emerald-500/30 text-xs text-emerald-100 flex items-center justify-between">
                  <span>Tiền đầu ca:</span>
                  <span className="font-mono font-bold">{openingCash.toLocaleString()} đ</span>
                </div>
              </div>
            </div>

            {/* BẢNG ĐỐI SOÁT TÀI CHÍNH */}
            <div className="bg-surface rounded-2xl border border-border p-4 shadow-xs space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-content-secondary pb-2 border-b border-border">
                Đối Soát Bàn Giao Két
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-content-secondary">
                  <span>1. Tiền mặt mở ca:</span>
                  <span className="font-mono font-semibold text-content-primary">
                    {openingCash.toLocaleString()} đ
                  </span>
                </div>

                <div className="flex items-center justify-between text-content-secondary">
                  <span>2. Tiền đếm thực tế cuối ca:</span>
                  <span className="font-mono font-semibold text-content-primary">
                    {totalAmount.toLocaleString()} đ
                  </span>
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between">
                  <span className="font-semibold text-content-primary">3. Tiền nộp két (2 - 1):</span>
                  <span
                    className={`font-mono font-bold text-sm ${depositDifference >= 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-red-500"
                      }`}
                  >
                    {depositDifference > 0 ? "+" : ""}
                    {depositDifference.toLocaleString()} đ
                  </span>
                </div>
              </div>

              {/* Ghi chú bàn giao */}
              <div className="pt-2">
                <label className="block text-[11px] font-semibold text-content-secondary mb-1">
                  Ghi chú bàn giao ca (Tùy chọn)
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Nhập lý do chênh lệch hoặc dặn dò cho ca kế tiếp..."
                  className="w-full text-xs p-2.5 rounded-xl border border-border bg-surface text-content-primary placeholder:text-content-muted focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 resize-none transition"
                />
              </div>

              {/* Hướng dẫn an toàn */}
              <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 text-[11px] text-blue-800 dark:text-blue-300 flex items-start gap-2">
                <InformationCircleIcon className="w-4 h-4 shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
                <span>
                  Sau khi xác nhận đóng ca, hệ thống sẽ tự động xuất báo cáo kết toán nhiệt và đăng xuất phiên làm việc.
                </span>
              </div>

              {/* NÚT HÀNH ĐỘNG CHÍNH */}
              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmit}
                  style={{ backgroundColor: '#059669', color: '#ffffff' }}
                  className="w-full h-14 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none text-white rounded-2xl font-extrabold text-base shadow-lg shadow-emerald-700/25 transition flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <CheckCircleIcon className="w-6 h-6 text-white" />
                  <span>{isSubmitting ? "Đang xử lý kết ca..." : "Xác nhận kết ca (F4)"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/pos")}
                  className="w-full h-12 rounded-xl border-2 border-border-strong bg-surface dark:bg-[#382D25] hover:bg-surface-elevated text-sm font-extrabold text-content-primary transition cursor-pointer text-center"
                >
                  Hủy & Quay lại POS (Esc)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL XUẤT BÁO CÁO KẾT TOÁN NHIỆT K80 */}
      <ThermalInvoiceModal
        open={modal.open}
        htmlContent={modal.htmlContent}
        onClose={handleCloseModal}
        title="Báo Cáo Kết Toán Ca Làm Việc"
      />
    </div>
  );
}

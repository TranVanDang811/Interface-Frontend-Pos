import React, { useState, useEffect, useCallback } from "react";
import { Card, Input, Button, Typography, Select, Option } from "@material-tailwind/react";
import {
  ArrowLeftIcon,
  BanknotesIcon,
  BuildingStorefrontIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  LockClosedIcon,
} from "@heroicons/react/24/solid";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { openShift, fetchCurrentShift } from "@/features/shift/shiftThunks";
import shiftAPI from "@/features/shift/shiftAPI";
import { showAlert } from "@/features/alert/alertSlice";
import {
  getPosTerminalId,
  setPosTerminalId,
  formatShiftCodePreview,
  KNOWN_POS_TERMINALS,
} from "@/utils/posTerminal";
import PosTerminalBadge from "@/components/pos/PosTerminalBadge";

export default function OpenShift() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { currentShift } = useSelector((state) => state.shift);

  // default tiền
  const [openingCash, setOpeningCash] = useState(1765000);

  // Chọn quầy POS (POS_1 / POS_2) - lưu theo từng tab (sessionStorage)
  const [terminalId, setTerminalId] = useState(() => getPosTerminalId());
  const [terminalStatuses, setTerminalStatuses] = useState({});
  const [terminalError, setTerminalError] = useState("");

  // chọn option
  const [shiftOption, setShiftOption] = useState("A");

  const [note, setNote] = useState("");

  const loadTerminalStatuses = useCallback(async () => {
    try {
      const res = await shiftAPI.getTerminalsStatus();
      const list = Array.isArray(res?.result) ? res.result : Array.isArray(res) ? res : [];
      const map = {};
      list.forEach((item) => {
        if (item?.terminalId) {
          map[item.terminalId] = item;
        }
      });
      setTerminalStatuses(map);
    } catch {
      // Ignore terminal polling error on offline fallback
    }
  }, []);

  useEffect(() => {
    dispatch(fetchCurrentShift(terminalId));
    loadTerminalStatuses();
    const timer = setInterval(loadTerminalStatuses, 15000);
    return () => clearInterval(timer);
  }, [dispatch, terminalId, loadTerminalStatuses]);

  const selectedStatus = terminalStatuses[terminalId];
  const isOccupiedByOther = Boolean(
    selectedStatus?.occupied && !selectedStatus?.occupiedByCurrentUser
  );

  const handleSubmit = async () => {
    setTerminalError("");

    if (isOccupiedByOther) {
      const actor = selectedStatus?.occupiedByFullName || selectedStatus?.occupiedByUsername || "tài khoản khác";
      const msg = `Quầy ${terminalId} đang được sử dụng bởi ${actor}. Vui lòng chọn quầy khác!`;
      setTerminalError(msg);
      dispatch(showAlert({ type: "red", message: msg }));
      return;
    }

    if (!openingCash || Number(openingCash) <= 0) {
      dispatch(
        showAlert({
          type: "red",
          message: "Vui lòng nhập số tiền đầu ca hợp lệ",
        })
      );
      return;
    }

    // ✅ gộp option vào note
    const finalNote = `Ca ${shiftOption}${note ? " - " + note : ""}`;

    try {
      await dispatch(
        openShift({
          openingCash: Number(openingCash),
          note: finalNote,
          terminalId,
        })
      ).unwrap();

      dispatch(
        showAlert({
          type: "green",
          message: "Mở ca thành công",
        })
      );

      navigate("/pos");
    } catch (err) {
      const errorMsg =
        err?.message ||
        (typeof err === "string" ? err : "Không thể mở ca làm việc.");

      if (err?.code === 5019 || errorMsg.includes("Hai tài khoản")) {
        setTerminalError(errorMsg);
        dispatch(showAlert({ type: "red", message: errorMsg }));
        loadTerminalStatuses();
        return;
      }

      // Nếu ca đã được mở trước đó
      if (err?.code === 5014 || errorMsg.includes("đã được mở") || errorMsg.includes("already opened")) {
        dispatch(
          showAlert({
            type: "orange",
            message: "Ca làm việc hiện tại đã được mở sẵn. Đang chuyển về màn hình POS...",
          })
        );
        await dispatch(fetchCurrentShift(terminalId));
        navigate("/pos");
        return;
      }

      dispatch(
        showAlert({
          type: "red",
          message: errorMsg,
        })
      );
    }
  };

  return (
    <section className="flex items-center justify-center min-h-screen min-h-[100dvh] bg-canvas p-3 sm:p-4 text-content-primary select-none">
      <Card className="w-full max-w-md p-5 sm:p-8 shadow-pos-modal rounded-2xl sm:rounded-3xl border border-border bg-surface text-content-primary">
        <button
          type="button"
          onClick={() => navigate("/pos")}
          className="h-11 px-4 rounded-xl bg-canvas-subtle dark:bg-[#382D25] hover:bg-brand-50 dark:hover:bg-[#46382E] border-2 border-border-strong flex items-center gap-2 text-sm font-extrabold text-content-primary hover:text-brand-600 transition mb-4 self-start cursor-pointer active:scale-95"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Quay lại POS</span>
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 mx-auto flex items-center justify-center mb-3 border border-brand-100 dark:border-brand-900/40">
            <BuildingStorefrontIcon className="w-6 h-6" />
          </div>
          <Typography variant="h4" className="font-bold text-content-primary text-xl sm:text-2xl">
            Mở Ca Làm Việc
          </Typography>
          <Typography className="text-xs sm:text-sm text-content-secondary mt-1">
            Xác nhận số tiền mặt đầu ca trước khi bắt đầu phiên bán hàng
          </Typography>
        </div>

        {currentShift?.status === "OPEN" && (
          <div className="mb-5 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-300 space-y-3">
            <div className="flex flex-wrap items-center gap-2 font-bold text-xs">
              <CheckCircleIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <PosTerminalBadge terminalId={currentShift.terminalId || terminalId} />
              <span>
                Đang mở ca ({currentShift.shiftCode})
                {currentShift.openedByName ? ` • Mở bởi: ${currentShift.openedByName}` : ""}
              </span>
            </div>
            <p className="text-[11px] text-content-secondary leading-relaxed">
              Bạn không cần mở ca lại. Hãy bấm nút bên dưới để vào quầy bán hàng POS hoặc vào mục quản lý ca để xem kết toán / đóng ca.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <Button
                size="md"
                onClick={() => navigate("/pos")}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-3.5 font-extrabold text-sm shadow-sm normal-case"
              >
                Vào Bán Hàng Ngay (POS)
              </Button>
              <Button
                size="md"
                variant="outlined"
                onClick={() => navigate("/pos/manage")}
                className="border-2 border-emerald-600 text-emerald-700 dark:text-emerald-300 rounded-xl py-3.5 font-extrabold text-sm normal-case"
              >
                Quản Lý Ca
              </Button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-4">
          {/* Quầy POS (POS 1 / POS 2) */}
          <div>
            <label className="block text-xs font-bold text-content-secondary uppercase tracking-wide mb-1.5">
              Chọn Quầy POS / Điểm Bán *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {KNOWN_POS_TERMINALS.map((term) => {
                const st = terminalStatuses[term.id];
                const occupiedOther = Boolean(st?.occupied && !st?.occupiedByCurrentUser);
                const occupiedMine = Boolean(st?.occupied && st?.occupiedByCurrentUser);
                return (
                  <button
                    key={term.id}
                    type="button"
                    onClick={() => {
                      const normalized = setPosTerminalId(term.id);
                      setTerminalId(normalized);
                      setTerminalError("");
                      dispatch(fetchCurrentShift(normalized));
                    }}
                    className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer active:scale-[0.98] ${
                      occupiedOther
                        ? terminalId === term.id
                          ? "border-red-500 bg-red-500/10 text-red-700 dark:text-red-300 ring-2 ring-red-500/20"
                          : "border-red-300/60 bg-red-500/5 text-content-secondary hover:border-red-400"
                        : terminalId === term.id
                          ? "border-brand-500 bg-brand-500/15 text-brand-700 dark:text-accent-300 font-bold shadow-sm ring-2 ring-brand-500/25"
                          : "border-border-strong bg-surface dark:bg-[#382D25] text-content-primary hover:border-brand-500/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-sm font-extrabold">{term.label}</span>
                      {occupiedOther ? (
                        <LockClosedIcon className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      ) : occupiedMine && st?.hasOpenShift ? (
                        <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      ) : null}
                    </div>
                    <div className="text-[10px] text-content-muted mt-0.5">{term.desc}</div>
                    <div className="mt-1.5 text-[10px] font-semibold">
                      {occupiedOther ? (
                        <span className="text-red-600 dark:text-red-400">
                          Đang dùng: {st.occupiedByFullName || st.occupiedByUsername}
                          {st.hasOpenShift ? ` (${st.openShiftCode})` : ""}
                        </span>
                      ) : !occupiedOther && st?.hasOpenShift ? (
                        <span className="text-emerald-600 dark:text-emerald-400">
                          Ca mở: {st.openShiftCode} ({st.shiftOpenedByFullName || st.shiftOpenedByUsername || "NV"}) • Sẵn sàng
                        </span>
                      ) : occupiedMine ? (
                        <span className="text-brand-600 dark:text-brand-400">
                          Bạn đang giữ quầy • {formatShiftCodePreview(term.id)}
                        </span>
                      ) : (
                        <span className="text-emerald-600 dark:text-emerald-400">
                          Sẵn sàng • {formatShiftCodePreview(term.id)}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            {(isOccupiedByOther || terminalError) && (
              <div className="mt-2 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-400 flex items-start gap-2">
                <ExclamationTriangleIcon className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {terminalError ||
                    `Quầy ${terminalId} đang được sử dụng bởi ${selectedStatus?.occupiedByFullName || selectedStatus?.occupiedByUsername}. Hai tài khoản không thể dùng chung một quầy POS.`}
                </span>
              </div>
            )}
          </div>

          {/* Option A B C */}
          <div>
            <label className="block text-xs font-bold text-content-secondary uppercase tracking-wide mb-1.5">
              Phân ca làm việc
            </label>
            <Select
              value={shiftOption}
              onChange={(val) => setShiftOption(val)}
              className="!border !border-border bg-surface text-content-primary"
            >
              <Option value="A">Ca A - Ca sáng (06:00 - 14:00)</Option>
              <Option value="B">Ca B - Ca chiều (14:00 - 22:00)</Option>
              <Option value="C">Ca C - Ca tối (22:00 - 06:00)</Option>
            </Select>
          </div>

          {/* Opening Cash */}
          <div>
            <label className="block text-xs font-bold text-content-secondary uppercase tracking-wide mb-1.5">
              Số tiền mặt đầu ca (VNĐ) *
            </label>
            <Input
              type="number"
              min="0"
              size="lg"
              value={openingCash}
              onChange={(e) => setOpeningCash(e.target.value)}
              className="!border-2 !border-border-strong bg-surface text-content-primary font-mono font-extrabold !text-lg"
            />
            <div className="flex items-center gap-1.5 mt-1.5 text-sm text-brand-700 dark:text-accent-400 font-mono font-bold">
              <BanknotesIcon className="w-4 h-4" />
              <span>{Number(openingCash || 0).toLocaleString("vi-VN")} đ</span>
            </div>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={isOccupiedByOther}
            style={{ backgroundColor: isOccupiedByOther ? "#94a3b8" : "#059669", color: "#ffffff" }}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white rounded-2xl py-4 font-extrabold text-base shadow-lg transition cursor-pointer mt-2 normal-case"
          >
            {isOccupiedByOther ? "Quầy Đang Có Tài Khoản Khác" : "Xác Nhận Mở Ca"}
          </Button>
        </div>
      </Card>
    </section>
  );
}
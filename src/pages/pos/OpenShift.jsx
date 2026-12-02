import React, { useState, useEffect } from "react";
import { Card, Input, Button, Typography, Select, Option } from "@material-tailwind/react";
import { ArrowLeftIcon, BanknotesIcon, BuildingStorefrontIcon, CheckCircleIcon } from "@heroicons/react/24/solid";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { openShift, fetchCurrentShift } from "@/features/shift/shiftThunks";
import { showAlert } from "@/features/alert/alertSlice";

export default function OpenShift() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { currentShift } = useSelector((state) => state.shift);

  // default tiền
  const [openingCash, setOpeningCash] = useState(1765000);

  // Chọn quầy POS (POS_1 / POS_2)
  const [terminalId, setTerminalId] = useState(
    () => localStorage.getItem("pos_terminal_id") || "POS_1"
  );

  // chọn option
  const [shiftOption, setShiftOption] = useState("A");

  const [note, setNote] = useState("");

  useEffect(() => {
    dispatch(fetchCurrentShift());
  }, [dispatch]);

  const handleSubmit = async () => {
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
      
      // Nếu ca đã được mở trước đó
      if (err?.code === 5014 || errorMsg.includes("đã được mở") || errorMsg.includes("already opened")) {
        dispatch(
          showAlert({
            type: "orange",
            message: "Ca làm việc hiện tại đã được mở sẵn. Đang chuyển về màn hình POS...",
          })
        );
        await dispatch(fetchCurrentShift());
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
    <section className="flex items-center justify-center min-h-screen bg-canvas p-4 text-content-primary select-none">
      <Card className="w-full max-w-md p-6 sm:p-8 shadow-pos-modal rounded-3xl border border-border bg-surface text-content-primary">
        <button
          type="button"
          onClick={() => navigate("/pos")}
          className="flex items-center gap-1.5 text-xs font-semibold text-content-secondary hover:text-brand-600 transition mb-4 self-start cursor-pointer"
        >
          <ArrowLeftIcon className="w-3.5 h-3.5" />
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
            <div className="flex items-center gap-2 font-bold text-xs">
              <CheckCircleIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <span>Hệ thống đã có ca làm việc đang mở ({currentShift.shiftCode})</span>
            </div>
            <p className="text-[11px] text-content-secondary leading-relaxed">
              Bạn không cần mở ca lại. Hãy bấm nút bên dưới để vào quầy bán hàng POS hoặc vào mục quản lý ca để xem kết toán / đóng ca.
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => navigate("/pos")}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-2 font-bold text-xs shadow-xs"
              >
                Vào Bán Hàng Ngay (POS)
              </Button>
              <Button
                size="sm"
                variant="outlined"
                onClick={() => navigate("/pos/manage")}
                className="border-emerald-600 text-emerald-700 dark:text-emerald-400 rounded-xl py-2 font-bold text-xs"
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
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "POS_1", name: "POS 1 (Quầy chính)", desc: "Máy thu ngân 1" },
                { id: "POS_2", name: "POS 2 (Quầy phụ)", desc: "Máy thu ngân 2" },
              ].map((term) => (
                <button
                  key={term.id}
                  type="button"
                  onClick={() => {
                    setTerminalId(term.id);
                    localStorage.setItem("pos_terminal_id", term.id);
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    terminalId === term.id
                      ? "border-brand-500 bg-brand-500/10 text-brand-600 font-bold shadow-xs ring-2 ring-brand-500/20"
                      : "border-border bg-surface text-content-secondary hover:border-brand-500/40"
                  }`}
                >
                  <div className="text-xs font-bold">{term.name}</div>
                  <div className="text-[10px] text-content-muted mt-0.5">{term.desc}</div>
                </button>
              ))}
            </div>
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
              value={openingCash}
              onChange={(e) => setOpeningCash(e.target.value)}
              className="!border !border-border bg-surface text-content-primary font-mono font-bold"
            />
            <div className="flex items-center gap-1.5 mt-1 text-xs text-brand-700 dark:text-accent-400 font-mono font-bold">
              <BanknotesIcon className="w-3.5 h-3.5" />
              <span>{Number(openingCash || 0).toLocaleString("vi-VN")} đ</span>
            </div>
          </div>

          <Button
            onClick={handleSubmit}
            style={{ backgroundColor: '#059669', color: '#ffffff' }}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-3 font-bold text-sm shadow-md transition cursor-pointer mt-2"
          >
            Xác Nhận Mở Ca
          </Button>
        </div>
      </Card>
    </section>
  );
}
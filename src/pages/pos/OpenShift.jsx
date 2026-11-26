import React, { useState } from "react";
import { Card, Input, Button, Typography, Select, Option } from "@material-tailwind/react";
import { ArrowLeftIcon, BanknotesIcon, BuildingStorefrontIcon } from "@heroicons/react/24/solid";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { openShift } from "@/features/shift/shiftThunks";
import { showAlert } from "@/features/alert/alertSlice";

export default function OpenShift() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // default tiền
  const [openingCash, setOpeningCash] = useState(1765000);

  // chọn option
  const [shiftOption, setShiftOption] = useState("A");

  const [note, setNote] = useState("");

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
      dispatch(
        showAlert({
          type: "red",
          message: err || "Không thể mở ca",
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

        <div className="flex flex-col gap-4">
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
import React, { useEffect, useState } from "react";
import { Input, Button, Typography } from "@material-tailwind/react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { showAlert } from "@/features/alert/alertSlice";
import { changePassword, fetchMyInfo } from "@/features/user/userThunks";
import { logout } from "@/features/auth/authThunks";

export function ChangePassword() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, currentUser } = useSelector((state) => state.user);


  useEffect (() => {
  if (!currentUser) {
    dispatch(fetchMyInfo());
  }
}, [dispatch, currentUser]);

  const [form, setForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleChange = (field) => (e) => {
    setForm({
      ...form,
      [field]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { oldPassword, newPassword, confirmPassword } = form;

    if (!oldPassword.trim()) {
      dispatch(
        showAlert({
          type: "amber",
          message: "Vui lòng nhập mật khẩu hiện tại",
        })
      );
      return;
    }

    if (!newPassword.trim()) {
      dispatch(
        showAlert({
          type: "amber",
          message: "Vui lòng nhập mật khẩu mới",
        })
      );
      return;
    }

    if (newPassword.length < 6) {
      dispatch(
        showAlert({
          type: "amber",
          message: "Mật khẩu mới phải có độ dài ít nhất 6 ký tự",
        })
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      dispatch(
        showAlert({
          type: "amber",
          message: "Mật khẩu xác nhận không trùng khớp",
        })
      );
      return;
    }

    if (!currentUser?.id) {
      dispatch(
        showAlert({
          type: "red",
          message: "Không tìm thấy thông tin tài khoản",
        })
      );
      return;
    }

    const result = await dispatch(
      changePassword({
        id: currentUser.id,
        data: {
          oldPassword,
          newPassword,
        },
      })
    );

    if (changePassword.fulfilled.match(result)) {
      dispatch(
        showAlert({
          type: "green",
          message: "Đổi mật khẩu thành công. Vui lòng đăng nhập lại.",
        })
      );

      setForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      dispatch(logout());
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/auth/sign-in");
    }

    if (changePassword.rejected.match(result)) {
      dispatch(
        showAlert({
          type: "red",
          message: result.payload?.message || "Đổi mật khẩu thất bại. Vui lòng thử lại.",
        })
      );
    }
  };

  return (
    <section className="flex items-center justify-center min-h-screen min-h-[100dvh] bg-canvas p-4">
      <div className="w-full max-w-md p-5 sm:p-8 bg-surface rounded-2xl shadow-pos-modal border border-border">
        <div className="text-center mb-6">
          <Typography variant="h4" className="font-extrabold text-slate-900 tracking-tight">
            Đổi Mật Khẩu
          </Typography>
          <Typography variant="small" className="text-slate-500 mt-1 font-medium">
            Cập nhật mật khẩu tài khoản bảo mật
          </Typography>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          {/* OLD PASSWORD */}
          <div>
            <Typography variant="small" className="mb-1.5 font-bold text-slate-700 text-xs uppercase tracking-wider">
              Mật khẩu hiện tại
            </Typography>

            <Input
              type="password"
              size="lg"
              value={form.oldPassword}
              onChange={handleChange("oldPassword")}
              placeholder="Nhập mật khẩu đang dùng"
              disabled={loading}
              className="!border-slate-300 focus:!border-brand-600 rounded-xl"
            />
          </div>

          {/* NEW PASSWORD */}
          <div>
            <Typography variant="small" className="mb-1.5 font-bold text-slate-700 text-xs uppercase tracking-wider">
              Mật khẩu mới
            </Typography>

            <Input
              type="password"
              size="lg"
              value={form.newPassword}
              onChange={handleChange("newPassword")}
              placeholder="Tối thiểu 6 ký tự"
              disabled={loading}
              className="!border-slate-300 focus:!border-brand-600 rounded-xl"
            />
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <Typography variant="small" className="mb-1.5 font-bold text-slate-700 text-xs uppercase tracking-wider">
              Xác nhận mật khẩu mới
            </Typography>

            <Input
              type="password"
              size="lg"
              value={form.confirmPassword}
              onChange={handleChange("confirmPassword")}
              placeholder="Nhập lại mật khẩu mới"
              disabled={loading}
              className="!border-slate-300 focus:!border-brand-600 rounded-xl"
            />
          </div>

          <div className="flex flex-col gap-2 mt-3">
            <Button
              type="submit"
              size="lg"
              fullWidth
              disabled={loading}
              className="normal-case font-bold text-sm rounded-xl bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-600/20 py-3"
            >
              {loading ? "Đang xử lý..." : "Lưu Thay Đổi"}
            </Button>
            <Button
              variant="text"
              color="gray"
              size="sm"
              onClick={() => navigate(-1)}
              className="normal-case text-xs font-semibold text-slate-500"
            >
              Quay lại
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default ChangePassword;
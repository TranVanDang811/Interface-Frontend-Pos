import React, { useState, useEffect } from "react";
import { Input, Button, Typography } from "@material-tailwind/react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { login, logout } from "@/features/auth/authThunks";
import { clearError } from "@/features/auth/authSlice";
import { showAlert } from "@/features/alert/alertSlice";
import { clearTokens } from "@/services/axiosInstance";
import { fetchCurrentShift } from "@/features/shift/shiftThunks";
import { clearShiftState } from "@/features/shift/shiftSlice";
import {
  getPosTerminalId,
  setPosTerminalId,
  KNOWN_POS_TERMINALS,
} from "@/utils/posTerminal";

export function SignIn() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, isAuthenticated, user } = useSelector(
    (state) => state.auth
  );

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [terminalId, setTerminalId] = useState(() => getPosTerminalId());
  const [terminalError, setTerminalError] = useState("");
  const [checkingShift, setCheckingShift] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);

  // 👉 Load username đã lưu
  useEffect(() => {
    const saved = localStorage.getItem("lastUsername");
    if (saved) setUsername(saved);
  }, []);

  // 👉 clear error khi unmount
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  // 👉 xử lý điều hướng sau khi login thành công
  useEffect(() => {
    const handleAfterLogin = async () => {
      if (!isAuthenticated || !user) return;

      const userRoles = user?.roles?.map((r) => (typeof r === "string" ? r : r.name)?.toUpperCase()) || [];
      const hasDashboardAccess = userRoles.some((r) => ["ADMIN", "MANAGE"].includes(r));

      // ✅ ADMIN hoặc MANAGE -> vào thẳng Dashboard, hoàn toàn độc lập và không cần ca bán hàng
      if (hasDashboardAccess) {
        navigate("/dashboard/home", { replace: true });
        return;
      }

      // 👉 EMPLOYEE -> kiểm tra ca bán hàng (shift)
      setCheckingShift(true);

      try {
        const res = await dispatch(fetchCurrentShift(terminalId));

        if (fetchCurrentShift.rejected.match(res)) {
          throw new Error(res.payload?.message || "Lỗi hệ thống");
        }

        const shift = res.payload;

        // Nếu chưa có ca mở -> chuyển sang màn hình mở ca
        if (!shift || !shift.shiftCode) {
          sessionStorage.removeItem("shiftCode");
          navigate("/pos/open-shift", { replace: true });
          return;
        }

        sessionStorage.setItem("shiftCode", shift.shiftCode);
        navigate("/pos", { replace: true });

      } catch (e) {
        const errMessage = e.message || "Lỗi hệ thống ca làm việc";
        setTerminalError(errMessage);
        dispatch(
          showAlert({
            type: "red",
            message: errMessage,
          })
        );

        // Giải phóng token/khóa quầy nếu có lỗi nghiêm trọng khi kiểm tra ca
        await dispatch(logout());
        dispatch(clearShiftState());
        clearTokens();
        setJustSubmitted(false);
      } finally {
        setCheckingShift(false);
      }
    };

    // Chỉ tự động điều hướng nếu vừa submit login, hoặc nếu đã login và người dùng chưa có session trên trang này
    if (justSubmitted) {
      handleAfterLogin();
    }
  }, [isAuthenticated, user, justSubmitted, terminalId, dispatch, navigate]);

  // 👉 submit login
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;
    setTerminalError("");

    if (
      isAuthenticated &&
      user &&
      username.trim() &&
      username.trim().toLowerCase() !== (user.username || "").toLowerCase()
    ) {
      const msg = `Tab này đang đăng nhập tài khoản "${user.username}". Vui lòng nhấn "Đăng xuất" trước khi đăng nhập tài khoản khác.`;
      setTerminalError(msg);
      dispatch(showAlert({ type: "red", message: msg }));
      return;
    }

    if (!username.trim()) {
      dispatch(
        showAlert({
          type: "red",
          message: "Vui lòng nhập tên đăng nhập",
        })
      );
      return;
    }

    if (!password.trim()) {
      dispatch(
        showAlert({
          type: "red",
          message: "Vui lòng nhập mật khẩu",
        })
      );
      return;
    }

    if (password.length < 6) {
      dispatch(
        showAlert({
          type: "red",
          message: "Mật khẩu phải có ít nhất 6 ký tự",
        })
      );
      return;
    }

    // 👉 lưu username gợi nhớ & quầy POS của tab hiện tại
    localStorage.setItem("lastUsername", username);
    const activeTerminal = setPosTerminalId(terminalId);

    const result = await dispatch(
      login({
        username: username.trim(),
        password,
        terminalId: activeTerminal,
      })
    );

    if (login.fulfilled.match(result)) {
      setJustSubmitted(true);
    } else if (login.rejected.match(result)) {
      const rawMsg =
        result.payload?.message ||
        (typeof result.payload === "string" ? result.payload : "");
      const lowerMsg = rawMsg.trim().toLowerCase();
      const msg =
        !rawMsg || lowerMsg === "unauthenticated"
          ? "Sai tên đăng nhập hoặc mật khẩu. Vui lòng kiểm tra lại!"
          : lowerMsg === "user not found"
            ? "Tài khoản không tồn tại hoặc chưa được đăng ký!"
            : rawMsg;
      setTerminalError(msg);
      dispatch(
        showAlert({
          type: "red",
          message: msg,
        })
      );
    }
  };

  // 👉 loading check shift
  if (checkingShift) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Typography variant="h5">
          Đang kiểm tra ca làm việc...
        </Typography>
      </div>
    );
  }

  const userRoles = user?.roles?.map((r) => (typeof r === "string" ? r : r.name)?.toUpperCase()) || [];
  const hasDashboardAccess = userRoles.some((r) => ["ADMIN", "MANAGE"].includes(r));

  return (
    <section className="flex items-center justify-center min-h-screen min-h-[100dvh] bg-canvas p-4">
      <div className="w-full max-w-md p-5 sm:p-8 bg-surface rounded-2xl shadow-pos-modal border border-border">
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-black flex items-center justify-center overflow-hidden border border-border shadow-pos-action mx-auto mb-3 p-1">
            <img
              src="/img/logo-ct.png"
              alt="DANGCAP POS"
              className="w-full h-full object-cover rounded-xl"
            />
          </div>
          <Typography variant="h4" className="font-extrabold text-content-primary tracking-tight">
            Đăng Nhập Hệ Thống
          </Typography>
          <Typography variant="small" className="text-content-secondary mt-1 font-medium">
            Quản trị chuỗi cửa hàng & điểm bán hàng POS
          </Typography>
        </div>

        {/* Thông báo nếu tab hiện tại đã có tài khoản đang đăng nhập */}
        {isAuthenticated && user && !justSubmitted && (
          <div className="mb-6 p-4 bg-brand-50 border border-brand-200 rounded-xl text-sm text-brand-900 flex flex-col gap-3">
            <div>
              Tab này đang đăng nhập: <strong className="text-brand-700">{user.username}</strong> ({userRoles.join(", ")})
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button
                size="md"
                className="flex-1 bg-brand-600 hover:bg-brand-700 text-white h-11 font-extrabold text-sm normal-case rounded-xl"
                onClick={() => navigate(hasDashboardAccess ? "/dashboard/home" : "/pos")}
              >
                Tiếp tục phiên này
              </Button>
              <Button
                size="md"
                variant="outlined"
                color="red"
                className="h-11 px-5 font-extrabold text-sm normal-case rounded-xl"
                onClick={() => {
                  setTerminalError("");
                  dispatch(clearShiftState());
                  dispatch(logout());
                }}
              >
                Đăng xuất
              </Button>
            </div>
            <div className="text-xs text-red-700 text-center font-medium">
              Hãy nhấn "Đăng xuất" ở trên trước khi chuyển sang tài khoản khác trên tab này.
            </div>
          </div>
        )}

        {terminalError && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium">
            {terminalError}
          </div>
        )}

        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          {/* Chọn quầy POS */}
          <div>
            <Typography
              variant="small"
              className="mb-2 font-bold text-content-secondary text-xs uppercase tracking-wider"
            >
              Quầy POS làm việc (cho thu ngân)
            </Typography>
            <div className="grid grid-cols-2 gap-3">
              {KNOWN_POS_TERMINALS.map((term) => (
                <button
                  key={term.id}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setTerminalId(setPosTerminalId(term.id));
                    setTerminalError("");
                  }}
                  className={`min-h-[60px] p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer active:scale-[0.98] ${
                    terminalId === term.id
                      ? "border-brand-600 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-accent-300 ring-2 ring-brand-600/20"
                      : "border-border-strong bg-surface dark:bg-[#382D25] text-content-primary hover:border-brand-400"
                  }`}
                >
                  <div className="text-sm font-extrabold">{term.label}</div>
                  <div className="text-xs text-content-secondary mt-0.5">{term.desc}</div>
                </button>
              ))}
            </div>
          </div>
          {/* Username */}
          <div>
            <Typography
              variant="small"
              className="mb-1.5 font-bold text-slate-700 text-xs uppercase tracking-wider"
            >
              Tài khoản / Username
            </Typography>

            <Input
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              size="lg"
              placeholder="admin, manager01, staff01..."
              disabled={loading}
              className="!border-slate-300 focus:!border-brand-600 rounded-xl"
            />
          </div>

          {/* Password */}
          <div>
            <Typography
              variant="small"
              className="mb-1.5 font-bold text-slate-700 text-xs uppercase tracking-wider"
            >
              Mật khẩu
            </Typography>

            <Input
              type="password"
              size="lg"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={loading}
              className="!border-slate-300 focus:!border-brand-600 rounded-xl"
            />
          </div>

          {/* Button */}
          <Button
            type="submit"
            size="lg"
            className="mt-2 normal-case font-extrabold text-base rounded-2xl bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-600/20 py-4"
            fullWidth
            disabled={loading}
          >
            {loading ? "Đang đăng nhập..." : "Đăng Nhập"}
          </Button>
        </form>
      </div>
    </section>
  );
}

export default SignIn;

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { ShieldExclamationIcon } from "@heroicons/react/24/outline";
import { logout } from "@/features/auth/authThunks";

export default function Unauthorized() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/auth/sign-in", { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas text-content-primary px-4">
      <div className="max-w-md w-full bg-surface border border-border rounded-2xl p-8 text-center shadow-lg">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-600">
          <ShieldExclamationIcon className="w-9 h-9" />
        </div>
        <h1 className="text-xl font-bold mb-2">Không có quyền truy cập</h1>
        <p className="text-sm text-content-secondary mb-6">
          Tài khoản <span className="font-semibold">{user?.username || "hiện tại"}</span> không có quyền truy cập hệ thống quản trị hoặc quầy thu ngân POS.
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm transition cursor-pointer"
        >
          Đăng xuất và đổi tài khoản
        </button>
      </div>
    </div>
  );
}

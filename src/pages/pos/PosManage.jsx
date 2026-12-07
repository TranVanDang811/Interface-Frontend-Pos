import React from "react";
import { Card, CardBody, Typography } from "@material-tailwind/react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "@/features/auth/authThunks";
import { clearShiftState } from "@/features/shift/shiftSlice";
import shiftAPI from "@/features/shift/shiftAPI";
import { getPosTerminalId } from "@/utils/posTerminal";

export default function PosManage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const authUser = useSelector((state) => state.auth?.user);
  const currentUser = useSelector((state) => state.user?.currentUser);
  const { currentShift } = useSelector((state) => state.shift);
  const user = currentUser || authUser;
  const activeTerminalId = currentShift?.terminalId || getPosTerminalId();

  const userRoles = user?.roles?.map((r) => (typeof r === "string" ? r : r.name)?.toUpperCase()) || [];
  const isAdmin = userRoles.some(
    (role) =>
      role === "ADMIN" ||
      role === "MANAGE" ||
      role === "ROLE_ADMIN" ||
      role === "ROLE_MANAGE"
  );

  const menus = [
    {
      title: "Quay lại POS bán hàng",
      desc: "Trở về màn hình tạo đơn và thu ngân",
      color: "bg-brand-600 text-white border border-brand-700",
      action: () => navigate("/pos"),
    },
    {
      title: "In lại hóa đơn",
      desc: "Xem và in lại các đơn hàng đã thanh toán",
      color: "bg-surface text-content-primary border border-border",
      action: () => navigate("/pos/reprint"),
    },
    {
      title: "Kết toán ca làm việc",
      desc: "Kiểm đếm tiền và đóng ca bán hàng",
      color: "bg-surface text-content-primary border border-border",
      action: () => navigate("/pos/settlement"),
    },
    {
      title: "Lịch sử kết toán ca",
      desc: "Xem lại các phiên kết toán tiền mặt của POS 1, POS 2",
      color: isAdmin
        ? "bg-surface text-content-primary border border-border"
        : "bg-surface/60 text-content-muted border border-border/60",
      disabled: !isAdmin,
      badge: !isAdmin ? "Chỉ dành cho Quản lý" : null,
      action: isAdmin ? () => navigate("/pos/shift-history") : undefined,
    },
    {
      title: "Đổi mật khẩu",
      desc: "Thay đổi mật khẩu tài khoản hiện tại",
      color: "bg-surface text-content-primary border border-border",
      action: () => navigate("/auth/change-password"),
    },

    // Nếu là Admin/Manage thì hiển thị tùy chọn Dashboard, nếu là role EMPLOYEE thì không hiện
    ...(isAdmin
      ? [
        {
          title: "Trang Dashboard Quản Trị",
          desc: "Xem thống kê, doanh thu, hàng hóa, nhân sự",
          color: "bg-indigo-600 text-white border border-indigo-700",
          action: () => {
            if (!currentShift?.shiftCode) {
              shiftAPI.releaseTerminal(activeTerminalId).catch(() => {});
            }
            navigate("/dashboard/home");
          },
        },
        {
          title: "Mở Dashboard trong Tab Mới",
          desc: "Giữ màn hình POS này và mở Dashboard ở tab khác",
          color: "bg-purple-600 text-white border border-purple-700",
          action: () => window.open("/dashboard/home", "_blank"),
        },
      ]
      : []),

    {
      title: "Đăng xuất tài khoản",
      desc: "Thoát phiên làm việc của nhân viên này",
      color: "bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50",
      action: async () => {
        await dispatch(logout());
        dispatch(clearShiftState());
        navigate("/auth/sign-in");
      },
    },
  ];

  return (
    <div className="min-h-screen bg-canvas text-content-primary p-4 sm:p-6 md:p-10">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-6 sm:mb-8">
          <Typography variant="h3" className="font-bold text-content-primary text-2xl sm:text-3xl">
            Quản Lý Điểm Bán (POS)
          </Typography>
          <Typography className="text-content-secondary mt-2 text-xs sm:text-sm break-words">
            Đang đăng nhập: <strong>{user?.fullName || user?.username}</strong> ({userRoles.join(", ")}) •{" "}
            <span className="font-bold text-brand-600">
              {activeTerminalId === "POS_2" ? "POS 2" : "POS 1"}
            </span>
          </Typography>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          {menus.map((item, index) => (
            <Card
              key={index}
              onClick={!item.disabled ? item.action : undefined}
              aria-disabled={item.disabled ? "true" : undefined}
              title={item.disabled ? "Chỉ tài khoản Quản lý / Admin mới có quyền truy cập" : undefined}
              className={`min-h-[108px] transition duration-200 rounded-2xl border-2 ${item.color} ${
                item.disabled
                  ? "opacity-45 blur-[0.4px] grayscale-[40%] cursor-not-allowed select-none"
                  : "cursor-pointer hover:shadow-xl sm:hover:scale-[1.02] active:scale-[0.99]"
              }`}
            >
              <CardBody className="p-6 flex flex-col justify-center">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <Typography variant="h5" className="font-extrabold text-lg sm:text-xl">
                    {item.title}
                  </Typography>
                  {item.badge && (
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-200 dark:bg-slate-800 text-content-secondary border border-border flex-shrink-0">
                      {item.badge}
                    </span>
                  )}
                </div>
                <Typography variant="small" className="opacity-90 text-sm">
                  {item.desc}
                </Typography>
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

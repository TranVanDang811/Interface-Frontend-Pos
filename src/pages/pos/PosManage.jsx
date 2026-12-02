import React from "react";
import { Card, CardBody, Typography } from "@material-tailwind/react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "@/features/auth/authThunks";

export default function PosManage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const authUser = useSelector((state) => state.auth?.user);
  const currentUser = useSelector((state) => state.user?.currentUser);
  const user = currentUser || authUser;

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
      color: "bg-brand-600 text-white",
      action: () => navigate("/pos"),
    },
    {
      title: "In lại hóa đơn",
      desc: "Xem và in lại các đơn hàng đã thanh toán",
      color: "bg-white text-gray-800",
      action: () => navigate("/pos/reprint"),
    },
    {
      title: "Kết toán ca làm việc",
      desc: "Kiểm đếm tiền và đóng ca bán hàng",
      color: "bg-white text-gray-800",
      action: () => navigate("/pos/settlement"),
    },
    {
      title: "Lịch sử kết toán ca",
      desc: "Xem lại các phiên kết toán tiền mặt của POS 1, POS 2",
      color: "bg-white text-gray-800",
      action: () => navigate("/pos/shift-history"),
    },
    {
      title: "Đổi mật khẩu",
      desc: "Thay đổi mật khẩu tài khoản hiện tại",
      color: "bg-white text-gray-800",
      action: () => navigate("/auth/change-password"),
    },

    // Nếu là Admin/Manage thì hiển thị tùy chọn Dashboard, nếu là role EMPLOYEE thì không hiện
    ...(isAdmin
      ? [
        {
          title: "Trang Dashboard Quản Trị",
          desc: "Xem thống kê, doanh thu, hàng hóa, nhân sự",
          color: "bg-indigo-600 text-white",
          action: () => navigate("/dashboard/home"),
        },
        {
          title: "Mở Dashboard trong Tab Mới",
          desc: "Giữ màn hình POS này và mở Dashboard ở tab khác",
          color: "bg-purple-600 text-white",
          action: () => window.open("/dashboard/home", "_blank"),
        },
      ]
      : []),

    {
      title: "Đăng xuất tài khoản",
      desc: "Thoát phiên làm việc của nhân viên này",
      color: "bg-red-50 text-red-600 border border-red-200",
      action: () => {
        dispatch(logout());
        navigate("/auth/sign-in");
      },
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <Typography variant="h3" className="font-bold text-gray-800">
            Quản Lý Điểm Bán (POS)
          </Typography>
          <Typography className="text-gray-600 mt-2">
            Đang đăng nhập: <strong>{user?.fullName || user?.username}</strong> ({userRoles.join(", ")})
          </Typography>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {menus.map((item, index) => (
            <Card
              key={index}
              onClick={item.action}
              className={`cursor-pointer hover:shadow-xl hover:scale-[1.02] transition duration-200 rounded-2xl ${item.color}`}
            >
              <CardBody className="p-6">
                <Typography variant="h5" className="font-bold mb-1">
                  {item.title}
                </Typography>
                <Typography variant="small" className="opacity-80">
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

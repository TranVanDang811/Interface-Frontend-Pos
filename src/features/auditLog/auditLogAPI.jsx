import axiosInstance from "@/services/axiosInstance";

export default {
  // Lấy danh sách nhật ký hoạt động có bộ lọc & phân trang
  getAuditLogs: (params) =>
    axiosInstance
      .get("/admin/audit-logs", { params })
      .then((res) => res.data),

  // Thống kê nhanh trong ngày (KPIs, thao tác nhạy cảm, top nhân sự)
  getAuditStats: () =>
    axiosInstance
      .get("/admin/audit-logs/stats")
      .then((res) => res.data),

  // Xem chi tiết một bản ghi nhật ký (kèm JSON payload)
  getAuditDetail: (id) =>
    axiosInstance
      .get(`/admin/audit-logs/${id}`)
      .then((res) => res.data),
};

import axiosInstance from "@/services/axiosInstance";

export default {
  // Open shift
  openShift: (data) =>
    axiosInstance.post("/shifts/open", data).then((res) => res.data),

  // Close shift
  closeShift: (data) =>
    axiosInstance.post("/shifts/close", data).then((res) => res.data),

  // Get current shift
  getCurrentShift: (terminalId) =>
    axiosInstance
      .get("/shifts/current", { params: terminalId ? { terminalId } : {} })
      .then((res) => res.data),

  // Get shift report
  getShiftReport: (terminalId) =>
    axiosInstance
      .get("/shifts/report", { params: terminalId ? { terminalId } : {} })
      .then((res) => res.data),

  // Export shift report HTML
  exportShiftReport: (shiftCode) =>
    axiosInstance
      .get(`/shifts/export/${shiftCode}`, {
        responseType: "text",
      })
      .then((res) => res.data),

  // Get shift settlement history
  getShiftHistory: (params) =>
    axiosInstance.get("/shifts/history", { params }).then((res) => res.data),

  // Get shift settlement history summary
  getShiftHistorySummary: (params) =>
    axiosInstance.get("/shifts/history/summary", { params }).then((res) => res.data),

  // Get single shift detail
  getShiftDetail: (shiftCode) =>
    axiosInstance.get(`/shifts/detail/${shiftCode}`).then((res) => res.data),
};
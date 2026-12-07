import axiosInstance from "@/services/axiosInstance";

const BASE_URL = "/import-orders";

const importOrderAPI = {

  // CREATE
  createImportOrder: (payload) =>
    axiosInstance.post(BASE_URL, payload)
      .then(res => res.data.result),

  // UPDATE
  updateImportOrder: (orderId, payload) =>
    axiosInstance.put(`${BASE_URL}/${orderId}`, payload)
      .then(res => res.data.result),

  // GET LIST
  getImportOrders: (params) =>
    axiosInstance.get(BASE_URL, { params })
      .then(res => res.data.result),

  // GET BY ID
  getById: (id) =>
    axiosInstance.get(`${BASE_URL}/${id}`)
      .then(res => res.data.result),

  // RECEIVE ALL
  receiveAll: (orderId) =>
    axiosInstance.put(`${BASE_URL}/${orderId}/receive-all`)
      .then(res => res.data.result),

  // CONFIRM FINALIZE
  confirmImportOrder: (orderId, receiveAll = false) =>
    axiosInstance.put(`${BASE_URL}/${orderId}/confirm-finalize`, null, {
      params: receiveAll ? { receiveAll: true } : undefined,
    })
      .then(res => res.data.result),

  // SUMMARY KPIS
  getSummary: () =>
    axiosInstance.get(`${BASE_URL}/summary`)
      .then(res => res.data.result),

  // CANCEL
  cancelImportOrder: (orderId) =>
    axiosInstance.put(`${BASE_URL}/${orderId}/cancel`)
      .then(res => res.data.result),

  // DELETE
  deleteImportOrder: (orderId) =>
    axiosInstance.delete(`${BASE_URL}/${orderId}`),

  // GET DETAILS
  getImportOrderDetails: (orderId, params) =>
    axiosInstance.get(`${BASE_URL}/${orderId}/details`, { params })
      .then(res => res.data.result),

  // GET DETAIL
  getImportOrderDetail: (orderId, detailId) =>
    axiosInstance.get(`${BASE_URL}/${orderId}/details/${detailId}`)
      .then(res => res.data.result),

  // UPDATE RECEIVED QUANTITY
  updateReceivedQuantity: (orderId, detailId, receivedQuantity) =>
    axiosInstance.patch(
      `${BASE_URL}/${orderId}/receive-detail/${detailId}`,
      null,
      { params: { receivedQuantity } }
    ).then(res => res.data.result),

  // STATISTICS
  getStatistics: (from, to) =>
    axiosInstance.get(`${BASE_URL}/statistics`, {
      params: { from, to }
    }).then(res => res.data.result),

  // EXPORT EXCEL
  exportExcel: (scope) =>
    axiosInstance.get(`${BASE_URL}/export`, {
      params: scope ? { scope } : undefined,
      responseType: "blob"
    }),

  // EXPORT SINGLE PURCHASE ORDER EXCEL
  exportSinglePurchaseOrder: (orderId) =>
    axiosInstance.get(`${BASE_URL}/${orderId}/export-po`, {
      responseType: "blob"
    }),

  // AUTO-REORDER PREVIEW
  previewAutoReorder: () =>
    axiosInstance.get(`${BASE_URL}/auto-reorder/preview`)
      .then(res => res.data.result),

  // AUTO-REORDER RUN
  runAutoReorder: () =>
    axiosInstance.post(`${BASE_URL}/auto-reorder/run`)
      .then(res => res.data.result),

  // APPROVE & OPTIONALLY SEND EMAIL TO SUPPLIER
  approveAndSend: (orderId, sendEmail = false) =>
    axiosInstance.put(`${BASE_URL}/${orderId}/approve-send`, null, {
      params: { sendEmail }
    }).then(res => res.data.result),
};

export default importOrderAPI;

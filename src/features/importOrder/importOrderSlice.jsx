import { createSlice } from "@reduxjs/toolkit";
import {
  fetchImportOrders,
  createImportOrder,
  updateImportOrder,
  receiveAllImportOrder,
  confirmImportOrder,
  cancelImportOrder,
  deleteImportOrder,
  fetchImportStatistics,
  fetchImportOrderSummary,
  fetchImportOrderDetails,
  updateReceivedQuantity,
  previewAutoReorder,
  runAutoReorder,
  approveAndSendImportOrder,
} from "./importOrderThunks";

const syncOrderAndDetails = (state, updatedOrder) => {
  if (!updatedOrder?.id) return;
  const index = state.list.findIndex((o) => o.id === updatedOrder.id);
  if (index !== -1) {
    state.list[index] = updatedOrder;
  }
  const cachedDetail = state.details[updatedOrder.id];
  if (cachedDetail && Array.isArray(updatedOrder.importDetails)) {
    const freshById = new Map(updatedOrder.importDetails.map((d) => [d.id, d]));
    cachedDetail.content = cachedDetail.content.map((item) =>
      freshById.get(item.id) ? { ...item, ...freshById.get(item.id) } : item
    );
  }
};

const initialState = {
  list: [],
  page: 0,
  totalPages: 0,
  totalElements: 0,

  loading: false,
  error: null,

  // cache detail theo orderId
  details: {},        // { [orderId]: Page<ImportOrderDetailResponse> }
  detailLoading: {},  // { [orderId]: boolean }
  confirmedMap: {},
  statistics: null,
  summary: null,

  autoReorderPreview: [],
  autoReorderLoading: false,
  autoReorderRunning: false,
};

const importOrderSlice = createSlice({
  name: "importOrder",
  initialState,
  reducers: {
    clearImportOrderDetails: (state, action) => {
      delete state.details[action.payload];
    },
    clearImportOrders: (state) => {
      state.list = [];
      state.page = 0;
      state.totalPages = 0;
      state.totalElements = 0;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder

      // ================================
      // FETCH LIST
      // ================================
      .addCase(fetchImportOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchImportOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.content;
        state.page = action.payload.number;
        state.totalPages = action.payload.totalPages;
        state.totalElements = action.payload.totalElements;
      })
      .addCase(fetchImportOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ================================
      // CREATE
      // ================================
      .addCase(createImportOrder.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })

      // ================================
      // UPDATE DRAFT
      // ================================
      .addCase(updateImportOrder.fulfilled, (state, action) => {
        syncOrderAndDetails(state, action.payload);
        delete state.details[action.payload?.id];
      })

      // ================================
      // RECEIVE ALL
      // ================================
      .addCase(receiveAllImportOrder.fulfilled, (state, action) => {
        syncOrderAndDetails(state, action.payload);
      })

      // ================================
      // CONFIRM
      // ================================
      .addCase(confirmImportOrder.fulfilled, (state, action) => {
        const updatedOrder = action.payload;
        syncOrderAndDetails(state, updatedOrder);
        state.confirmedMap[updatedOrder.id] = true;
      })

      // ================================
      // CANCEL
      // ================================
      .addCase(cancelImportOrder.fulfilled, (state, action) => {
        syncOrderAndDetails(state, action.payload);
      })

      // ================================
      // DELETE
      // ================================
      .addCase(deleteImportOrder.fulfilled, (state, action) => {
        state.list = state.list.filter((o) => o.id !== action.payload);
        delete state.details[action.payload];
      })

      // ================================
      // STATISTICS & SUMMARY
      // ================================
      .addCase(fetchImportStatistics.fulfilled, (state, action) => {
        state.statistics = action.payload;
      })
      .addCase(fetchImportOrderSummary.fulfilled, (state, action) => {
        state.summary = action.payload;
      })

      // ================================
      // FETCH DETAILS
      // ================================
      .addCase(fetchImportOrderDetails.pending, (state, action) => {
        const orderId = action.meta.arg.orderId;
        state.detailLoading[orderId] = true;
      })
      .addCase(fetchImportOrderDetails.fulfilled, (state, action) => {
        const { orderId, data } = action.payload;
        state.detailLoading[orderId] = false;
        state.details[orderId] = data;
      })
      .addCase(fetchImportOrderDetails.rejected, (state, action) => {
        const orderId = action.meta.arg.orderId;
        state.detailLoading[orderId] = false;
      })

      // ================================
      // UPDATE RECEIVED QUANTITY
      // ================================
      .addCase(updateReceivedQuantity.fulfilled, (state, action) => {
        const updatedOrder = action.payload;
        const { orderId, detailId, receivedQuantity } = action.meta.arg;

        syncOrderAndDetails(state, updatedOrder);

        const cachedDetail = state.details[orderId];
        if (cachedDetail) {
          const itemIndex = cachedDetail.content.findIndex((d) => d.id === detailId);
          if (itemIndex !== -1) {
            cachedDetail.content[itemIndex] = {
              ...cachedDetail.content[itemIndex],
              receivedQuantity,
            };
          }
        }
      })

      // ================================
      // APPROVE & SEND TO SUPPLIER
      // ================================
      .addCase(approveAndSendImportOrder.fulfilled, (state, action) => {
        syncOrderAndDetails(state, action.payload);
      })

      // ================================
      // AUTO-REORDER PREVIEW & RUN
      // ================================
      .addCase(previewAutoReorder.pending, (state) => {
        state.autoReorderLoading = true;
      })
      .addCase(previewAutoReorder.fulfilled, (state, action) => {
        state.autoReorderLoading = false;
        state.autoReorderPreview = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(previewAutoReorder.rejected, (state) => {
        state.autoReorderLoading = false;
      })
      .addCase(runAutoReorder.pending, (state) => {
        state.autoReorderRunning = true;
      })
      .addCase(runAutoReorder.fulfilled, (state) => {
        state.autoReorderRunning = false;
      })
      .addCase(runAutoReorder.rejected, (state) => {
        state.autoReorderRunning = false;
      });
  },
});

export const { clearImportOrderDetails, clearImportOrders } = importOrderSlice.actions;
export default importOrderSlice.reducer;

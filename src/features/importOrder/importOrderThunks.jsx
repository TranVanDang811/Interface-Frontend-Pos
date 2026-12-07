import { createAsyncThunk } from "@reduxjs/toolkit";
import importOrderAPI from "./importOrderAPI";

// FETCH LIST
export const fetchImportOrders = createAsyncThunk(
  "importOrder/fetch",
  async (params, { rejectWithValue }) => {
    try {
      return await importOrderAPI.getImportOrders(params);
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// FETCH DETAILS
export const fetchImportOrderDetails = createAsyncThunk(
  "importOrder/fetchDetails",
  async ({ orderId, page = 1, size = 5 }, { rejectWithValue }) => {
    try {
      const data = await importOrderAPI.getImportOrderDetails(orderId, {
        page,
        size,
      });

      return { orderId, data };

    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// CREATE
export const createImportOrder = createAsyncThunk(
  "importOrder/create",
  async (payload, { rejectWithValue }) => {
    try {
      return await importOrderAPI.createImportOrder(payload);
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// UPDATE DRAFT
export const updateImportOrder = createAsyncThunk(
  "importOrder/update",
  async ({ orderId, payload }, { rejectWithValue }) => {
    try {
      return await importOrderAPI.updateImportOrder(orderId, payload);
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// RECEIVE ALL
export const receiveAllImportOrder = createAsyncThunk(
  "importOrder/receiveAll",
  async (orderId, { rejectWithValue }) => {
    try {
      return await importOrderAPI.receiveAll(orderId);
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// CONFIRM
export const confirmImportOrder = createAsyncThunk(
  "importOrder/confirm",
  async (arg, { rejectWithValue }) => {
    try {
      const orderId = typeof arg === "string" ? arg : arg?.orderId;
      const receiveAll = typeof arg === "object" ? Boolean(arg?.receiveAll) : false;
      return await importOrderAPI.confirmImportOrder(orderId, receiveAll);
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// SUMMARY
export const fetchImportOrderSummary = createAsyncThunk(
  "importOrder/summary",
  async (_, { rejectWithValue }) => {
    try {
      return await importOrderAPI.getSummary();
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// CANCEL
export const cancelImportOrder = createAsyncThunk(
  "importOrder/cancel",
  async (orderId, { rejectWithValue }) => {
    try {
      return await importOrderAPI.cancelImportOrder(orderId);
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// DELETE
export const deleteImportOrder = createAsyncThunk(
  "importOrder/delete",
  async (orderId, { rejectWithValue }) => {
    try {
      await importOrderAPI.deleteImportOrder(orderId);
      return orderId;
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// UPDATE RECEIVED
export const updateReceivedQuantity = createAsyncThunk(
  "importOrder/updateReceived",
  async ({ orderId, detailId, receivedQuantity }, { rejectWithValue }) => {
    try {
      return await importOrderAPI.updateReceivedQuantity(
        orderId,
        detailId,
        receivedQuantity
      );
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// STATISTICS
export const fetchImportStatistics = createAsyncThunk(
  "importOrder/statistics",
  async ({ from, to }, { rejectWithValue }) => {
    try {
      return await importOrderAPI.getStatistics(from, to);
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// PREVIEW AUTO-REORDER SUGGESTIONS
export const previewAutoReorder = createAsyncThunk(
  "importOrder/previewAutoReorder",
  async (_, { rejectWithValue }) => {
    try {
      return await importOrderAPI.previewAutoReorder();
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// RUN AUTO-REORDER NOW
export const runAutoReorder = createAsyncThunk(
  "importOrder/runAutoReorder",
  async (_, { rejectWithValue }) => {
    try {
      return await importOrderAPI.runAutoReorder();
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// APPROVE & SEND PURCHASE ORDER TO SUPPLIER
export const approveAndSendImportOrder = createAsyncThunk(
  "importOrder/approveAndSend",
  async ({ orderId, sendEmail = false }, { rejectWithValue }) => {
    try {
      return await importOrderAPI.approveAndSend(orderId, sendEmail);
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

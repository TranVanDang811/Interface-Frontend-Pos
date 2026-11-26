import { createSlice } from "@reduxjs/toolkit";
import {
  fetchDailyReport,
  fetchMonthlyReport,
  fetchDashboardReport,
  fetchProductReport,
  fetchCacheMetrics,
} from "./reportThunks";

const initialState = {
  daily: null,
  monthly: null,
  dashboard: null,
  products: [],
  cacheMetrics: null,
  lastUpdated: null,
  loading: false,
  error: null,
};

const reportSlice = createSlice({
  name: "report",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Daily
      .addCase(fetchDailyReport.fulfilled, (s, a) => {
        s.daily = a.payload;
      })

      // Monthly
      .addCase(fetchMonthlyReport.pending, (s) => {
        s.loading = true;
      })
      .addCase(fetchMonthlyReport.fulfilled, (s, a) => {
        s.loading = false;
        s.monthly = a.payload;
      })
      .addCase(fetchMonthlyReport.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })

      // Dashboard
      .addCase(fetchDashboardReport.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(fetchDashboardReport.fulfilled, (s, a) => {
        s.loading = false;
        s.dashboard = a.payload;
        s.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchDashboardReport.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })

      // Products report
      .addCase(fetchProductReport.pending, (s) => {
        s.loading = true;
      })
      .addCase(fetchProductReport.fulfilled, (s, a) => {
        s.loading = false;
        s.products = a.payload;
      })
      .addCase(fetchProductReport.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })

      // Redis cache metrics
      .addCase(fetchCacheMetrics.fulfilled, (s, a) => {
        s.cacheMetrics = a.payload;
      });
  },
});

export default reportSlice.reducer;

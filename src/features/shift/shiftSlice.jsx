import { createSlice } from "@reduxjs/toolkit";
import {
  openShift,
  closeShift,
  fetchCurrentShift,
  fetchShiftReport
} from "./shiftThunks";

const initialState = {
  currentShift: null,
  shiftReport: null,
  loading: false,
  error: null,
};

const shiftSlice = createSlice({
  name: "shift",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder

      // Open shift
      .addCase(openShift.pending, (s) => {
        s.loading = true;
      })
      .addCase(openShift.fulfilled, (s, a) => {
        s.loading = false;
        s.currentShift = a.payload;
        if (a.payload?.shiftCode) {
          sessionStorage.setItem("shiftCode", a.payload.shiftCode);
        }
      })

      // Close shift
      .addCase(closeShift.fulfilled, (s) => {
        s.currentShift = null;
        sessionStorage.removeItem("shiftCode");
      })

      // Current shift
      .addCase(fetchCurrentShift.fulfilled, (state, action) => {
        state.currentShift = action.payload;
        if (action.payload?.shiftCode) {
          sessionStorage.setItem("shiftCode", action.payload.shiftCode);
        } else {
          sessionStorage.removeItem("shiftCode");
        }
      })

      // Report
      .addCase(fetchShiftReport.fulfilled, (s, a) => {
        s.shiftReport = a.payload;
      });
  },
});

export default shiftSlice.reducer;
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
  reducers: {
    clearShiftState: (s) => {
      s.currentShift = null;
      s.shiftReport = null;
      s.error = null;
      sessionStorage.removeItem("shiftCode");
    },
  },
  extraReducers: (builder) => {
    builder

      // Open shift
      .addCase(openShift.pending, (s) => {
        s.loading = true;
      })
      .addCase(openShift.fulfilled, (s, a) => {
        s.loading = false;
        s.error = null;
        s.currentShift = a.payload;
        if (a.payload?.shiftCode) {
          sessionStorage.setItem("shiftCode", a.payload.shiftCode);
        }
      })
      .addCase(openShift.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })

      // Close shift
      .addCase(closeShift.fulfilled, (s) => {
        s.currentShift = null;
        s.error = null;
        sessionStorage.removeItem("shiftCode");
      })

      // Current shift
      .addCase(fetchCurrentShift.fulfilled, (state, action) => {
        state.currentShift = action.payload;
        state.error = null;
        if (action.payload?.shiftCode) {
          sessionStorage.setItem("shiftCode", action.payload.shiftCode);
        } else {
          sessionStorage.removeItem("shiftCode");
        }
      })
      .addCase(fetchCurrentShift.rejected, (state, action) => {
        state.currentShift = null;
        state.error = action.payload;
        sessionStorage.removeItem("shiftCode");
      })

      // Report
      .addCase(fetchShiftReport.fulfilled, (s, a) => {
        s.shiftReport = a.payload;
      });
  },
});

export const { clearShiftState } = shiftSlice.actions;
export default shiftSlice.reducer;
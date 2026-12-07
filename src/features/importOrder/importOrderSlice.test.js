import { describe, expect, test } from "vitest";
import importOrderReducer from "./importOrderSlice";
import {
  previewAutoReorder,
  runAutoReorder,
  approveAndSendImportOrder,
} from "./importOrderThunks";

describe("importOrderSlice auto-reorder reducers", () => {
  test("stores preview suggestions on previewAutoReorder.fulfilled", () => {
    const state1 = importOrderReducer(undefined, { type: previewAutoReorder.pending.type });
    expect(state1.autoReorderLoading).toBe(true);

    const suggestions = [{ productId: "p1", suggestedQuantity: 24 }];
    const state2 = importOrderReducer(state1, {
      type: previewAutoReorder.fulfilled.type,
      payload: suggestions,
    });
    expect(state2.autoReorderLoading).toBe(false);
    expect(state2.autoReorderPreview).toEqual(suggestions);
  });

  test("toggles autoReorderRunning across runAutoReorder lifecycle", () => {
    const state1 = importOrderReducer(undefined, { type: runAutoReorder.pending.type });
    expect(state1.autoReorderRunning).toBe(true);

    const state2 = importOrderReducer(state1, {
      type: runAutoReorder.fulfilled.type,
      payload: { createdOrdersCount: 1 },
    });
    expect(state2.autoReorderRunning).toBe(false);
  });

  test("updates matching order on approveAndSendImportOrder.fulfilled", () => {
    const initial = {
      list: [{ id: "io-1", status: "DRAFT", supplierName: "NCC A" }],
      page: 0,
      totalPages: 1,
      totalElements: 1,
      loading: false,
      error: null,
      details: {},
      detailLoading: {},
      confirmedMap: {},
      statistics: null,
      summary: null,
      autoReorderPreview: [],
      autoReorderLoading: false,
      autoReorderRunning: false,
    };

    const updated = {
      id: "io-1",
      status: "RECEIVING",
      supplierName: "NCC A",
      supplierSentTo: "ncc@example.com",
    };

    const next = importOrderReducer(initial, {
      type: approveAndSendImportOrder.fulfilled.type,
      payload: updated,
    });
    expect(next.list[0].status).toBe("RECEIVING");
    expect(next.list[0].supplierSentTo).toBe("ncc@example.com");
  });
});

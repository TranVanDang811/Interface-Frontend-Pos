import React from "react";
import { describe, it, expect, beforeAll } from "vitest";
import { renderToString } from "react-dom/server";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";

beforeAll(() => {
  const createMemStorage = () => {
    const store = new Map();
    return {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
      clear: () => store.clear(),
    };
  };
  if (typeof globalThis.localStorage === "undefined") {
    globalThis.localStorage = createMemStorage();
  }
  if (typeof globalThis.sessionStorage === "undefined") {
    globalThis.sessionStorage = createMemStorage();
  }
});

import POS from "@/layouts/pos";
import PaymentPage from "@/pages/pos/PaymentPage";
import PosManage from "@/pages/pos/PosManage";
import authReducer from "@/features/auth/authSlice";
import userReducer from "@/features/user/userSlice";
import posCartReducer from "@/features/posCart/posCartSlice";
import productReducer from "@/features/product/productSlice";
import categoryReducer from "@/features/category/categorySlice";
import shiftReducer from "@/features/shift/shiftSlice";
import discountReducer from "@/features/discount/discountSlice";
import alertReducer from "@/features/alert/alertSlice";

function createTestStore(roleName = "EMPLOYEE") {
  return configureStore({
    reducer: {
      auth: authReducer,
      user: userReducer,
      posCart: posCartReducer,
      product: productReducer,
      category: categoryReducer,
      shift: shiftReducer,
      discount: discountReducer,
      alert: alertReducer,
    },
    preloadedState: {
      auth: {
        user: { username: "staff01", roles: [{ name: roleName }] },
        token: "test-token",
        refreshToken: "test-refresh",
        loading: false,
        restoringSession: false,
        error: null,
        isAuthenticated: true,
        sessionRestored: true,
      },
      user: {
        currentUser: { id: "u-1", username: "staff01", fullName: "Thu Ngân 1", roles: [{ name: roleName }] },
        customer: null,
        list: [],
      },
      posCart: {
        items: [{ id: "p-1", name: "Cà phê sữa đá", price: 29000, quantity: 2, stock: 10 }],
        customer: null,
        discount: null,
        usedPoints: 0,
      },
      product: { list: [], loading: false },
      category: { list: [], loading: false },
      shift: {
        currentShift: { shiftCode: "SHIFT-POS1-01", terminalId: "POS_1" },
      },
      discount: { activeDiscounts: [], activeLoading: false },
      alert: { alerts: [] },
    },
  });
}

describe("POS & PaymentPage Render Integrity", () => {
  it("renders POS page cleanly without ReferenceError or TDZ runtime crashes", () => {
    const store = createTestStore();
    const html = renderToString(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/pos"]}>
          <POS />
        </MemoryRouter>
      </Provider>
    );
    expect(html).toContain("DANGCAP POS");
    expect(html).toContain("Chi tiết đơn hàng");
  });

  it("renders PaymentPage cleanly without ReferenceError or TDZ runtime crashes", () => {
    const store = createTestStore();
    const html = renderToString(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/pos/payment"]}>
          <PaymentPage />
        </MemoryRouter>
      </Provider>
    );
    expect(html).toContain("Thu Ngân");
    expect(html).toContain("58,000");
  });

  it("dims Shift History for EMPLOYEE and highlights it clearly for MANAGE on PosManage", () => {
    const employeeHtml = renderToString(
      <Provider store={createTestStore("EMPLOYEE")}>
        <MemoryRouter initialEntries={["/pos/manage"]}>
          <PosManage />
        </MemoryRouter>
      </Provider>
    );
    expect(employeeHtml).toContain("Lịch sử kết toán ca");
    expect(employeeHtml).toContain("Chỉ dành cho Quản lý");
    expect(employeeHtml).toContain("cursor-not-allowed");

    const managerHtml = renderToString(
      <Provider store={createTestStore("MANAGE")}>
        <MemoryRouter initialEntries={["/pos/manage"]}>
          <PosManage />
        </MemoryRouter>
      </Provider>
    );
    expect(managerHtml).toContain("Lịch sử kết toán ca");
    expect(managerHtml).not.toContain("Chỉ dành cho Quản lý");
    expect(managerHtml).not.toContain("cursor-not-allowed");
  });
});

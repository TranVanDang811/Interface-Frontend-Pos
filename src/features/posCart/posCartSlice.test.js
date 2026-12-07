import { describe, it, expect } from "vitest";
import posCartReducer, {
  addItem,
  changeQuantity,
  setQuantity,
  updateItemNote,
  removeItem,
  clearCart,
  setCart,
  setCustomer,
  applyDiscount,
  removeDiscount,
  setUsedPoints,
  selectCartSubtotal,
  selectCartTotalItems,
  selectCartFinalTotal,
} from "./posCartSlice";

describe("posCartSlice Reducer & Actions", () => {
  const sampleProduct = {
    id: "prod-1",
    productCode: "CF-DEN",
    name: "Cà phê đen đá",
    price: 25000,
    stock: 10,
    unit: "ly",
  };

  const sampleProduct2 = {
    id: "prod-2",
    productCode: "CF-SUA",
    name: "Cà phê sữa đá",
    price: 29000,
    stock: 5,
    unit: "ly",
  };

  it("should add a product into an empty cart", () => {
    const initialState = { items: [], customer: null, discount: null, usedPoints: 0 };
    const nextState = posCartReducer(initialState, addItem(sampleProduct));

    expect(nextState.items).toHaveLength(1);
    expect(nextState.items[0].id).toBe("prod-1");
    expect(nextState.items[0].quantity).toBe(1);
    expect(nextState.items[0].price).toBe(25000);
  });

  it("should increment quantity when adding the same product", () => {
    const initialState = {
      items: [{ ...sampleProduct, quantity: 1 }],
      customer: null,
      discount: null,
      usedPoints: 0,
    };
    const nextState = posCartReducer(initialState, addItem(sampleProduct));

    expect(nextState.items).toHaveLength(1);
    expect(nextState.items[0].quantity).toBe(2);
  });

  it("should not exceed stock limit when adding items", () => {
    const limitedProduct = { ...sampleProduct, stock: 2 };
    const initialState = {
      items: [{ ...limitedProduct, quantity: 2 }],
      customer: null,
      discount: null,
      usedPoints: 0,
    };
    const nextState = posCartReducer(initialState, addItem(limitedProduct));

    expect(nextState.items[0].quantity).toBe(2);
  });

  it("should update quantity with changeQuantity and remove when qty reaches 0", () => {
    let state = {
      items: [{ ...sampleProduct, quantity: 2 }],
      customer: null,
      discount: null,
      usedPoints: 0,
    };
    state = posCartReducer(state, changeQuantity({ id: "prod-1", delta: -1 }));
    expect(state.items[0].quantity).toBe(1);

    state = posCartReducer(state, changeQuantity({ id: "prod-1", delta: -1 }));
    expect(state.items).toHaveLength(0);
  });

  it("should allow editing item notes (e.g. 70% đường, ít đá)", () => {
    const initialState = {
      items: [{ ...sampleProduct, quantity: 1, note: "" }],
      customer: null,
      discount: null,
      usedPoints: 0,
    };
    const nextState = posCartReducer(
      initialState,
      updateItemNote({ id: "prod-1", note: "Ít đường, nhiều đá" })
    );

    expect(nextState.items[0].note).toBe("Ít đường, nhiều đá");
  });

  it("should calculate correct totals with discount and loyalty points", () => {
    const rootState = {
      posCart: {
        items: [
          { ...sampleProduct, quantity: 2 }, // 50,000
          { ...sampleProduct2, quantity: 1 }, // 29,000 -> Subtotal = 79,000
        ],
        customer: { fullName: "Nguyễn Văn A" },
        discount: { code: "GIAM10K", value: 10000 },
        usedPoints: 5000,
      },
    };

    expect(selectCartTotalItems(rootState)).toBe(3);
    expect(selectCartSubtotal(rootState)).toBe(79000);
    expect(selectCartFinalTotal(rootState)).toBe(64000); // 79,000 - 10,000 - 5,000 = 64,000
  });

  it("should clear cart and reset discounts and points", () => {
    const populatedState = {
      items: [{ ...sampleProduct, quantity: 3 }],
      customer: { fullName: "Test" },
      discount: { code: "DISC", value: 5000 },
      usedPoints: 2000,
    };
    const cleared = posCartReducer(populatedState, clearCart());

    expect(cleared.items).toHaveLength(0);
    expect(cleared.customer).toBeNull();
    expect(cleared.discount).toBeNull();
    expect(cleared.usedPoints).toBe(0);
  });
});

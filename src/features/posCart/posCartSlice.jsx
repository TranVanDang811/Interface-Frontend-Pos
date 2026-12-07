import { createSlice } from "@reduxjs/toolkit";

const CART_STORAGE_KEY = "pos_active_cart";

const loadInitialCart = () => {
  try {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          items: Array.isArray(parsed.items) ? parsed.items : [],
          customer: parsed.customer || null,
          discount: parsed.discount || null,
          usedPoints: Number(parsed.usedPoints) || 0,
        };
      }
    }
  } catch (err) {
    console.warn("Could not load cart from storage:", err);
  }
  return {
    items: [],
    customer: null,
    discount: null,
    usedPoints: 0,
  };
};

const persistCart = (state) => {
  try {
    if (typeof window !== "undefined") {
      sessionStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify({
          items: state.items,
          customer: state.customer,
          discount: state.discount,
          usedPoints: state.usedPoints,
        })
      );
    }
  } catch (err) {
    console.warn("Could not persist cart:", err);
  }
};

const initialState = loadInitialCart();

const posCartSlice = createSlice({
  name: "posCart",
  initialState,
  reducers: {
    addItem: (state, action) => {
      const product = action.payload;
      const effectiveStock =
        product?.productType === "PREPARED" && product?.availableServings != null
          ? product.availableServings
          : product?.stock;
      if (!product || (effectiveStock != null && effectiveStock <= 0)) {
        return;
      }

      const existing = state.items.find((i) => i.id === product.id);

      if (existing) {
        if (existing.stock != null && existing.quantity >= existing.stock) {
          return;
        }
        existing.quantity += 1;
      } else {
        state.items.push({
          id: product.id,
          productCode: product.productCode || "",
          name: product.name,
          price: Number(product.price) || 0,
          image: product.imageUrl || product.image || "",
          stock: effectiveStock != null ? effectiveStock : null,
          quantity: 1,
          unit: product.unit || "món",
          note: product.note || "",
        });
      }
      persistCart(state);
    },

    changeQuantity: (state, action) => {
      const { id, delta } = action.payload || {};
      const item = state.items.find((i) => i.id === id);

      if (item) {
        if (delta > 0 && item.stock != null && item.quantity >= item.stock) {
          return;
        }
        item.quantity += delta;

        if (item.quantity <= 0) {
          state.items = state.items.filter((i) => i.id !== id);
        }
      }
      persistCart(state);
    },

    setQuantity: (state, action) => {
      const { id, quantity } = action.payload || {};
      const num = parseInt(quantity, 10);
      const item = state.items.find((i) => i.id === id);

      if (item) {
        if (isNaN(num) || num <= 0) {
          state.items = state.items.filter((i) => i.id !== id);
        } else {
          const maxStock = item.stock != null ? item.stock : Infinity;
          item.quantity = Math.min(num, maxStock);
        }
      }
      persistCart(state);
    },

    updateItemNote: (state, action) => {
      const { id, note } = action.payload || {};
      const item = state.items.find((i) => i.id === id);
      if (item) {
        item.note = typeof note === "string" ? note.trim() : "";
      }
      persistCart(state);
    },

    removeItem: (state, action) => {
      const id = action.payload;
      state.items = state.items.filter((i) => i.id !== id);
      persistCart(state);
    },

    clearCart: (state) => {
      state.items = [];
      state.customer = null;
      state.discount = null;
      state.usedPoints = 0;
      persistCart(state);
    },

    setCart: (state, action) => {
      state.items = Array.isArray(action.payload) ? action.payload : [];
      persistCart(state);
    },

    setCustomer: (state, action) => {
      state.customer = action.payload || null;
      persistCart(state);
    },

    clearCustomer: (state) => {
      state.customer = null;
      state.usedPoints = 0;
      persistCart(state);
    },

    applyDiscount: (state, action) => {
      state.discount = action.payload || null;
      persistCart(state);
    },

    removeDiscount: (state) => {
      state.discount = null;
      persistCart(state);
    },

    setUsedPoints: (state, action) => {
      state.usedPoints = Math.max(0, Number(action.payload) || 0);
      persistCart(state);
    },
  },
});

export const {
  addItem,
  changeQuantity,
  setQuantity,
  updateItemNote,
  removeItem,
  clearCart,
  setCart,
  setCustomer,
  clearCustomer,
  applyDiscount,
  removeDiscount,
  setUsedPoints,
} = posCartSlice.actions;

// --- Selectors ---
export const selectCartItems = (state) => state.posCart?.items || [];
export const selectCartTotalItems = (state) =>
  (state.posCart?.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
export const selectCartSubtotal = (state) =>
  (state.posCart?.items || []).reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
    0
  );
export const selectCartCustomer = (state) => state.posCart?.customer;
export const selectCartDiscount = (state) => state.posCart?.discount;
export const selectCartUsedPoints = (state) => state.posCart?.usedPoints || 0;
export const selectCartFinalTotal = (state) => {
  const subtotal = selectCartSubtotal(state);
  const discountVal = Number(state.posCart?.discount?.value) || 0;
  const pointsVal = Number(state.posCart?.usedPoints) || 0;
  return Math.max(0, subtotal - discountVal - pointsVal);
};

export default posCartSlice.reducer;

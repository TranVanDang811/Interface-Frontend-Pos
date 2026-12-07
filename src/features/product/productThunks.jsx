import { createAsyncThunk } from "@reduxjs/toolkit";
import productAPI from "./productAPI";

// Fetch products
export const fetchProducts = createAsyncThunk(
  "product/fetchProducts",
  async (params = {}, { rejectWithValue }) => {
    try {
      let res;

      // nếu có filter → gọi API filter
      if (
        params.productCode ||
        params.keyword ||
        params.categoryName ||
        params.status ||
        params.price
      ) {
        res = await productAPI.filterProducts(params);
      } else {
        const { page = 1, size = 5 } = params;
        res = await productAPI.getProducts(page, size);
      }

      return res.result || res;
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// Create product
export const createProduct = createAsyncThunk(
  "product/create",
  async ({ product, image }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("product", JSON.stringify(product));

      if (image) {
        formData.append("images", image);
      }

      return await productAPI.createProduct(formData);
    } catch (error) {
      return rejectWithValue(error.response?.data || "Create failed");
    }
  }
);

// Update product
export const updateProduct = createAsyncThunk(
  "product/update",
  async ({ id, product, image }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("product", JSON.stringify(product));

      if (image) {
        formData.append("images", image);
      }

      const res = await productAPI.updateProduct(id, formData);
      return res.result || res;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Update failed");
    }
  }
);

// Update auto-reorder thresholds only (ADMIN / MANAGE)
export const updateAutoReorderSettings = createAsyncThunk(
  "product/updateAutoReorderSettings",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await productAPI.updateAutoReorderSettings(id, data);
      return res.result || res;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Update auto-reorder failed");
    }
  }
);

// Update prepared product BOM recipe (ADMIN only)
export const updateProductRecipes = createAsyncThunk(
  "product/updateProductRecipes",
  async ({ id, items }, { rejectWithValue }) => {
    try {
      const res = await productAPI.updateProductRecipes(id, items);
      return res.result || res;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Update product recipes failed");
    }
  }
);

// Delete product
export const deleteProduct = createAsyncThunk(
  "product/deleteProduct",
  async (id, { rejectWithValue }) => {
    try {
      await productAPI.deleteProduct(id);
      return id;
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// Change status
export const changeProductStatus = createAsyncThunk(
  "product/changeStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const res = await productAPI.changeStatus(id, status);
      return res.result || res;
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// Filter products
export const filterProducts = createAsyncThunk(
  "product/filterProducts",
  async (params, { rejectWithValue }) => {
    try {
      const res = await productAPI.filterProducts(params);
      return res.result || res;
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// Statistics
export const fetchProductStatistics = createAsyncThunk(
  "product/statistics",
  async (_, { rejectWithValue }) => {
    try {
      const res = await productAPI.getStatistics();
      return res.result || res;
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// Search by productCode
export const searchProductByCode = createAsyncThunk(
  "product/searchByCode",
  async (productCode, { rejectWithValue }) => {
    try {
      const res = await productAPI.getProductByCode(productCode);
      return res.result || res;
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

export const fetchProductsBySupplier = createAsyncThunk(
  "product/fetchBySupplier",
  async (supplierId, { rejectWithValue }) => {
    try {
      const res = await productAPI.getProductsBySupplier(supplierId);
      return res.result || res;
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

// Auto-generate 6-digit product code by category
export const generateProductCode = createAsyncThunk(
  "product/generateCode",
  async (categoryName, { rejectWithValue }) => {
    try {
      const res = await productAPI.generateProductCode(categoryName);
      return res.result || res;
    } catch (e) {
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

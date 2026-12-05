import { createAsyncThunk } from "@reduxjs/toolkit";
import authAPI from "./authAPI";
import userAPI from "@/features/user/userAPI";
import { setTokens, clearTokens, getToken, getRefreshToken } from "@/services/axiosInstance";

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      // 1. Đăng nhập lấy token
      const authRes = await authAPI.login(credentials);
      const authPayload = authRes.result || authRes;

      const token = authPayload.token || authPayload.accessToken;
      const refreshToken = authPayload.refreshToken;

      // 2. Lưu token vào sessionStorage (tab-isolated)
      setTokens({ token, refreshToken });

      // 3. Lấy thông tin user
      const userRes = await userAPI.getMyInfo();
      const user = userRes.result || userRes;

      return {
        token,
        refreshToken,
        user,
      };
    } catch (e) {
      clearTokens();
      const errCode = e.response?.data?.code;
      const rawMessage = e.response?.data?.message || e.message || "";
      const trimmed = typeof rawMessage === "string" ? rawMessage.trim() : "";
      const lower = trimmed.toLowerCase();
      if (!trimmed || lower === "unauthenticated" || lower.includes("status code 401")) {
        return rejectWithValue("Sai tên đăng nhập hoặc mật khẩu. Vui lòng kiểm tra lại!");
      }
      if (lower === "user not found") {
        return rejectWithValue("Tài khoản không tồn tại hoặc chưa được đăng ký!");
      }
      if ((errCode === 2001 || errCode === 4001) && trimmed.includes(": ")) {
        const detail = trimmed.split(": ").slice(1).join(": ").trim();
        if (detail) return rejectWithValue(detail);
      }
      return rejectWithValue(trimmed);
    }
  }
);

export const refreshToken = createAsyncThunk(
  "auth/refresh",
  async (_, { rejectWithValue }) => {
    try {
      const currentRefreshToken = getRefreshToken();
      if (!currentRefreshToken) throw new Error("No refresh token");

      const res = await authAPI.refresh({ token: currentRefreshToken }); 

      const payload = res.result || res;

      const newToken = payload.token || payload.accessToken;
      const newRefreshToken = payload.refreshToken;

      setTokens({ token: newToken, refreshToken: newRefreshToken });

      return { token: newToken, refreshToken: newRefreshToken };
    } catch (e) {
      clearTokens();
      return rejectWithValue(
        e.response?.data?.message || e.message || "Refresh thất bại"
      );
    }
  }
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (payload, { rejectWithValue }) => {
    try {
      const token = getToken();
      const refreshToken = getRefreshToken();
      if (token || refreshToken) {
        await authAPI.logout(payload || { token, refreshToken });
      }
    } catch (e) {
      console.error("Logout API error:", e);
    } finally {
      clearTokens();
    }
  }
);

// Thunk để khôi phục session từ storage (sessionStorage ưu tiên)
export const restoreSession = createAsyncThunk(
  "auth/restoreSession",
  async (_, { rejectWithValue }) => {
    try {
      const token = getToken();
      const refreshToken = getRefreshToken();

      if (!token) {
        return rejectWithValue("No token found");
      }

      // Verify token bằng cách gọi API getMyInfo
      const userRes = await userAPI.getMyInfo();
      const user = userRes.result || userRes;

      return {
        token,
        refreshToken,
        user,
      };
    } catch (e) {
      clearTokens();
      return rejectWithValue(e.response?.data || e.message);
    }
  }
);

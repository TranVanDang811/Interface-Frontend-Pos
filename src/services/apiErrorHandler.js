/**
 * Standardized API Error Handler for Đẳng Cấp Coffee POS
 * Extracts clean, localized, and actionable error messages from HTTP / Axios errors
 * Prevents displaying raw stack traces, [object Object], or unhandled exceptions.
 */

export const ERROR_MESSAGES = {
  NETWORK_ERROR: "Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng hoặc thử lại.",
  TIMEOUT: "Yêu cầu đã quá thời gian chờ (15s). Vui lòng kiểm tra lại đường truyền.",
  UNAUTHORIZED: "Phiên đăng nhập đã hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại.",
  FORBIDDEN: "Bạn không có quyền thực hiện thao tác này (Cần quyền Quản lý/Admin).",
  NOT_FOUND: "Dữ liệu yêu cầu không tồn tại hoặc đã bị xóa.",
  CONFLICT: "Dữ liệu bị trùng lặp hoặc xung đột với giao dịch khác.",
  RATE_LIMITED: "Hệ thống đang bận hoặc bạn đã thao tác quá nhanh. Vui lòng đợi trong giây lát.",
  SERVER_ERROR: "Máy chủ POS đang gặp sự cố nội bộ. Vui lòng liên hệ kỹ thuật.",
  DEFAULT: "Đã xảy ra lỗi không xác định. Vui lòng thử lại.",
};

function normalizeRawAuthText(msg) {
  if (typeof msg !== "string") return msg;
  const trimmed = msg.trim();
  if (!trimmed) return trimmed;
  const lower = trimmed.toLowerCase();
  if (lower === "unauthenticated" || lower === "unauthorized") {
    return ERROR_MESSAGES.UNAUTHORIZED;
  }
  if (lower === "user not found") {
    return "Tài khoản không tồn tại hoặc chưa được đăng ký.";
  }
  return trimmed;
}

/**
 * Extracts a friendly human-readable Vietnamese error string from an error object.
 * @param {any} error Axios error or generic Error
 * @param {string} [fallback] Fallback message if no message can be extracted
 * @returns {string} Clean error message
 */
export function getErrorMessage(error, fallback = ERROR_MESSAGES.DEFAULT) {
  if (!error) return fallback;

  // 1. Direct string error
  if (typeof error === "string") return normalizeRawAuthText(error);

  // 2. Axios Network or Timeout error
  if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
    return ERROR_MESSAGES.TIMEOUT;
  }
  if (error.message === "Network Error" || (!error.response && error.request)) {
    return ERROR_MESSAGES.NETWORK_ERROR;
  }

  // 3. Response from Backend (Spring ApiResponse format: { code, message, errors })
  const response = error.response;
  if (response?.data) {
    const data = response.data;

    // Direct message in ApiResponse
    if (typeof data.message === "string" && data.message.trim()) {
      return normalizeRawAuthText(data.message);
    }

    // Validation errors map or array
    if (data.errors) {
      if (Array.isArray(data.errors) && data.errors.length > 0) {
        return data.errors.map((e) => (typeof e === "string" ? e : e.defaultMessage || e.message)).filter(Boolean).join(", ");
      }
      if (typeof data.errors === "object") {
        const errValues = Object.values(data.errors).filter(Boolean);
        if (errValues.length > 0) return errValues.join(", ");
      }
    }

    // Spring standard error attribute
    if (typeof data.error === "string" && data.error.trim()) {
      return data.error;
    }
  }

  // 4. HTTP Status Code fallbacks
  if (response?.status) {
    switch (response.status) {
      case 400:
        return "Yêu cầu không hợp lệ. Vui lòng kiểm tra lại thông tin nhập.";
      case 401:
        return ERROR_MESSAGES.UNAUTHORIZED;
      case 403:
        return ERROR_MESSAGES.FORBIDDEN;
      case 404:
        return ERROR_MESSAGES.NOT_FOUND;
      case 409:
        return ERROR_MESSAGES.CONFLICT;
      case 429:
        return ERROR_MESSAGES.RATE_LIMITED;
      case 500:
      case 502:
      case 503:
      case 504:
        return ERROR_MESSAGES.SERVER_ERROR;
      default:
        break;
    }
  }

  // 5. Standard Error instance
  if (error.message && typeof error.message === "string") {
    return normalizeRawAuthText(error.message);
  }

  return fallback;
}

/**
 * Checks whether an error is due to authentication failure (401)
 */
export function isAuthError(error) {
  return error?.response?.status === 401;
}

/**
 * Checks whether an error is due to insufficient role permissions (403)
 */
export function isForbiddenError(error) {
  return error?.response?.status === 403;
}

/**
 * Checks whether an error is due to network loss or unreachable host
 */
export function isNetworkError(error) {
  return error?.message === "Network Error" || (!error?.response && Boolean(error?.request));
}

/**
 * Checks whether an error is rate limited (429)
 */
export function isRateLimitError(error) {
  return error?.response?.status === 429;
}

export default {
  getErrorMessage,
  isAuthError,
  isForbiddenError,
  isNetworkError,
  isRateLimitError,
  ERROR_MESSAGES,
};

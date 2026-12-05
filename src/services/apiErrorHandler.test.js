import { describe, it, expect } from "vitest";
import {
  getErrorMessage,
  isAuthError,
  isForbiddenError,
  isNetworkError,
  isRateLimitError,
  ERROR_MESSAGES,
} from "./apiErrorHandler";

describe("apiErrorHandler utility", () => {
  it("should extract error message from Spring ApiResponse", () => {
    const error = {
      response: {
        status: 400,
        data: {
          code: 1005,
          message: "Sản phẩm Cà phê muối đã hết hàng",
        },
      },
    };
    expect(getErrorMessage(error)).toBe("Sản phẩm Cà phê muối đã hết hàng");
  });

  it("should handle network connection loss gracefully", () => {
    const error = {
      message: "Network Error",
    };
    expect(getErrorMessage(error)).toBe(ERROR_MESSAGES.NETWORK_ERROR);
    expect(isNetworkError(error)).toBe(true);
  });

  it("should handle timeout gracefully", () => {
    const error = {
      code: "ECONNABORTED",
      message: "timeout of 15000ms exceeded",
    };
    expect(getErrorMessage(error)).toBe(ERROR_MESSAGES.TIMEOUT);
  });

  it("should identify 401 Unauthorized errors", () => {
    const error = { response: { status: 401 } };
    expect(isAuthError(error)).toBe(true);
    expect(getErrorMessage(error)).toBe(ERROR_MESSAGES.UNAUTHORIZED);
  });

  it("should identify 403 Forbidden errors", () => {
    const error = { response: { status: 403 } };
    expect(isForbiddenError(error)).toBe(true);
    expect(getErrorMessage(error)).toBe(ERROR_MESSAGES.FORBIDDEN);
  });

  it("should identify 429 Rate limited errors", () => {
    const error = { response: { status: 429 } };
    expect(isRateLimitError(error)).toBe(true);
    expect(getErrorMessage(error)).toBe(ERROR_MESSAGES.RATE_LIMITED);
  });

  it("should translate raw 'Unauthenticated' message into clear Vietnamese", () => {
    const error = {
      response: {
        status: 401,
        data: {
          code: 2001,
          message: "Unauthenticated",
        },
      },
    };
    expect(getErrorMessage(error)).toBe(ERROR_MESSAGES.UNAUTHORIZED);
    expect(getErrorMessage("Unauthenticated")).toBe(ERROR_MESSAGES.UNAUTHORIZED);
  });

  it("should fallback to default error message if error is null/undefined", () => {
    expect(getErrorMessage(null)).toBe(ERROR_MESSAGES.DEFAULT);
  });
});

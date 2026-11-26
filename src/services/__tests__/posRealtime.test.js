import { describe, it, expect, vi } from "vitest";
import { realtimeClient } from "../posRealtimeService";

describe("posRealtimeService Event System", () => {
  it("should register and trigger event listeners", () => {
    const callback = vi.fn();
    const unsubscribe = realtimeClient.on("TEST_EVENT", callback);

    realtimeClient.emit("TEST_EVENT", { message: "Hello POS" });

    expect(callback).toHaveBeenCalledWith({ message: "Hello POS" });

    // Test unsubscribe
    unsubscribe();
    realtimeClient.emit("TEST_EVENT", { message: "After unsubscribe" });
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("should track connection status correctly", () => {
    const status = realtimeClient.getStatus();
    expect(status).toHaveProperty("connected");
    expect(status).toHaveProperty("reconnectAttempts");
  });
});

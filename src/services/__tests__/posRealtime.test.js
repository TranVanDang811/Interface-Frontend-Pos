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

  it("should parse incoming STOMP MESSAGE frame and dispatch to topic channel", () => {
    const paymentListener = vi.fn();
    const allListener = vi.fn();

    const unsub1 = realtimeClient.on("PAYMENTS", paymentListener);
    const unsub2 = realtimeClient.on("ALL", allListener);

    const stompFrame =
      "MESSAGE\n" +
      "destination:/topic/payments\n" +
      "content-type:application/json\n" +
      "subscription:sub-1\n\n" +
      JSON.stringify({
        eventType: "PAYMENT_COMPLETED",
        channel: "PAYMENTS",
        payload: { orderId: 101, amount: 50000 },
      }) +
      "\0";

    realtimeClient.handleRawMessage(stompFrame);

    expect(paymentListener).toHaveBeenCalledTimes(1);
    expect(paymentListener).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: "PAYMENT_COMPLETED",
        channel: "PAYMENTS",
      })
    );
    expect(allListener).toHaveBeenCalledTimes(1);

    unsub1();
    unsub2();
  });
});

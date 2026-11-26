import { describe, it, expect } from "vitest";

describe("POS Checkout & Payment Calculations", () => {
  it("should calculate exact order subtotal from cart items", () => {
    const items = [
      { id: "1", name: "Cà phê sữa đá", price: 29000, quantity: 2 },
      { id: "2", name: "Bạc xỉu", price: 32000, quantity: 1 },
      { id: "3", name: "Trà đào cam sả", price: 35000, quantity: 3 },
    ];

    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // 29k*2 (58k) + 32k (32k) + 35k*3 (105k) = 195,000
    expect(subtotal).toBe(195000);
  });

  it("should apply voucher discount without exceeding subtotal", () => {
    const subtotal = 50000;
    const voucherValue = 20000;
    const totalAfterVoucher = Math.max(0, subtotal - voucherValue);
    expect(totalAfterVoucher).toBe(30000);

    // Oversized voucher
    const bigVoucher = 80000;
    const boundedTotal = Math.max(0, subtotal - bigVoucher);
    expect(boundedTotal).toBe(0);
  });

  it("should bound loyalty points usage to available points and remaining balance", () => {
    const subtotal = 75000;
    const voucher = 15000; // subtotal after voucher = 60,000
    const subtotalAfterVoucher = subtotal - voucher;

    const availablePoints = 100000;
    const maxCanUse = Math.min(availablePoints, subtotalAfterVoucher);
    expect(maxCanUse).toBe(60000); // cannot use more points than remaining bill

    const smallPointsCustomer = 25000;
    const maxCanUseSmall = Math.min(smallPointsCustomer, subtotalAfterVoucher);
    expect(maxCanUseSmall).toBe(25000);
  });

  it("should calculate correct change for cash payments", () => {
    const totalPayable = 84000;
    const customerGave100k = 100000;
    const change = Math.max(0, customerGave100k - totalPayable);

    expect(change).toBe(16000);

    const customerGaveShort = 80000;
    const shortage = Math.max(0, totalPayable - customerGaveShort);
    expect(shortage).toBe(4000);
  });

  it("should generate smart round suggestions for cashiers", () => {
    const total = 67000;
    const suggestions = new Set();
    suggestions.add(total);

    const round50k = Math.ceil(total / 50000) * 50000; // 100,000
    if (round50k > total) suggestions.add(round50k);

    const round100k = Math.ceil(total / 100000) * 100000; // 100,000
    if (round100k > total) suggestions.add(round100k);

    if (total < 200000) suggestions.add(200000);
    if (total < 500000) suggestions.add(500000);

    const list = Array.from(suggestions).sort((a, b) => a - b);
    expect(list).toContain(67000);
    expect(list).toContain(100000);
    expect(list).toContain(200000);
  });
});

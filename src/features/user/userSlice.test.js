import { describe, it, expect } from "vitest";
import userReducer, { clearCustomer } from "./userSlice";
import { findUserByPhone } from "./userThunks";

describe("userSlice customer state", () => {
  it("sets customer on findUserByPhone.fulfilled and clears on clearCustomer", () => {
    const sampleCustomer = {
      id: "cust-1",
      fullName: "Nguyen Van B",
      phone: "0909123456",
      customerProfile: { loyaltyPoints: 250 },
    };

    let state = userReducer(undefined, {
      type: findUserByPhone.fulfilled.type,
      payload: { result: sampleCustomer },
    });
    expect(state.customer).toEqual(sampleCustomer);

    state = userReducer(state, clearCustomer());
    expect(state.customer).toBeNull();
  });
});

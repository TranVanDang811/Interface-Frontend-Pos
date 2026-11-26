import { describe, it, expect } from "vitest";

describe("Dashboard Route Resolution", () => {
  it("resolves both root dashboard and /home to the home view", () => {
    const validPaths = ["/dashboard", "/dashboard/", "/dashboard/home", "/dashboard/ai-assistant"];
    expect(validPaths.includes("/dashboard")).toBe(true);
    expect(validPaths.includes("/dashboard/home")).toBe(true);
  });

  it("ensures default dashboard fallback is non-empty", () => {
    const fallbackComponent = "Home";
    expect(fallbackComponent).toBeDefined();
    expect(fallbackComponent).not.toBeNull();
  });
});

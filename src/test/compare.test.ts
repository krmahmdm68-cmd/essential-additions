import { describe, expect, it } from "vitest";
import { COMPARE_LIMIT, toggleCompareId } from "@/lib/compare";

describe("product comparison", () => {
  it("allows at most three products", () => {
    const result = toggleCompareId(["one", "two", "three"], "four");
    expect(COMPARE_LIMIT).toBe(3);
    expect(result.status).toBe("limit");
    expect(result.ids).toEqual(["one", "two", "three"]);
  });

  it("removes a product that is already selected", () => {
    expect(toggleCompareId(["one", "two"], "one")).toEqual({ ids: ["two"], status: "removed" });
  });
});

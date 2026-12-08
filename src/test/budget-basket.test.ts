import { describe, expect, it } from "vitest";
import { buildBudgetBasket } from "@/lib/budget-basket";
import type { Product } from "@/data/store";

const makeProduct = (id: string, categoryId: string, price: number): Product => ({ id, name: id, categoryId, price, unit: "قطعة", image: "/product.jpg" });
const catalog = [
  makeProduct("rice", "grocery", 40),
  makeProduct("oil", "oils", 90),
  makeProduct("vegetables", "vegetables", 25),
  makeProduct("soap", "cleaning", 35),
  makeProduct("tissues", "household", 30),
];

describe("budget basket", () => {
  it("never spends more than the selected budget", () => {
    const lines = buildBudgetBasket(catalog, { budget: 100, household: 4, goal: "mixed" });
    const total = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
    expect(lines.length).toBeGreaterThan(0);
    expect(total).toBeLessThanOrEqual(100);
  });

  it("only selects categories belonging to the chosen goal", () => {
    const lines = buildBudgetBasket(catalog, { budget: 300, household: 3, goal: "cleaning" });
    expect(lines.length).toBe(2);
    expect(lines.every((line) => ["cleaning", "household", "personal-care"].includes(line.product.categoryId))).toBe(true);
  });

  it("returns an empty basket when no suitable product fits", () => {
    expect(buildBudgetBasket(catalog, { budget: 10, household: 2, goal: "mixed" })).toEqual([]);
  });
});

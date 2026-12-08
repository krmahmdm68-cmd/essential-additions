import { popularProductIds, type Product } from "@/data/store";

export type BudgetGoal = "mixed" | "food" | "essentials" | "cleaning";

export type BudgetOptions = {
  budget: number;
  household: number;
  goal: BudgetGoal;
};

const goalCategories: Record<BudgetGoal, string[]> = {
  mixed: ["grocery", "rice-pasta", "oils", "vegetables", "dairy", "meat-poultry", "cleaning", "personal-care"],
  food: ["vegetables", "fruits", "meat-poultry", "rice-pasta", "grocery", "dairy", "breakfast", "bakery"],
  essentials: ["grocery", "rice-pasta", "oils", "canned-food", "bakery", "cleaning", "household"],
  cleaning: ["cleaning", "household", "personal-care"],
};

export function buildBudgetBasket(products: Product[], options: BudgetOptions) {
  const budget = Math.floor(options.budget);
  if (!Number.isFinite(budget) || budget <= 0) return [] as { product: Product; qty: number }[];

  const household = Math.max(1, Math.min(8, Math.round(options.household) || 1));
  const allowed = new Set(goalCategories[options.goal]);
  const pool = products.filter((product) =>
    allowed.has(product.categoryId) && product.stock !== 0 && product.price > 0 && product.price <= budget,
  );
  const maxItems = Math.min(pool.length, Math.min(12, household + 4));
  const selected: Product[] = [];
  const covered = new Set<string>();
  let spent = 0;

  while (selected.length < maxItems) {
    const remaining = budget - spent;
    const candidates = pool
      .filter((product) => !selected.some((item) => item.id === product.id) && product.price <= remaining)
      .sort((a, b) => valueScore(b, covered, budget) - valueScore(a, covered, budget));
    const next = candidates[0];
    if (!next) break;
    selected.push(next);
    covered.add(next.categoryId);
    spent += next.price;
  }

  return selected.map((product) => ({ product, qty: 1 }));
}

function valueScore(product: Product, covered: Set<string>, budget: number) {
  const discount = product.oldPrice ? (product.oldPrice - product.price) / product.oldPrice : 0;
  const popular = popularProductIds.includes(product.id) ? 30 : 0;
  const newCategory = covered.has(product.categoryId) ? 0 : 1000;
  return newCategory + discount * 200 + popular + (1 - product.price / budget) * 10;
}

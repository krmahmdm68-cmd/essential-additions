import { categories, popularProductIds, type Product } from "@/data/store";

export type SortOption = "recommended" | "popular" | "newest" | "price-asc" | "price-desc" | "discount";

export type ProductQuery = {
  categoryId?: string;
  query?: string;
  sort?: SortOption;
  onlyOffers?: boolean;
};

export const normalizeArabic = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u065F]/g, "");

export function queryProducts(items: Product[], options: ProductQuery = {}) {
  const term = normalizeArabic(options.query ?? "");
  const filtered = items.filter((product) => {
    const category = categories.find((item) => item.id === product.categoryId);
    const matchesCategory = !options.categoryId || product.categoryId === options.categoryId;
    const matchesOffer = !options.onlyOffers || Boolean(product.oldPrice);
    const searchable = normalizeArabic(`${product.name} ${category?.name ?? ""}`);
    return matchesCategory && matchesOffer && (!term || searchable.includes(term));
  });

  switch (options.sort) {
    case "price-asc":
      return filtered.sort((a, b) => a.price - b.price);
    case "price-desc":
      return filtered.sort((a, b) => b.price - a.price);
    case "discount":
      return filtered.sort((a, b) => {
        const discountA = a.oldPrice ? (a.oldPrice - a.price) / a.oldPrice : 0;
        const discountB = b.oldPrice ? (b.oldPrice - b.price) / b.oldPrice : 0;
        return discountB - discountA;
      });
    case "popular":
      return filtered.sort((a, b) => {
        const indexA = popularProductIds.indexOf(a.id);
        const indexB = popularProductIds.indexOf(b.id);
        return (indexA < 0 ? 9999 : indexA) - (indexB < 0 ? 9999 : indexB);
      });
    case "newest":
      return filtered.sort((a,b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
    default:
      return filtered;
  }
}

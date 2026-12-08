import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { getCatalog } from "./store.functions";

export type Suggestion = { id: string; qty: number; reason: string };

export async function suggestProducts(need: string): Promise<{ intro: string; items: Suggestion[]; error?: string }> {
  const { products, categories } = await getCatalog();
  const catalog = products
    .map((p) => `${p.id} | ${p.name} | ${categories.find((c) => c.id === p.categoryId)?.name ?? ""} | ${p.price} ج.م / ${p.unit}`)
    .join("\n");
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions:
        "أنت مساعد تسوق في سوبر ماركت أبو عمار. اقترح منتجات من الكتالوج فقط باستخدام الـ id الموجود. اكتب بالعامية المصرية باختصار. لا تقترح أكثر من 15 منتج.\n\nالكتالوج (id | الاسم | القسم | السعر):\n" + catalog,
      input: [{ role: "user", content: need }],
      text: {
        format: {
          type: "json_schema",
          name: "suggestions",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            required: ["intro", "items"],
            properties: {
              intro: { type: "string" },
              items: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["id", "qty", "reason"],
                  properties: { id: { type: "string" }, qty: { type: "integer" }, reason: { type: "string" } },
                },
              },
            },
          },
        },
      },
    });
    let text = "";
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") text += ev.delta;
    }
    const parsed = JSON.parse(text) as { intro: string; items: Suggestion[] };
    const ids = new Set(products.map((p) => p.id));
    return {
      intro: parsed.intro,
      items: parsed.items.filter((i) => ids.has(i.id)).map((i) => ({ ...i, qty: Math.min(Math.max(1, i.qty), 20) })),
    };
  } catch (e) {
    console.error("assistant failed", e instanceof GatewayError ? `${e.code} ${e.httpStatus}` : e);
    const credits = e instanceof GatewayError && e.httpStatus === 402;
    return { intro: "", items: [], error: credits ? "الخدمة متوقفة مؤقتاً" : "حصلت مشكلة، جرب تاني" };
  }
}

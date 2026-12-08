import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const askAssistant = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ need: z.string().trim().min(3).max(1000) }).parse(d))
  .handler(async ({ data }) => { const { suggestProducts } = await import("./assistant.server"); return suggestProducts(data.need); });

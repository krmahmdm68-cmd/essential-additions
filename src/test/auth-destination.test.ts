import { describe, expect, it } from "vitest";
import { postAuthPath } from "@/lib/auth-destination";

describe("post-auth destination", () => {
  it("sends an admin straight to the dashboard after registration", () => {
    expect(postAuthPath(true)).toBe("/admin");
  });

  it("sends a regular customer to their account", () => {
    expect(postAuthPath(false)).toBe("/account");
  });
});

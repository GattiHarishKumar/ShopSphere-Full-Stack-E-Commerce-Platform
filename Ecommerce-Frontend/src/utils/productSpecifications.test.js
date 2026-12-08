import { describe, expect, it } from "vitest";
import {
  buildProductSpecifications,
  parseProductSpecifications,
} from "./productSpecifications";

describe("parseProductSpecifications", () => {
  it("accepts size, color, and a non-empty feature list", () => {
    expect(
      parseProductSpecifications(
        JSON.stringify({
          size: "14-inch display",
          color: "Silver",
          features: ["Wi-Fi 6"],
        })
      )
    ).toEqual({
      size: "14-inch display",
      color: "Silver",
      features: ["Wi-Fi 6"],
    });
  });

  it("rejects malformed JSON and missing required specification fields", () => {
    expect(() => parseProductSpecifications("{invalid")).toThrow(
      "Specifications must be valid JSON."
    );
    expect(() =>
      parseProductSpecifications(JSON.stringify({ size: "14-inch", features: ["Wi-Fi"] }))
    ).toThrow("Specifications must include a color.");
    expect(() =>
      parseProductSpecifications(JSON.stringify({ size: "14-inch", color: "Silver", features: [] }))
    ).toThrow("Specifications must include at least one feature.");
  });

  it("builds specifications from comma- or line-separated feature text", () => {
    expect(
      buildProductSpecifications({
        size: "15.6-inch",
        color: "Graphite",
        features: "Full HD display, 16 GB memory\nBacklit keyboard",
      })
    ).toEqual({
      size: "15.6-inch",
      color: "Graphite",
      features: ["Full HD display", "16 GB memory", "Backlit keyboard"],
    });
  });
});

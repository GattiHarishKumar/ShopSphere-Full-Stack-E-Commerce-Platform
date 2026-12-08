export const parseProductSpecifications = (value) => {
  let specifications;
  try {
    specifications = JSON.parse(value);
  } catch {
    throw new Error("Specifications must be valid JSON.");
  }

  if (!specifications || Array.isArray(specifications) || typeof specifications !== "object") {
    throw new Error("Specifications must be a JSON object.");
  }
  if (typeof specifications.size !== "string" || !specifications.size.trim()) {
    throw new Error("Specifications must include a size.");
  }
  if (typeof specifications.color !== "string" || !specifications.color.trim()) {
    throw new Error("Specifications must include a color.");
  }
  if (
    !Array.isArray(specifications.features) ||
    specifications.features.length === 0 ||
    specifications.features.some((feature) => typeof feature !== "string" || !feature.trim())
  ) {
    throw new Error("Specifications must include at least one feature.");
  }

  return specifications;
};

export const buildProductSpecifications = ({ size, color, features }) => {
  const featureList = String(features ?? "")
    .split(/[,\n]/)
    .map((feature) => feature.trim())
    .filter(Boolean);

  return parseProductSpecifications(
    JSON.stringify({
      size: String(size ?? "").trim(),
      color: String(color ?? "").trim(),
      features: featureList,
    })
  );
};

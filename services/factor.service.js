
export const extractFactors = (answers, options = {}) => {
  const factors = [];
  const normalized = {};

  // Normalize keys & values robustly (works even if answers is Object.create(null))
  for (const rawKey in answers) {
    if (!Object.prototype.hasOwnProperty.call(answers, rawKey)) continue;
    const key = String(rawKey).toLowerCase().trim();
    let val = answers[rawKey];

    if (val === null || val === undefined) {
      normalized[key] = "";
      continue;
    }
    if (typeof val === "boolean") normalized[key] = val ? "true" : "false";
    else if (typeof val === "number") normalized[key] = String(val);
    else normalized[key] = String(val).toLowerCase().trim();
  }

  console.log("Normalized answers:", normalized);

  // helpers
  const isTruthy = (v) => {
    if (!v) return false;
    v = String(v).toLowerCase().trim();
    return ["true", "yes", "y", "1"].includes(v) ||
           v.includes("smok") || v.includes("cig") || v.includes("tobacco") ||
           v.includes("occasion") || v.includes("sometimes");
  };

  const includesAny = (v, arr) => {
    if (!v) return false;
    return arr.some(w => v.includes(w));
  };

  // --- Smoking (look for various key names and truthy variants)
  if (
    isTruthy(normalized.smoker) ||
    isTruthy(normalized.smoking) ||
    isTruthy(normalized.smoking_status)
  ) {
    factors.push("smoking");
  }

  // --- Diet
  const poorDietKeywords = [
    "poor", "unhealthy", "junk", "high sugar", "sugary", "processed",
    "fatty", "fried", "fast food", "high-fat"
  ];
  const healthyDietKeywords = [
    "good", "healthy", "balanced", "low sugar", "low-fat",
    "vegetarian", "vegan", "whole foods"
  ];

  if (includesAny(normalized.diet, poorDietKeywords) || includesAny(normalized.food, poorDietKeywords)) {
    factors.push("poor diet");
  } else if (includesAny(normalized.diet, healthyDietKeywords) || includesAny(normalized.food, healthyDietKeywords)) {
    factors.push("healthy diet");
  }

  // --- Exercise (accept several possible keys)
  const ex = normalized.exercise || normalized.activity || normalized.physical || normalized.physicalactivity;
  const lowExKeywords = ["low", "rare", "rarely", "none", "sedentary", "inactive", "never"];
  const regularExKeywords = ["regular", "daily", "frequent", "often", "exercise", "gym", "workout", "run", "walk"];

  if (includesAny(ex, lowExKeywords)) factors.push("low exercise");
  else if (includesAny(ex, regularExKeywords)) factors.push("regular exercise");

  // Confidence: lower if you explicitly tell it this was a fallback parse
  const confidence = typeof options.wasFallback === "boolean" ? (options.wasFallback ? 0.7 : 0.9) : 0.9;

  return { factors, confidence };
};

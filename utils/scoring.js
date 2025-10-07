
export const calculateScore = (answers) => {
  let score = 0;
  const rationale = [];

  const normalized = answers; // already normalized in OCR

  if (normalized.smoker) {
    score += 40;
    rationale.push("smoking");
  }

  if (normalized.diet === "poor") {
    score += 25;
    rationale.push("poor diet");
  } else if (normalized.diet === "good") {
    score -= 10;
    rationale.push("healthy diet");
  }

  if (normalized.exercise === "low") {
    score += 25;
    rationale.push("low exercise");
  } else if (normalized.exercise === "regular") {
    score -= 10;
    rationale.push("regular exercise");
  }

  score = Math.max(0, Math.min(100, score));
  const risk_level = score >= 60 ? "high" : score >= 30 ? "medium" : "low";

  return { score, rationale, risk_level };
};

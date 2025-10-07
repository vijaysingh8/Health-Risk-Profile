import { calculateScore } from "../utils/scoring.js";

export const classifyRisk = (factors, answers) => {
  const { score, rationale } = calculateScore(answers);
  let risk_level = "low";

  if (score >= 70) risk_level = "high";
  else if (score >= 30) risk_level = "moderate";

  return { risk_level, score, rationale };
};

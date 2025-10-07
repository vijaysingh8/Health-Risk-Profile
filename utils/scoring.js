// export const calculateScore = (answers) => {
//   let score = 0;
//   const rationale = [];

//   // Normalize keys and values
//   const normalized = {};
//   for (const [key, value] of Object.entries(answers)) {
//     normalized[key.toLowerCase()] = value?.toString().trim().toLowerCase();
//   }

//   // Smoking
//   if (normalized.smoker === "yes" || normalized.smoker === "true") {
//     score += 40;
//     rationale.push("smoking");
//   }

//   // Diet
//   if (normalized.diet?.includes("poor") || normalized.diet?.includes("sugar")) {
//     score += 25;
//     rationale.push("poor diet");
//   } else if (normalized.diet?.includes("good") || normalized.diet?.includes("balanced")) {
//     score -= 10;
//     rationale.push("healthy diet");
//   }

//   // Exercise
//   if (
//     normalized.exercise?.includes("rare") ||
//     normalized.exercise?.includes("low") ||
//     normalized.exercise?.includes("poor")
//   ) {
//     score += 25;
//     rationale.push("low exercise");
//   } else if (
//     normalized.exercise?.includes("regular") ||
//     normalized.exercise?.includes("high") ||
//     normalized.exercise?.includes("good")
//   ) {
//     score -= 10;
//     rationale.push("regular exercise");
//   }

//   // Clamp score to 0–100
//   score = Math.max(0, Math.min(100, score));

//   return { score, rationale };
// };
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

// export const extractFactors = (answers) => {
//   const factors = [];
//   console.log("Raw answers:", answers);

//   // Normalize keys to lowercase and trim values
//   const normalized = {};
//   for (const [key, value] of Object.entries(answers)) {
//     normalized[key.toLowerCase()] = value?.toString().trim().toLowerCase();
//   }

//   // Smoking
//   if (normalized.smoker === "yes" || normalized.smoker === "true") factors.push("smoking");

//   // Diet
//   if (normalized.diet?.includes("sugar") || normalized.diet?.includes("poor")) factors.push("poor diet");
//   if (normalized.diet?.includes("balanced") || normalized.diet?.includes("good")) factors.push("healthy diet");

//   // Exercise
//   if (normalized.exercise?.includes("rare") || normalized.exercise?.includes("low")) factors.push("low exercise");
//   if (normalized.exercise?.includes("regular") || normalized.exercise?.includes("high") || normalized.exercise?.includes("good")) factors.push("regular exercise");

//   console.log("Extracted factors:", factors);
//   return { factors, confidence: 0.9 };
// };
export const extractFactors = (answers) => {
  const factors = [];
  console.log("Normalized answers:", answers);

  if (answers.smoker) factors.push("smoking");

  if (answers.diet === "poor") factors.push("poor diet");
  if (answers.diet === "good") factors.push("healthy diet");

  if (answers.exercise === "low") factors.push("low exercise");
  if (answers.exercise === "regular") factors.push("regular exercise");

  return { factors, confidence: 0.9 };
};

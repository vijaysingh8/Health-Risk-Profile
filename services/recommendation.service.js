export const generateRecommendations = (risk) => {
  const recs = [];

  if (risk.rationale.includes("smoking"))
    recs.push("Quit smoking to improve cardiovascular health.");

  if (risk.rationale.includes("poor diet"))
    recs.push("Improve your diet by adding more fruits and vegetables.");

  if (risk.rationale.includes("low exercise"))
    recs.push("Increase physical activity to maintain better health.");

  if (risk.rationale.includes("healthy diet"))
    recs.push("Maintain your balanced diet.");

  if (risk.rationale.includes("regular exercise"))
    recs.push("Keep up your regular exercise routine.");

  return { ...risk, recommendations: recs, status: "ok" };
};

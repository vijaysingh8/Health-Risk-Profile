// import { ocrFromBuffer, parseOCRTextToAnswers } from "../services/ocr.service.js";
// import { extractFactors } from "../services/factor.service.js";
// import { classifyRisk } from "../services/risk.service.js";
// import { generateRecommendations } from "../services/recommendation.service.js";
// import { aiNormalizeAnswers } from "../services/aiNormalize.service.js";
// import Profile from "../models/Profile.js";

// export const ingestHandler = async (req, res, next) => {
//   try {
//     let answers = req.body.answers || req.body;
//     let confidence = 1.0;

//     if (answers && typeof answers === "string") {
//       try {
//         answers = JSON.parse(answers);
//       } catch {
//         return res.status(400).json({ message: "Invalid JSON in answers" });
//       }
//     }

//     // Step 2: Apply normalization for text-based input
//      if (!req.file) {
//       const originalAnswers = { ...answers };
//       answers = await aiNormalizeAnswers(answers);

//       // Adjust confidence if AI corrected something
//       for (const key of Object.keys(answers)) {
//         if (
//           originalAnswers[key] &&
//           originalAnswers[key].toString().trim().toLowerCase() !==
//           answers[key]?.toString().trim().toLowerCase()
//         ) {
//           confidence -= 0.05;
//         }
//       }
//       confidence = Math.max(0.5, confidence);
//     }

//     // Handle image input (if uploaded)
//     if (req.file) {
//       const buffer = req.file.buffer;
//       const ocrResult = await ocrFromBuffer(buffer);
//       answers = ocrResult.answers;
//       confidence = ocrResult.confidence;
//     }

//     // Guardrail
//     const totalFields = Object.keys(answers).length;
//     const missing = Object.entries(answers).filter(([_, v]) => !v).length;
//     if (missing / (totalFields || 1) > 0.5)
//       return res.json({ status: "incomplete_profile", reason: ">50% fields missing" });

//     // Step 2 - Extract Factors
//     const { factors, confidence: factorConfidence } = extractFactors(answers);
//     confidence = Math.min(confidence, factorConfidence);
//     // Step 3 - Risk Classification
//     const risk = classifyRisk(factors, answers);
    
//     // Step 4 - Recommendations
//     const recommendations = generateRecommendations(risk);

//     // Save in DB
//     const profile = await Profile.create({
//       answers,
//       factors,
//       risk_level: risk.risk_level,
//       score: risk.score,
//       recommendations: recommendations.recommendations,
//       confidence: Math.min(confidence, factorConfidence),
//     });

//     return res.json({
//       id: profile._id,
//       ...recommendations,
//       score: risk.score,
//       confidence: profile.confidence,
//     });
//   } catch (error) {
//    console.log("error",error);
//    return res.json({message:"internal server error"}); 
//   }
// };
import { ocrFromBuffer, parseOCRTextToAnswers } from "../services/ocr.service.js";
import { extractFactors } from "../services/factor.service.js";
import { classifyRisk } from "../services/risk.service.js";
import { generateRecommendations } from "../services/recommendation.service.js";
import { aiNormalizeAnswers } from "../services/aiNormalize.service.js";
import Profile from "../models/Profile.js";

export const ingestHandler = async (req, res, next) => {
  try {
    let answers = req.body.answers || req.body;
    let confidence = 1.0;

    if (answers && typeof answers === "string") {
      try {
        answers = JSON.parse(answers);
      } catch {
        return res.status(400).json({ message: "Invalid JSON in answers" });
      }
    }

    // Text-based input normalization
    if (!req.file) {
      const originalAnswers = { ...answers };
      answers = await aiNormalizeAnswers(answers);

      // Adjust confidence if AI corrected something
      for (const key of Object.keys(answers)) {
        if (
          originalAnswers[key] &&
          originalAnswers[key].toString().trim().toLowerCase() !==
          answers[key]?.toString().trim().toLowerCase()
        ) {
          confidence -= 0.05;
        }
      }
      confidence = Math.max(0.5, confidence);
    }

    // Image input
    if (req.file) {
      const buffer = req.file.buffer;
      const ocrResult = await ocrFromBuffer(buffer);
      answers = ocrResult.answers;
      confidence = ocrResult.confidence;
    }

    // Guardrail: check missing fields
    const totalFields = Object.keys(answers).length;
    const missing = Object.entries(answers).filter(([_, v]) => !v).length;
    if (missing / (totalFields || 1) > 0.5)
      return res.json({ status: "incomplete_profile", reason: ">50% fields missing" });

    // Extract factors
    const { factors, confidence: factorConfidence } = extractFactors(answers);
    confidence = Math.min(confidence, factorConfidence);

    // Risk classification
    const risk = classifyRisk(factors, answers);

    // Recommendations
    const recommendations = generateRecommendations(risk);

    // Save profile in DB
    const profile = await Profile.create({
      answers,
      factors,
      risk_level: risk.risk_level,
      score: risk.score,
      recommendations: recommendations.recommendations,
      confidence: Math.min(confidence, factorConfidence),
    });

    // --- CLEAN RESPONSE ---
    return res.json({
      risk_level: risk.risk_level,
      factors: factors,
      recommendations: recommendations.recommendations,
      status: "ok",
    });

  } catch (error) {
    console.error("Error in ingestHandler:", error);
    return res.status(500).json({ status: "error", message: "Internal server error" });
  }
};

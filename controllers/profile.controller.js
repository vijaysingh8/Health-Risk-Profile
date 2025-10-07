import { ocrFromBuffer, parseOCRTextToAnswers } from "../services/ocr.service.js";
import { extractFactors } from "../services/factor.service.js";
import { classifyRisk } from "../services/risk.service.js";
import { generateRecommendations } from "../services/recommendation.service.js";
import Profile from "../models/Profile.js";

export const ingestHandler = async (req, res, next) => {
  try {
   let answers = req.body.answers || req.body;
    let confidence = 1.0;

    // Step 1: Parse JSON string if needed
    if (answers && typeof answers === "string") {
      try {
        answers = JSON.parse(answers);
      } catch {
        return res.status(400).json({ message: "Invalid JSON in answers" });
      }
    }

    // Step 2: Apply normalization for text-based input
    if (!req.file) { // only normalize if it's not OCR input
      const originalAnswers = { ...answers };
      answers = normalizeKeys(answers);
      answers = normalizeValues(answers);

      // Reduce confidence if corrections happened
      for (const key of Object.keys(answers)) {
        if (
          originalAnswers[key] &&
          originalAnswers[key].toString().trim().toLowerCase() !== answers[key]?.toString().trim().toLowerCase()
        ) {
          confidence -= 0.05; // minor correction penalty
        }
      }
      confidence = Math.max(0.5, confidence); // minimum confidence
    }

    // Handle image input (if uploaded)
    if (req.file) {
      const buffer = req.file.buffer;
      const ocrResult = await ocrFromBuffer(buffer);
      answers = ocrResult.answers;
      confidence = ocrResult.confidence;
    }

    // Guardrail
    const totalFields = Object.keys(answers).length;
    const missing = Object.entries(answers).filter(([_, v]) => !v).length;
    if (missing / (totalFields || 1) > 0.5)
      return res.json({ status: "incomplete_profile", reason: ">50% fields missing" });

    // Step 2 - Extract Factors
    const { factors, confidence: factorConfidence } = extractFactors(answers);
    confidence = Math.min(confidence, factorConfidence);
    console.log("factors",factors);
    // Step 3 - Risk Classification
    const risk = classifyRisk(factors, answers);
    
    // Step 4 - Recommendations
    const recommendations = generateRecommendations(risk);

    // Save in DB
    const profile = await Profile.create({
      answers,
      factors,
      risk_level: risk.risk_level,
      score: risk.score,
      recommendations: recommendations.recommendations,
      confidence: Math.min(confidence, factorConfidence),
    });

    return res.json({
      id: profile._id,
      ...recommendations,
      score: risk.score,
      confidence: profile.confidence,
    });
  } catch (error) {
   console.log("error",error);
   return res.json({message:"internal server error"}); 
  }
};

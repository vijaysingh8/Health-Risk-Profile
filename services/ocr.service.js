
import Tesseract from "tesseract.js";
import { aiNormalizeAnswers } from "./aiNormalize.service.js";

// --- Exercise & Diet variant maps ---
const exerciseMap = {
  "rare": "low",
  "rarely": "low",
  "occasionally": "low",
  "raerly": "low",
  "regular": "regular",
  "frequent": "regular",
  "daily": "regular",
};

const dietMap = {
  "high sugar": "poor",
  "sugar": "poor",
  "poor diet": "poor",
  "high sugaar": "poor",
  "balanced": "good",
  "healthy": "good",
  "good diet": "good",
};

// --- Local fallback normalization ---
const localNormalize = (answers) => {
  const normalized = {};
  for (const key of Object.keys(answers)) {
    const val = answers[key];
    const v = val?.toString().trim().toLowerCase();

    switch (key.toLowerCase()) {
      case "exercise":
        normalized.exercise = exerciseMap[v] || v;
        break;
      case "diet":
        normalized.diet = dietMap[v] || v;
        break;
      case "smoker":
        normalized.smoker = ["yes", "true", "y"].includes(v);
        break;
      case "age":
        normalized.age = parseInt(v) || null;
        break;
      default:
        normalized[key.toLowerCase()] = v;
    }
  }
  return normalized;
};

// --- Parse OCR text into structured answers ---
export const parseOCRTextToAnswers = (text) => {
  const lines = text.split("\n");
  const answers = {};

  lines.forEach((line) => {
    const [key, ...rest] = line.split(":");
    if (!key || rest.length === 0) return;

    const value = rest.join(":").trim().toLowerCase();
    const normalizedKey = key.trim().toLowerCase();

    switch (normalizedKey) {
      case "age":
        answers.age = parseInt(value) || null;
        break;
      case "smoker":
        answers.smoker = ["yes", "true", "y"].includes(value);
        break;
      case "exercise":
      case "physical activity":
        answers.exercise = exerciseMap[value] || value;
        break;
      case "diet":
      case "food":
        answers.diet = dietMap[value] || value;
        break;
      default:
        answers[normalizedKey] = value;
    }
  });

  return answers;
};

// --- OCR from buffer ---
export const ocrFromBuffer = async (buffer) => {
  let confidence = 0.88; // default

  try {
    // Tesseract OCR
    const { data } = await Tesseract.recognize(buffer, "eng", {
      logger: (m) => console.log("OCR progress:", m.status, m.progress),
    });

    const text = data.text || "";
    console.log("OCR raw text:", text);

    // Parse text
    let answers = parseOCRTextToAnswers(text);

    // Normalize answers with AI (Gemini) and fallback
    try {
      answers = await aiNormalizeAnswers(answers);
    } catch (err) {
      console.warn("AI normalization failed, using local fallback:", err.message);
      answers = localNormalize(answers);
      confidence = 0.7; // lower confidence when using fallback
    }

    // Detect missing fields
    const missing_fields = Object.entries(answers)
      .filter(([_, v]) => v === null || v === undefined || v === "")
      .map(([k]) => k);

    return { answers, missing_fields, confidence };
  } catch (err) {
    console.error("OCR failed:", err);
    return { answers: {}, missing_fields: [], confidence: 0 };
  }
};

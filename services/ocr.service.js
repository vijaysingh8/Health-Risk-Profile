
// import Tesseract from "tesseract.js";

// /**
//  * Extract text from image buffer using OCR and convert to answers object
//  */
// export const ocrFromBuffer = async (buffer) => {
//   try {
//     const { data } = await Tesseract.recognize(buffer, "eng", {
//       logger: (m) => console.log("OCR progress:", m),
//     });

//     const text = data.text;
//     console.log("OCR raw text:", text);

//     // Parse text into key-value answers
//     const answers = parseOCRTextToAnswers(text);

//     return {
//       answers,
//       missing_fields: Object.entries(answers)
//         .filter(([_, v]) => !v)
//         .map(([k]) => k),
//       confidence: 0.88, // can be improved based on Tesseract confidence
//     };
//   } catch (error) {
//     console.error("OCR failed:", error);
//     return { answers: {}, missing_fields: [], confidence: 0 };
//   }
// };

// /**
//  * Parse raw OCR text into structured answers
//  * Expected OCR format:
//  * Age: 42
//  * Smoker: yes
//  * Exercise: rarely
//  * Diet: high sugar
//  */
// export const parseOCRTextToAnswers = (text) => {
//   const lines = text.split("\n");
//   const answers = {};

//   lines.forEach((line) => {
//     const [key, ...rest] = line.split(":");
//     if (!key || rest.length === 0) return;

//     const value = rest.join(":").trim().toLowerCase();
//     const normalizedKey = key.trim().toLowerCase();

//     switch (normalizedKey) {
//       case "age":
//         answers.age = parseInt(value) || null;
//         break;
//       case "smoker":
//         answers.smoker = value === "yes" || value === "true";
//         break;
//       case "exercise":
//         answers.exercise = value;
//         break;
//       case "diet":
//         answers.diet = value;
//         break;
//       default:
//         break;
//     }
//   });

//   return answers;
// };
import { createWorker } from "tesseract.js";

// Synonym maps for noisy inputs
const exerciseMap = {
  "rare": "low",
  "rarely": "low",
  "occasional": "low",
  "raerly": "low",
  "regular": "regular",
  "frequent": "regular",
  "daily": "regular"
};

const dietMap = {
  "high sugar": "poor",
  "sugar": "poor",
  "poor diet": "poor",
  "balanced": "good",
  "healthy": "good",
  "good diet": "good",
  "high sugaar": "poor" // handle OCR typo
};

export const ocrFromBuffer = async (buffer) => {
  const worker = createWorker({
    logger: (m) => console.log("OCR progress:", m),
  });

  try {
    await worker.load();
    await worker.loadLanguage("eng");
    await worker.initialize("eng");
    const { data } = await worker.recognize(buffer);
    await worker.terminate();

    const text = data.text || "";
    console.log("OCR raw text:", text);

    let answers = parseOCRTextToAnswers(text);
    answers = normalizeAnswers(answers);

    return {
      answers,
      missing_fields: Object.entries(answers)
        .filter(([_, v]) => !v)
        .map(([k]) => k),
      confidence: 0.88,
    };
  } catch (err) {
    console.error("OCR failed:", err);
    return { answers: {}, missing_fields: [], confidence: 0 };
  }
};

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
        answers.smoker = value === "yes" || value === "true";
        break;
      case "exercise":
        answers.exercise = value;
        break;
      case "diet":
        answers.diet = value;
        break;
      default:
        break;
    }
  });

  return answers;
};

// Normalize values using synonym maps
export const normalizeAnswers = (answers) => {
  const normalized = {};
  for (const [key, value] of Object.entries(answers)) {
    const k = key.toLowerCase();
    const v = value?.toString().trim().toLowerCase();

    switch (k) {
      case "exercise":
        normalized.exercise = exerciseMap[v] || v;
        break;
      case "diet":
        normalized.diet = dietMap[v] || v;
        break;
      case "smoker":
        normalized.smoker = v === "yes" || v === "true";
        break;
      case "age":
        normalized.age = parseInt(v) || null;
        break;
      default:
        normalized[k] = v;
    }
  }
  return normalized;
};


import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const geminiApiKey = process.env.GEMINI_API_KEY;

// Initialize Google Gemini AI client
const ai = new GoogleGenAI({ apiKey: geminiApiKey });

// --- Local fallback normalization ---
const exerciseMap = {
  rare: "low",
  rarely: "low",
  occasional: "low",
  regular: "regular",
  frequent: "regular",
  daily: "regular",
};

const dietMap = {
  "high sugar": "poor",
  sugar: "poor",
  "poor diet": "poor",
  balanced: "good",
  healthy: "good",
  "good diet": "good",
};

 const localNormalize = (answers) => {
  const normalized = {};
  for (const [key, val] of Object.entries(answers)) {
    const v = val?.toString().trim().toLowerCase();
    switch (key.toLowerCase()) {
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
        normalized[key] = v;
    }
  }
  return normalized;
};

// --- Extract first JSON object from text ---
const extractJSON = (text) => {
  try {
    const match = text.match(/\{[\s\S]*\}/); // match {...} block
    if (!match) throw new Error("No JSON found");
    return JSON.parse(match[0]);
  } catch (err) {
    console.warn("Failed to parse AI JSON:", err.message);
    return null;
  }
};

// --- AI normalization ---
export const aiNormalizeAnswers = async (answers) => {
  try {
    const prompt = `
You are a strict JSON-only parser.
Normalize the following health answers.

Rules:
1. Output only valid JSON.
2. JSON must contain exactly these keys: "age", "smoker", "exercise", "diet".
3. Values must be:
   - age: integer
   - smoker: true or false
   - exercise: "low" or "regular"
   - diet: "poor" or "good"
4. Do NOT include any text, explanation, or markdown outside the JSON.

Input: ${JSON.stringify(answers)}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }, // fast response
      },
    });

    const raw = response.text || "";
    const normalized = extractJSON(raw);

    if (normalized) {
      console.log("AI Normalization success:", normalized);
      return normalized;
    }

    throw new Error("AI output could not be parsed");
  } catch (err) {
    console.error("AI normalization failed, falling back to local:", err.message);
    return localNormalize(answers);
  }
};

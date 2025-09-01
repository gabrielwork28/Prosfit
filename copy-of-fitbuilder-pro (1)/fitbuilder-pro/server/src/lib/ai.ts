// fix: Use correct import 'GoogleGenAI' from '@google/genai'.
import { GoogleGenAI } from "@google/genai";
import { UserSettings } from './types';

const API_KEY = "AIzaSyA0WzGODG_8GzF9b8CwsxkgE1PJ3_JbsaU";

// fix: Initialize with named parameter { apiKey: ... }
const ai = new GoogleGenAI({ apiKey: API_KEY });

const generationConfig = {
  temperature: 0.9,
  topK: 1,
  topP: 1,
  maxOutputTokens: 2048,
};

export async function generatePlanFromAI(settings: UserSettings) {
  const prompt = `
    Based on the following user profile, calculate the daily caloric needs and macronutrient split (protein, carbs, fat in grams).
    - Age: ${settings.age}
    - Sex: ${settings.sex}
    - Weight: ${settings.weight_kg} kg
    - Height: ${settings.height_cm} cm
    - Activity Level: ${settings.activity_level} (sedentary, light, moderate, active)
    - Goal: ${settings.goal} (lose_fat, gain_muscle, maintain)

    Use the Mifflin-St Jeor equation for BMR. Adjust for activity and goal.
    - For fat loss, create a 500 calorie deficit.
    - For muscle gain, create a 300 calorie surplus.
    - For maintenance, keep calories at TDEE.
    
    Provide a macro split of 40% carbs, 30% protein, 30% fat.

    Return a JSON object with the following structure:
    {
      "calories": number,
      "protein_g": number,
      "carbs_g": number,
      "fat_g": number
    }
  `;

  // fix: Use ai.models.generateContent and update API call structure. Use 'gemini-2.5-flash' model.
  // fix: Removed invalid 'safetySettings' property from the generateContent call.
  const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        ...generationConfig,
        responseMimeType: "application/json",
      },
  });

  // fix: Use response.text to get the text content.
  const responseText = response.text;
  return JSON.parse(responseText);
}

// fix: Change Buffer to any to resolve TS error when @types/node is missing.
export async function analyzeImageWithAI(imageBuffer: any, mimeType: string) {
    const prompt = `
      Analyze the food in this image.
      Provide an estimated nutritional breakdown.
      Your response MUST be a valid JSON object with the following structure, no extra text or markdown:
      {
        "description": "A short, descriptive name for the meal (e.g., 'Grilled Chicken Salad with Avocado').",
        "calories": number,
        "protein_g": number,
        "carbs_g": number,
        "fat_g": number
      }
    `;

    const imagePart = {
        inlineData: {
            data: imageBuffer.toString("base64"),
            mimeType,
        },
    };

    // fix: Use ai.models.generateContent and update API call structure for multipart content.
    // fix: Removed invalid 'safetySettings' property from the generateContent call.
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: { parts: [imagePart, { text: prompt }] },
        config: {
          ...generationConfig,
          responseMimeType: "application/json",
        },
    });
    
    // fix: Use response.text to get the text content.
    const responseText = response.text;
    return JSON.parse(responseText);
}
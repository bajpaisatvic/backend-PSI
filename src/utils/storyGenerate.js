import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY,
});
export default async function generateStory(prompt) {
  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `
Write a children's storybook in exactly 5 pages based on this idea:
"${prompt}"

Output your answer in strict JSON format with this structure:
{
  "title": "string",
  "pages": [
    { "text": "string", "illustrationPrompt": "string" },
    { "text": "string", "illustrationPrompt": "string" },
    { "text": "string", "illustrationPrompt": "string" },
    { "text": "string", "illustrationPrompt": "string" },
    { "text": "string", "illustrationPrompt": "string" }
  ]
}

Rules:
- Each page must have only one "text" and one "illustrationPrompt".
- Do not include markdown fences, headings, or explanations.
- Return valid JSON only.
          `,
          },
        ],
      },
    ],
  });

  let raw = response.candidates[0].content.parts[0].text.trim();

  // ✅ strip ```json ... ```
  if (raw.startsWith("```")) {
    raw = raw
      .replace(/^```json/, "")
      .replace(/^```/, "")
      .replace(/```$/, "")
      .trim();
  }

  try {
    return JSON.parse(raw);
  } catch (err) {
    console.error("❌ Failed to parse story JSON:", raw);
    throw new Error("Gemini did not return valid JSON");
  }
}

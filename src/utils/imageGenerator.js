import { GoogleGenAI, Modality } from "@google/genai";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { uploadOnCloudinary } from "./Cloudinary.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY,
});

export default async function generateImage(prompt, storyId, pageIndex) {
  let attempt = 0;
  const maxRetries = 3;

  while (attempt < maxRetries) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash-preview-image-generation", // ✅ stable image model
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
      });

      const part = response.candidates[0].content.parts.find(
        (p) => p.inlineData
      );
      if (!part) throw new Error("No image data returned from Gemini API");

      const buffer = Buffer.from(part.inlineData.data, "base64");

      // ✅ Save image to /public/stories/{storyId}/
      const dir = path.join(__dirname, "..", "public", "stories", storyId);
      fs.mkdirSync(dir, { recursive: true });

      const filename = `page${pageIndex + 1}.png`;
      const filepath = path.join(dir, filename);
      fs.writeFileSync(filepath, buffer);
      const cloudUrl = await uploadOnCloudinary(filepath);

      return cloudUrl;
    } catch (err) {
      attempt++;
      console.error(`❌ Image gen failed (attempt ${attempt}):`, err.message);
      if (attempt >= maxRetries) throw err;
      await new Promise((res) => setTimeout(res, 2000)); // wait 2s before retry
    }
  }
}

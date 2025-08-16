import path from "path";
import fs from "fs";
import axios from "axios";
import PDFDocument from "pdfkit";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { uploadOnCloudinary } from "../utils/Cloudinary.js";
import { generatePdf } from "../utils/pdfGenerator.js";
import generateImage from "../utils/imageGenerator.js";
import generateStory from "../utils/storyGenerate.js";
const createStory = asyncHandler(async (req, res) => {
  try {
    const { prompt } = req.body;
    const storyId = Date.now().toString();

    // Generate story text + illustration prompts
    const story = await generateStory(prompt);

    // Generate images for each page
    const pages = await Promise.all(
      story.pages.map(async (page, index) => {
        const imageUrl = await generateImage(
          page.illustrationPrompt,
          storyId,
          index
        );
        return { ...page, illustration: imageUrl };
      })
    );

    res.json({ storyId, title: story.title, pages });
  } catch (error) {
    console.error("❌ Error generating storybook:", error);
    res.status(500).json({ error: "Failed to generate storybook" });
  }
});

const downloadStoryPdf = asyncHandler(async (req, res) => {
  try {
    const pdfUrl = await generatePdf(req.body);

    res.json({
      storyId: req.body.storyId,
      title: req.body.title,
      pdfUrl,
    });
  } catch (err) {
    console.error("❌ Error generating PDF:", err);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});

export { createStory, downloadStoryPdf };

import path from "path";
import fs from "fs";
import axios from "axios";
import PDFDocument from "pdfkit";
import { uploadOnCloudinary } from "./Cloudinary.js";

async function downloadImage(url, filePath) {
  const response = await axios.get(url, { responseType: "arraybuffer" });
  fs.writeFileSync(filePath, response.data);
  return filePath;
}

/**
 * Generate a storybook PDF with text + images and upload to Cloudinary
 * @param {Object} story - Story object with storyId, title, and pages
 * @returns {Promise<string>} - Cloudinary PDF URL
 */
export async function generatePdf(story) {
  const { storyId, title, pages } = story;

  if (!storyId || !title || !pages) {
    throw new Error("Missing story data (storyId, title, pages required)");
  }

  // Temp dir
  const dir = path.join("tmp");
  fs.mkdirSync(dir, { recursive: true });
  const pdfPath = path.join(dir, `${storyId}.pdf`);

  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ autoFirstPage: false });
      const stream = fs.createWriteStream(pdfPath);
      doc.pipe(stream);

      // ✅ Cover Page
      doc
        .addPage()
        .fontSize(28)
        .text(title, { align: "center" })
        .moveDown(4)
        .fontSize(16)
        .text("A Storybook Adventure", { align: "center" });

      // ✅ Story Pages with Images
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        doc.addPage();

        // Text
        doc
          .fontSize(18)
          .text(`Page ${i + 1}`, { align: "center" })
          .moveDown();
        doc
          .fontSize(12)
          .text(page.text, { align: "left", lineGap: 6 })
          .moveDown(2);

        // Image
        if (page.illustration) {
          try {
            const imgPath = path.join(dir, `${storyId}_page${i + 1}.png`);
            await downloadImage(page.illustration, imgPath);

            doc.image(imgPath, {
              fit: [400, 300],
              align: "center",
              valign: "center",
            });

            fs.unlinkSync(imgPath); // cleanup temp image
          } catch (err) {
            console.error(
              `❌ Failed to embed image on page ${i + 1}:`,
              err.message
            );
          }
        }
      }

      doc.end();

      stream.on("finish", async () => {
        try {
          const pdfUrl = await uploadOnCloudinary(pdfPath);
          if (fs.existsSync(pdfPath)) fs.unlinkSync(pdfPath); // cleanup
          resolve(pdfUrl);
        } catch (err) {
          reject(err);
        }
      });
    } catch (err) {
      reject(err);
    }
  });
}

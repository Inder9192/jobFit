import { createRequire } from "module";
import fs from "fs";
import { uploadToS3 } from "../Services/s3Service.js";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse"); // pdf-parse is a CJS module → require works 100%

console.log("PDF IMPORT (should be a function):", pdf);

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Upload file to S3
    const fileUrl = await uploadToS3(req.file);

    // Extract text from PDF
    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdf(dataBuffer); // <-- PDF PARSE WORKS HERE

    const extractedText = pdfData.text;

    // Delete local file
    fs.unlinkSync(req.file.path);

    return res.json({
      message: "Resume uploaded successfully",
      fileUrl,
      extractedText,
    });

  } catch (err) {
    console.log("Resume upload error →", err);
    return res.status(500).json({
      message: "Resume processing failed",
      error: err.message,
    });
  }
};

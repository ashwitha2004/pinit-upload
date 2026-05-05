const fs = require("fs");
const exifParser = require("exif-parser");
const sizeOf = require("image-size");

function detectFileSource(filePath, file) {
  let result = {
    source: "Unknown",
    confidence: "40%",
    reason: "No strong indicators"
  };

  try {
    const buffer = fs.readFileSync(filePath);

    // 🔍 1. METADATA ANALYSIS
    let metadata = {};
    try {
      const parser = exifParser.create(buffer);
      metadata = parser.parse();
    } catch (e) {
      metadata = {};
    }

    // 📷 Camera detection
    if (metadata.tags && metadata.tags.Make) {
      return {
        source: "Camera Capture",
        confidence: "90%",
        reason: `Captured using ${metadata.tags.Make}` 
      };
    }

    // 📱 Screenshot detection
    if (
      metadata.tags?.Software?.toLowerCase().includes("screenshot") ||
      file.originalname.toLowerCase().includes("screenshot")
    ) {
      return {
        source: "Screenshot",
        confidence: "85%",
        reason: "Detected screenshot pattern"
      };
    }

    // 🤖 AI / Edited detection
    if (metadata.tags && metadata.tags.Software) {
      const software = metadata.tags.Software.toLowerCase();

      if (
        software.includes("photoshop") ||
        software.includes("stable") ||
        software.includes("ai")
      ) {
        return {
          source: "AI / Edited Image",
          confidence: "80%",
          reason: `Edited using ${software}` 
        };
      }
    }

    // 📊 2. IMAGE ANALYSIS
    if (file.mimetype.startsWith("image")) {
      const dimensions = sizeOf(filePath);

      const width = dimensions.width;
      const height = dimensions.height;
      const sizeKB = file.size / 1024;

      // 📤 WhatsApp compression pattern
      if (width <= 1600 && sizeKB < 300) {
        return {
          source: "WhatsApp / Compressed Image",
          confidence: "75%",
          reason: "Low file size + medium resolution"
        };
      }

      // 🤖 AI clean image guess
      if (width > 1000 && sizeKB > 500 && !metadata.tags?.Make) {
        return {
          source: "AI Generated (Possible)",
          confidence: "60%",
          reason: "High clarity + no camera metadata"
        };
      }
    }

    // 📄 3. PDF ANALYSIS
    if (file.mimetype === "application/pdf") {
      if (file.size < 500000) {
        return {
          source: "Digitally Generated PDF",
          confidence: "80%",
          reason: "Small size, no scan artifacts"
        };
      } else {
        return {
          source: "Scanned Document",
          confidence: "70%",
          reason: "Large size indicates scan"
        };
      }
    }

  } catch (err) {
    console.error("Detection error:", err);
  }

  return result;
}

exports.uploadFile = (req, res) => {
  const file = req.file;

  if (!file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const result = detectFileSource(file.path, file);

  console.log("📂 File:", file.originalname);
  console.log("📊 Detection:", result);

  res.json({
    message: "File processed successfully",
    fileName: file.originalname,
    ...result
  });
};

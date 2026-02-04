// ✅ Import dependencies
import express from "express";
import { fileSystemClient } from "../config/adls.js";

const router = express.Router();

/**
 * 🔼 Upload a text file to ADLS
 */
router.post("/upload", async (req, res) => {
  try {
    const { fileName, content } = req.body;
    if (!fileName || !content)
      return res.status(400).json({ message: "fileName and content required" });

    const fileClient = fileSystemClient.getFileClient(fileName);

    // Create or overwrite file
    await fileClient.create();
    const buffer = Buffer.from(content, "utf-8");
    await fileClient.append(buffer, 0, buffer.length);
    await fileClient.flush(buffer.length);

    res.json({ message: `✅ File '${fileName}' uploaded successfully.` });
  } catch (err) {
    console.error("💥 ADLS upload error:", err);
    res.status(500).json({ message: "Upload failed", error: err.message });
  }
});

/**
 * 📖 Read a text file from ADLS
 */
router.get("/read/:fileName", async (req, res) => {
  try {
    const { fileName } = req.params;
    const fileClient = fileSystemClient.getFileClient(fileName);

    const response = await fileClient.read();
    const content = await streamToString(response.readableStreamBody);

    res.json({ fileName, content });
  } catch (err) {
    console.error("💥 ADLS read error:", err);
    res.status(500).json({ message: "Read failed", error: err.message });
  }
});

/**
 * 📂 List all files in the ADLS container
 */
router.get("/list", async (req, res) => {
  try {
    const files = [];
    for await (const file of fileSystemClient.listFilesAndDirectories()) {
      files.push(file.name);
    }
    res.json({ count: files.length, files });
  } catch (err) {
    console.error("💥 ADLS list error:", err);
    res.status(500).json({ message: "List failed", error: err.message });
  }
});

/**
 * ❌ Delete a file
 */
router.delete("/delete/:fileName", async (req, res) => {
  try {
    const { fileName } = req.params;
    const fileClient = fileSystemClient.getFileClient(fileName);

    await fileClient.deleteIfExists();
    res.json({ message: `🗑️ File '${fileName}' deleted successfully.` });
  } catch (err) {
    console.error("💥 ADLS delete error:", err);
    res.status(500).json({ message: "Delete failed", error: err.message });
  }
});

/**
 * 🧩 Helper: Convert stream to string
 */
async function streamToString(stream) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on("data", (data) => chunks.push(data.toString()));
    stream.on("end", () => resolve(chunks.join("")));
    stream.on("error", reject);
  });
}

export default router;

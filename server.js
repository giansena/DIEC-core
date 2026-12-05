import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 8080;
const distPath = path.join(__dirname, "dist");

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", node: process.version });
});

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
} else {
  app.get("*", (_req, res) => {
    res.status(200).send("DIEC-core Node server running cleanly.");
  });
}

app.listen(port, "0.0.0.0", () => {
  console.log(`Server listening on port ${port}`);
});

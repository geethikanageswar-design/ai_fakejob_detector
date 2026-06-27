import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import * as dotenv from "dotenv";
import { spawn } from "child_process";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for Prediction (Secure Node-Python Stdin/Stdout Bridge)
  app.post("/api/predict", async (req, res) => {
    let pyProcess: any = null;
    let isResponseSent = false;

    try {
      const { description, has_company_logo, salary_range } = req.body;
      
      if (!description) {
        return res.status(400).json({ error: "Job description is required" });
      }

      const pythonPath = process.env.PYTHON_PATH || "python";
      const scriptPath = path.resolve(__dirname, "predict.py");

      pyProcess = spawn(pythonPath, [scriptPath]);

      let stdoutData = "";
      let stderrData = "";

      // Write payload to Python stdin safely as JSON
      const inputPayload = JSON.stringify({
        description,
        has_company_logo,
        salary_range
      });

      pyProcess.stdin.write(inputPayload);
      pyProcess.stdin.end();

      pyProcess.stdout.on("data", (chunk: any) => {
        stdoutData += chunk.toString();
      });

      pyProcess.stderr.on("data", (chunk: any) => {
        stderrData += chunk.toString();
      });

      // Set execution timeout (15 seconds) to prevent server hangs
      const timeout = setTimeout(() => {
        if (!isResponseSent) {
          isResponseSent = true;
          if (pyProcess) pyProcess.kill("SIGKILL");
          res.status(504).json({ error: "Prediction request timed out" });
        }
      }, 15000);

      pyProcess.on("close", (code: number) => {
        clearTimeout(timeout);
        if (isResponseSent) return;
        isResponseSent = true;

        if (code !== 0) {
          console.error(`Python script exited with code ${code}. Stderr: ${stderrData}`);
          return res.status(500).json({ 
            error: "Failed to process machine learning prediction",
            details: process.env.NODE_ENV === "development" ? stderrData : undefined 
          });
        }

        try {
          const prediction = JSON.parse(stdoutData.trim());
          if (prediction.error) {
            return res.status(400).json({ error: prediction.error });
          }
          res.json(prediction);
        } catch (err) {
          console.error("JSON parsing error on python stdout:", stdoutData);
          res.status(500).json({ error: "Invalid response layout from machine learning engine" });
        }
      });

      pyProcess.on("error", (err: any) => {
        clearTimeout(timeout);
        if (isResponseSent) return;
        isResponseSent = true;

        console.error("Failed to start prediction subprocess:", err);
        res.status(500).json({ 
          error: "Inference engine failed to spawn", 
          details: process.env.NODE_ENV === "development" ? err.message : undefined
        });
      });

    } catch (error) {
      if (pyProcess && !isResponseSent) {
        try { pyProcess.kill("SIGKILL"); } catch (e) {}
      }
      if (!isResponseSent) {
        console.error("Prediction API Error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

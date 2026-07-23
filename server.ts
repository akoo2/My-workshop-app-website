import "dotenv/config";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Lazy initialize Gemini client safely
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required in the backend.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// 1. Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 2. Portable Bench AI Chat endpoint
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, history, modelType, enableSearch, enableThinking } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const ai = getAiClient();

    // Map model types according to guidelines:
    // Lite: 'gemini-2.0-flash-lite'
    // Search: 'gemini-2.5-flash' (with googleSearch tool)
    // High Thinking: 'gemini-3.1-pro-preview' (with thinkingLevel: ThinkingLevel.HIGH, no maxOutputTokens)
    // Default: 'gemini-2.5-flash'
    let selectedModel = "gemini-2.5-flash";
    const tools: any[] = [];
    const config: any = {
      systemInstruction: "You are 'FlowRepair AI' – the ultimate mobile-portable TV repair diagnostic expert. You support busy technicians in TV repair shops who read your guidelines directly on their mobile phone screens on active benches. You specialize in LCD, UHD, LED backlight sizing, current resistor modifications, shorted decoupling caps detection, tape bypass isolation hacks for gate clock signals (CKV1, CKV2, etc.), VGH/VGL test points, and COF flex repairs. Always format responses in clean, bulleted, highly readable, action-oriented, and concise markdown paragraphs so they can be easily read on vertical phone screens. Never write excessively long blocks of text; focus on practical diagnostics, voltage measurements, and pin isolation hacks.",
    };

    if (enableThinking) {
      selectedModel = "gemini-3.1-pro-preview";
      config.thinkingConfig = {
        thinkingLevel: ThinkingLevel.HIGH
      };
      // Do NOT set maxOutputTokens for high thinking
    } else if (enableSearch) {
      selectedModel = "gemini-2.5-flash";
      tools.push({ googleSearch: {} });
    } else if (modelType === "lite") {
      selectedModel = "gemini-2.0-flash-lite";
    }

    if (tools.length > 0) {
      config.tools = tools;
    }

    // Build standard contents payload with history to maintain conversational memory
    const contents: any[] = [];
    
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      });
    }

    // Append the latest user query
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    // Invoke Gemini Content Generation
    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: contents,
      config: config
    });

    const replyText = response.text || "No response received.";

    // Extract search grounding metadata if present
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = groundingChunks ? groundingChunks.map((chunk: any) => ({
      title: chunk.web?.title || "Reference",
      url: chunk.web?.uri || ""
    })).filter((src: any) => src.url) : [];

    res.json({
      reply: replyText,
      sources: sources,
      modelUsed: selectedModel
    });

  } catch (error: any) {
    console.error("Gemini API Error in server:", error);
    res.status(500).json({ error: error.message || "An error occurred with Bench AI." });
  }
});

// Setup Vite development server or production static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();

import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import { ZodError } from "zod";
import { StoryRequestSchema } from "./schema.js";
import { generateStory } from "./storyChain.js";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", mock: process.env.MOCK_LLM === "true" });
});

app.post("/stories", async (req, res, next) => {
  try {
    const input = StoryRequestSchema.parse(req.body);
    const started = Date.now();
    const story = await generateStory(input);
    res.status(201).json({ story, ms: Date.now() - started });
  } catch (err) {
    next(err);
  }
});

// One place for errors: bad input gets 400, everything else 500
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    res.status(400).json({ error: "Invalid request", details: err.issues });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Could not generate the story" });
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  console.log(`Story API running on http://localhost:${port}`);
});

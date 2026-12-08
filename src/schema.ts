import { z } from "zod";

// What the client sends to POST /stories
export const StoryRequestSchema = z.object({
  topic: z.string().min(3).max(200),
  childAge: z.number().int().min(2).max(10),
  pages: z.number().int().min(3).max(10).default(5),
  language: z.string().default("English"),
});

export type StoryRequest = z.infer<typeof StoryRequestSchema>;

// What the model must return. Each page has the text for the book
// and a separate prompt that an image model can use for the illustration.
export const StorySchema = z.object({
  title: z.string().describe("Short title for the story"),
  pages: z
    .array(
      z.object({
        text: z.string().describe("2-4 simple sentences for this page"),
        imagePrompt: z
          .string()
          .describe("A visual description of the illustration for this page"),
      })
    )
    .describe("One entry per page, in reading order"),
  moral: z.string().describe("One sentence on what the child can learn"),
});

export type Story = z.infer<typeof StorySchema>;

import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatOpenAI } from "@langchain/openai";
import { StorySchema, type Story, type StoryRequest } from "./schema.js";

const prompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `You write short picture-book stories for children.
Rules:
- Use words a {childAge}-year-old understands.
- Write exactly {pages} pages.
- Keep the same main character on every page.
- No violence, no scary content.
- Write the story text in {language}. Write image prompts in English.`,
  ],
  ["human", "Write a story about: {topic}"],
]);

// Builds the chain once. withStructuredOutput makes the model answer
// in the shape of StorySchema, so we get typed JSON back instead of free text.
function buildChain() {
  const model = new ChatOpenAI({
    model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
    temperature: 0.8,
  });
  return prompt.pipe(model.withStructuredOutput(StorySchema));
}

let chain: ReturnType<typeof buildChain> | null = null;

export async function generateStory(input: StoryRequest): Promise<Story> {
  if (process.env.MOCK_LLM === "true") {
    return mockStory(input);
  }

  if (!chain) chain = buildChain();

  const story = await chain.invoke({
    topic: input.topic,
    childAge: input.childAge,
    pages: input.pages,
    language: input.language,
  });

  // The model sometimes returns more or fewer pages than asked.
  // Validate again so the API never sends a broken story.
  const parsed = StorySchema.parse(story);
  if (parsed.pages.length !== input.pages) {
    throw new Error(
      `Model returned ${parsed.pages.length} pages, expected ${input.pages}`
    );
  }
  return parsed;
}

// Lets you try the API without an OpenAI key (MOCK_LLM=true)
function mockStory(input: StoryRequest): Story {
  return {
    title: `A Day With ${input.topic}`,
    pages: Array.from({ length: input.pages }, (_, i) => ({
      text: `Page ${i + 1} of a story about ${input.topic}.`,
      imagePrompt: `Children's book illustration, soft colours, ${input.topic}, scene ${i + 1}`,
    })),
    moral: "Being kind makes every day better.",
  };
}

# Story API

A small REST API that writes short picture-book stories for children. You send a topic and the child's age, and it returns a story split into pages. Each page has the text for the book and a separate image prompt that an image model (for example Stable Diffusion or ComfyUI) can use to draw the illustration.

Built with Node.js, TypeScript, Express and LangChain.js.

## How it works

1. `POST /stories` receives the request and validates it with Zod (topic length, age 2 to 10, 3 to 10 pages).
2. A LangChain prompt template fills in the rules: age-appropriate words, the number of pages, the same main character on every page, no scary content.
3. The chat model is called with `withStructuredOutput`, so it answers in a fixed JSON shape (title, pages, moral) instead of free text.
4. The result is validated again with the same Zod schema. If the model returns the wrong number of pages, the API returns an error instead of a broken story.

```
src/
  schema.ts      Zod schemas for the request and the story
  storyChain.ts  LangChain prompt + model with structured output
  server.ts      Express routes and error handling
```

## Run it

```bash
npm install
cp .env.example .env     # add your OPENAI_API_KEY
npm run dev
```

No API key? Set `MOCK_LLM=true` in `.env` and the API returns a placeholder story, so you can still try the endpoints.

## Example

```bash
curl -X POST http://localhost:3000/stories \
  -H "Content-Type: application/json" \
  -d '{"topic": "a little turtle who is afraid of the sea", "childAge": 5, "pages": 4}'
```

Response (shortened):

```json
{
  "story": {
    "title": "Tilly and the Big Blue Sea",
    "pages": [
      {
        "text": "Tilly was a small turtle. She loved the sand, but the sea looked very big.",
        "imagePrompt": "Children's book illustration, small green turtle on a sunny beach looking at the sea, soft colours"
      }
    ],
    "moral": "Trying something new is easier with a friend."
  },
  "ms": 2140
}
```

Invalid input returns `400` with the Zod error details.

## Endpoints

| Method | Path       | Description                 |
|--------|------------|-----------------------------|
| GET    | `/health`  | Health check                |
| POST   | `/stories` | Generate a new story        |

Request body for `/stories`:

| Field      | Type   | Rules                          |
|------------|--------|--------------------------------|
| `topic`    | string | 3 to 200 characters            |
| `childAge` | number | 2 to 10                        |
| `pages`    | number | 3 to 10, default 5             |
| `language` | string | default "English"              |

## Ideas for next steps

- Queue long requests (for example with BullMQ and Redis) and let the client poll for the result
- Save stories to a database such as Supabase
- Generate the images from the image prompts

## License

MIT

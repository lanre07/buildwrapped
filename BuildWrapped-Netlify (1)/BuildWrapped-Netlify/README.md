# BuildWrapped

BuildWrapped turns your 2026 work, lessons, and wins into a story worth carrying into 2027. It is a Year in Review entry for the Netlify Unwrapped hackathon.

## Run locally

```bash
pnpm install
pnpm dev -- --host 0.0.0.0 --port 3000
pnpm build
```

Open the preview and choose **See a sample recap** for the fastest demo, or choose **Build my year** to complete the five-step reflection flow.

## Architecture

- Vite + TypeScript single-page app.
- `src/main.ts` owns the landing, reflection, generation, and result states.
- `src/styles/main.css` contains the responsive editorial design system.
- `netlify/functions/generate-review.js` uses Netlify AI Gateway through the standard OpenAI-compatible environment variables, with a safe fallback when the gateway is unavailable.
- `netlify.toml` maps `/api/generate-review` to the Netlify Function.

## Competition positioning

Theme: **Year in Review**.

Featured primitive: **Netlify AI Gateway**.

Submission explanation: BuildWrapped uses Netlify AI Gateway to transform structured reflections about a user's 2026 work, achievements, lessons, and goals into a personalized year-in-review story with a headline, key highlights, lessons learned, and a 2027 focus plan.

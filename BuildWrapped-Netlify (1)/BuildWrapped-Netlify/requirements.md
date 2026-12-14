# BuildWrapped requirements

## Product

BuildWrapped is a new, English-language Year in Review app for Netlify Unwrapped. It turns a user's 2026 work, lessons, wins, and 2027 focus into a concise personal story.

## Core flow

1. Landing page explains the value in one sentence.
2. User completes a five-step reflection without creating an account.
3. App sends structured reflection data to `/api/generate-review`.
4. Netlify AI Gateway generates a structured review when available.
5. A graceful client-side fallback keeps the preview usable if the endpoint is not available.
6. Result screen shows headline, summary, personality, lesson, achievements, skills, and 2027 focus.
7. User can choose Reflective, Bold, Playful, or Professional tone before generating.
8. Result screen includes an AI-generated three-priority 2027 action plan with first steps.
9. Result screen makes the user archetype a prominent reveal and includes a share caption.
10. User can copy the story, print/save it as PDF, download a visual SVG share card, or start again.
11. User can optionally add multiple attended events with a title, date, note, and uploaded photo.
12. User can present event memories as a slideshow, graphic cards, or both.
13. User can edit, delete, and move events up or down before generating the final recap.

## Competition requirements

- Theme: Year in Review.
- Featured primitive: Netlify AI Gateway powers the core story-generation feature.
- App must be new, publicly accessible, free to use, and in English.
- No login is required.

## UX requirements

- Mobile-first and responsive.
- Premium editorial feel with deep navy, warm orange, lime, and lavender.
- Short, clear copy; no generic dashboard language.
- No account or payment wall.

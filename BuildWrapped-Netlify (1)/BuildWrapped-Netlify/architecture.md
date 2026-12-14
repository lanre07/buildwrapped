# BuildWrapped architecture and design

## Architecture

A lightweight Vite + TypeScript single-page app currently lives in the bound Webdev project. `src/main.ts` owns the small state machine and renders the landing, five-step reflection, generating, and result screens. `src/styles/main.css` owns the visual system. The frontend calls `/api/generate-review`; `netlify/functions/generate-review.js` routes structured prompts through Netlify AI Gateway and returns JSON, with a server fallback when credentials or the provider are unavailable. `netlify.toml` maps the function route. The review schema includes tone, a three-item 2027 priorities array, and a share caption. The browser can export the result as a self-contained SVG card without a server upload.

## Design direction

### Chosen movement

**Editorial kinetic scrapbook**: a premium year-end magazine with playful cut-paper energy and builder-tool precision.

### Principles

- Make progress feel tangible through oversized type and numbered chapters.
- Pair warm celebration with honest, grounded language.
- Use asymmetry, stamps, orbit lines, and hard color blocks instead of a generic centered dashboard.
- Keep every interaction short enough to finish on a phone.

### Palette

Deep navy is the quiet canvas. Orange is the signature action and celebration color. Lime marks momentum and progress. Lavender gives the reflective parts a softer register. Paper white keeps the result readable and printable.

### Typography

Manrope handles clear, contemporary editorial text. DM Mono handles dates, labels, and system-like metadata. Headlines use tight tracking and short line lengths to feel like a magazine cover.

### Brand voice

Warm, specific, lightly poetic, never corporate. Example lines: “Your year was more than a list of tasks.” and “Keep this close. You’re allowed to be proud.”

### Signature elements

- Orange and lime offset shadows on primary actions.
- Orbit lines and floating recap card on the landing page.
- Numbered result chapters and a shareable story-card layout.
- Tone chips let the user steer the editorial voice before generation.
- The archetype is treated as a reveal moment, while the action plan turns reflection into three concrete next moves.
- Copy, print, and SVG download make the result portable beyond the app.
- Event memories are kept in session state as local image data URLs, so users can add photos without an account or upload service. The recap renderer supports a focused slideshow, a graphic-card grid, or both.
- Event order is stored in the same session state and can be adjusted with accessible move-up and move-down controls before generation.

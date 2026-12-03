# Muay Tutor

A Thai-first AI tutor for high-school students. Muay, a 3D anime companion, explains lessons, guides problems step by step and celebrates progress.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
npm run test:e2e   # Playwright, desktop and mobile
npm run format     # Prettier
```

## Screens

Routes live in the URL hash (`#/tutor`), so the build runs on any static host, from any path, without server rewrites.

| Route                      | Purpose                                                                      |
| -------------------------- | ---------------------------------------------------------------------------- |
| `/welcome`                 | First run: focus subjects and weekly goal                                    |
| `/`                        | Dashboard: continue learning, schedule, recent lessons, subject progress     |
| `/tutor/:id?`              | AI tutor chat: streaming, math, code, attachments, subject and mode, history |
| `/lessons`, `/lessons/:id` | Lesson library and the section-by-section reader                             |
| `/schedule`                | Weekly study plan                                                            |

## Structure

```
src/
  styles/tokens.css    design tokens: palette, type scale, spacing, radius, motion, light/dark roles
  components/ui        Button, Menu, Dialog, Progress, Skeleton… (accessible, token-driven)
  components/layout    sidebar, mobile bars, app shell
  components/markdown  Markdown with KaTeX and highlighted code
  mascot/              procedural three.js character (lazy-loaded)
  tutor/               conversations, streaming controller, TutorService
  data/                subjects, lessons (Markdown), progress, schedule
  pages/               one folder per screen
e2e/                   Playwright flows
```

## Replacing the simulations

- **AI replies.** `src/tutor/controller.ts` talks to a `TutorService` (`src/tutor/types.ts`). The current `mockTutor` streams prepared answers. A real backend implements `stream(request, onDelta, signal)` and replaces the one assignment in the controller.
- **Mascot.** `src/mascot/character.ts` builds Muay procedurally. A commissioned model can replace it as long as `buildCharacter()` returns the same `Rig` (head, arms, ahoge, face, dispose).
- **Data.** `src/data/api.ts` simulates network latency over local data. Its functions are the seam for a real API.

Student data, progress, chats and preferences persist in `localStorage` under `muay.*`. Where the browser blocks storage, the app still runs and simply forgets on reload.

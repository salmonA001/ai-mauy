# Muay Tutor

A Thai-first AI tutor for high-school students. Muay, a 3D anime companion, explains lessons, guides problems step by step, sets timed mock exams and celebrates progress.

Everything the student sees is real: answers and mock exams come from Claude, progress is what the student actually did, and exam dates come from the official TCAS site.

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
| `/welcome`                 | First run: nickname, grade, focus subjects and weekly goal                   |
| `/`                        | Dashboard: study time, streak, next lesson, TCAS countdown, planned sessions |
| `/tutor/:id?`              | AI tutor chat: streaming, math, code, images and text files, history         |
| `/lessons`, `/lessons/:id` | Lesson library and the section-by-section reader                             |
| `/schedule`                | Study sessions the student plans, and TCAS dates in that week                |
| `/exams`, `/exams/:id`     | TCAS70 calendar, official past papers, timed mock exams with explanations    |

## Structure

```
src/
  styles/tokens.css    design tokens: palette, type scale, spacing, radius, motion, light/dark roles
  components/ui        Button, Menu, Dialog, Progress, Skeleton… (accessible, token-driven)
  components/layout    sidebar, mobile bars, app shell
  components/markdown  Markdown with KaTeX and highlighted code
  mascot/              procedural three.js character (lazy-loaded)
  tutor/               conversations, streaming controller, the Claude tutor
  exams/               mock exam presets, generation and scoring
  data/                profile, lessons (Markdown), progress, study time, sessions, TCAS dates
  lib/claude.ts        connection to Claude through the claude.ai artifact runtime
  types/               the runtime's `window.claude` contract
  pages/               one folder per screen
e2e/                   Playwright flows
```

## Where the data comes from

- **Answers and mock exams.** Claude, through the `sample` capability of a claude.ai artifact (`src/lib/claude.ts`). Calls run on the viewer's own Claude account, after they allow it. Outside a Claude viewer, `window.claude` does not exist: the tutor and mock exams say so and stay off. Nothing is canned.
- **Progress.** Lesson sections the student completes, and minutes of active study on lessons, the tutor and mock exams: counted while the page is visible and the student has touched it within five minutes (`src/data/useStudyTimer.ts`). The streak is the run of days with any study.
- **Exam dates.** `src/data/tcas.ts` lists only TCAS70 dates published on mytcas.com, each with its source page. The A-Level exam date could not be confirmed from the official site and is not shown. Past papers and answer keys are linked, not copied.
- **Mascot.** `src/mascot/character.ts` builds Muay procedurally. A commissioned model can replace it as long as `buildCharacter()` returns the same `Rig` (head, arms, ahoge, face, dispose).

The profile, progress, chats, sessions and mock exams persist in `localStorage` under `muay.*`. Where the browser blocks storage, the app still runs and simply forgets on reload.

## Testing

Playwright runs in Bangkok time. `e2e/support.ts` stands in for the claude.ai runtime with a fake `window.claude` that follows the `sample` contract: streaming, stop, images, JSON and error codes.

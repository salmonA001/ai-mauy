# Muay Tutor

A Thai-first AI tutor for students from ป.1 to ม.6. Muay, a 3D anime companion, explains lessons, guides problems step by step, sets timed mock exams and celebrates progress.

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
| `/welcome`                 | First run: nickname, grade (ป.1–ม.6), focus subjects and weekly goal         |
| `/`                        | Dashboard: study time, streak, next lesson, TCAS countdown, planned sessions |
| `/tutor/:id?`              | AI tutor chat: streaming, math, code, images and text files, history         |
| `/lessons`, `/lessons/:id` | Lessons for the grade, lessons Claude writes on request, the reader          |
| `/schedule`                | Study sessions the student plans, and TCAS dates in that week                |
| `/exams`, `/exams/:id`     | Timed mock exams with explanations; TCAS70 calendar and papers for ม.4–ม.6   |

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
  data/                grades, profile, lessons (Markdown and Claude-written), progress, study time, sessions, TCAS dates
  lib/claude.ts        connection to Claude through the claude.ai artifact runtime
  types/               the runtime's `window.claude` contract
  pages/               one folder per screen
e2e/                   Playwright flows
```

## Grades

`src/data/grades.ts` covers every grade of basic education, ป.1 to ม.6, in three levels: ประถม (ป.1–ป.6), ม.ต้น (ม.1–ม.3) and ม.ปลาย (ม.4–ม.6). The grade decides:

- **Subjects.** ป.1–ม.3 study วิทยาศาสตร์; ม.4–ม.6 study ฟิสิกส์ and เคมี instead. Maths, English and computing run through every grade.
- **How Claude writes.** Every tutor answer, lesson and exam is pitched at the student's grade and the Thai core curriculum (2560 revision).
- **Lessons.** The built-in lessons follow the ม.4–ม.6 curriculum. Students in any grade can ask Claude for a lesson on what they are studying; it is kept with the built-in ones and can be deleted.
- **Exams.** ม.4–ม.6 practise A-Level-style papers and see the TCAS70 calendar. ป.1–ม.3 take four-choice tests on their own grade's curriculum, with no TCAS.

## Where the data comes from

- **Answers, written lessons and mock exams.** Claude, through the `sample` capability of a claude.ai artifact (`src/lib/claude.ts`). Calls run on the viewer's own Claude account, after they allow it. Outside a Claude viewer, `window.claude` does not exist: the tutor and mock exams say so and stay off. Nothing is canned.
- **Progress.** Lesson sections the student completes, and minutes of active study on lessons, the tutor and mock exams: counted while the page is visible and the student has touched it within five minutes (`src/data/useStudyTimer.ts`). The streak is the run of days with any study.
- **Exam dates.** `src/data/tcas.ts` lists only TCAS70 dates published on mytcas.com, each with its source page. The A-Level exam date could not be confirmed from the official site and is not shown. Past papers and answer keys are linked, not copied.
- **Mascot.** `src/mascot/character.ts` builds Muay procedurally. A commissioned model can replace it as long as `buildCharacter()` returns the same `Rig` (head, arms, ahoge, face, dispose).

The profile, progress, written lessons, chats, sessions and mock exams persist in `localStorage` under `muay.*`. Where the browser blocks storage, the app still runs and simply forgets on reload.

## Testing

Playwright runs in Bangkok time. `e2e/support.ts` stands in for the claude.ai runtime with a fake `window.claude` that follows the `sample` contract: streaming, stop, images, JSON and error codes.

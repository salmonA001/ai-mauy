import { expect, type Page } from '@playwright/test';

export const NICKNAME = 'ต้นข้าว';

/** Starts the session as a student who has already finished welcome: ม.5 focusing on maths and physics unless told otherwise. */
export async function onboard(page: Page, student: { grade?: string; focusSubjects?: string[] } = {}) {
  const profile = { nickname: NICKNAME, grade: 'ม.5', weeklyGoalHours: 6, focusSubjects: ['math', 'physics'], ...student };
  await page.addInitScript((profile) => {
    if (localStorage.getItem('muay.profile') !== null) return;
    localStorage.setItem('muay.profile', JSON.stringify(profile));
  }, profile);
}

export interface ClaudeCall {
  input: string | { role: string; content: string }[];
  images: number;
  json: boolean;
}

/**
 * Stands in for the claude.ai runtime, which only exists inside a Claude viewer.
 * Implements the `sample` contract: streams through `onText`, honours `signal`, rejects with `{code, message, text?}`.
 * `failFirst` makes the first call fail with that error code.
 */
export async function fakeClaude(page: Page, options: { failFirst?: string } = {}) {
  await page.addInitScript(({ failFirst }) => {
    type Options = { onText?: (u: { text: string; delta: string }) => void; signal?: AbortSignal; images?: Blob[] };
    const calls: unknown[] = [];
    let failure = failFirst ?? null;
    let replies = 0;

    const wait = (ms: number, signal?: AbortSignal) =>
      new Promise<void>((resolve, reject) => {
        if (signal?.aborted) return reject(new Error('aborted'));
        const timer = setTimeout(resolve, ms);
        signal?.addEventListener('abort', () => {
          clearTimeout(timer);
          reject(new Error('aborted'));
        });
      });

    function takeFailure() {
      if (!failure) return;
      const code = failure;
      failure = null;
      throw { code, message: `fake ${code}` };
    }

    async function sample(input: { role: string; content: string }[], options: Options = {}) {
      calls.push({ input, images: options.images?.length ?? 0, json: false });
      await wait(50, options.signal).catch(() => {
        throw { code: 'cancelled', message: 'cancelled' };
      });
      takeFailure();
      replies += 1;
      const question = input.at(-1)!.content;
      const text = [
        `คำตอบที่ ${replies} จากหมวย`,
        `เรื่องที่ถาม: ${question}`,
        // Display math on its own lines, as the tutor instructions ask, and the one-line form Claude sometimes writes anyway
        '$$\n\\int_0^1 \\left(x^2 + 2x + 1\\right)\\,dx + \\int_0^1 \\left(x^3 + 3x^2 + 3x + 1\\right)\\,dx + \\sum_{k=1}^{100} \\frac{k^2 + k + 1}{k^3 + 2k + 5}\n$$',
        'จึงได้ $$\\frac{\\displaystyle\\sum_{k=1}^{100} k^2 + k + 1 + \\int_0^1 x^3 + 3x^2 + 3x + 1\\,dx}{\\displaystyle\\prod_{k=1}^{10} (k^3 + 2k + 5)(k^2 + 7k + 11)}$$ เป็นคำตอบ',
        '```python\ndef fibonacci_sequence_with_a_rather_long_name(n): return [a for a in range(n) if a % 2 == 0 or a % 3 == 0 or a % 5 == 0]\n```',
        'ลองคิดต่อดูนะ',
      ].join('\n\n');
      let shown = '';
      for (const piece of text.match(/[\s\S]{1,8}/g)!) {
        try {
          await wait(25, options.signal);
        } catch {
          throw { code: 'cancelled', message: 'cancelled', ...(shown && { text: shown }) };
        }
        shown += piece;
        options.onText?.({ text: shown, delta: piece });
      }
      return { text, truncated: false, modelTierApplied: 'default' };
    }

    // Answers whichever JSON the prompt asks for: a lesson, or an exam with the asked number of choices
    sample.json = async (input: string, options: Options = {}) => {
      calls.push({ input, images: 0, json: true });
      await wait(300, options.signal).catch(() => {
        throw { code: 'cancelled', message: 'cancelled' };
      });
      takeFailure();
      if (input.includes('"sections"')) {
        const topic = input.match(/เรื่อง "([^"]+)"/)![1];
        return {
          title: `รู้จัก${topic}`,
          unit: 'หน่วยที่ 1',
          summary: `${topic}ฉบับเข้าใจง่าย`,
          minutes: 15,
          sections: [
            { title: `${topic}คืออะไร`, body: 'แบ่งพิซซ่าเป็น 4 ชิ้นเท่า ๆ กัน หนึ่งชิ้นคือ $\\frac{1}{4}$ ของถาด' },
            { title: 'ลองคิดดู', body: 'ถ้ากิน 2 ชิ้น กินไปกี่ส่วนของถาด' },
          ],
        };
      }
      const choices = Number(input.match(/แต่ละข้อมี (\d) ตัวเลือก/)![1]);
      return {
        questions: Array.from({ length: 10 }, (_, i) => ({
          question: `ข้อที่ ${i + 1}: ถ้า $x = ${i}$ แล้ว $x + 1$ เท่ากับเท่าไร`,
          choices: Array.from({ length: choices }, (_, c) => `$${i + c}$`),
          answer: 1,
          explanation: `แทนค่า $x = ${i}$ จะได้ $${i} + 1 = ${i + 1}$`,
        })),
      };
    };

    Object.assign(window, {
      __claudeCalls: calls,
      claude: { use: async (name: string) => (name === 'sample' ? sample : null) },
    });
  }, options);
}

export async function claudeCalls(page: Page): Promise<ClaudeCall[]> {
  return page.evaluate(() => (window as unknown as { __claudeCalls: ClaudeCall[] }).__claudeCalls);
}

export async function waitForReply(page: Page) {
  await expect(page.getByRole('button', { name: 'ตอบใหม่อีกแบบ' })).toBeVisible({ timeout: 15_000 });
}

export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
}

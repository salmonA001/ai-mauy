import { expect, test } from '@playwright/test';
import { claudeCalls, fakeClaude, NICKNAME, onboard, waitForReply } from './support';

/** Paths resolve from the project root, where Playwright runs. */
const IMAGE = 'e2e/fixtures/problem.png';

test.describe('with Claude', () => {
  test.beforeEach(async ({ page }) => {
    await onboard(page);
    await fakeClaude(page);
  });

  test('a question from the dashboard opens a chat and streams Claude’s answer', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('textbox', { name: 'ถามหมวย' }).fill('ช่วยอธิบายกฎลูกโซ่ให้หน่อย');
    await page.getByRole('button', { name: 'ส่งคำถาม' }).click();

    await expect(page).toHaveURL(/\/tutor\/[\w-]+$/);
    const thread = page.getByRole('log', { name: 'บทสนทนา' });
    await expect(thread.getByText('ช่วยอธิบายกฎลูกโซ่ให้หน่อย')).toBeVisible();
    await expect(page.getByRole('button', { name: 'หยุดตอบ' })).toBeVisible();

    const answer = thread.getByRole('article', { name: 'คำตอบจากหมวย' });
    await waitForReply(page);
    await expect(answer).toContainText('เรื่องที่ถาม: ช่วยอธิบายกฎลูกโซ่ให้หน่อย');
    await expect(answer.locator('.katex').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'ส่ง', exact: true })).toBeVisible();

    const [call] = await claudeCalls(page);
    const instructions = (call.input as { content: string }[])[0].content;
    expect(instructions).toContain(`กำลังคุยกับ ${NICKNAME} นักเรียนชั้น ม.5`);
  });

  test('an answer can be copied and regenerated', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/#/tutor');
    const input = page.getByRole('textbox', { name: 'ข้อความถึงหมวย' });
    await input.fill('ทำไมขว้างที่ 45 องศาถึงไกลที่สุด');
    await input.press('Enter');
    await waitForReply(page);

    const answers = page.getByRole('log', { name: 'บทสนทนา' }).getByRole('article', { name: 'คำตอบจากหมวย' });
    await expect(answers).toContainText('คำตอบที่ 1');
    await answers.getByRole('button', { name: 'คัดลอก', exact: true }).click();
    await expect(answers.getByRole('button', { name: 'คัดลอกแล้ว' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('เรื่องที่ถาม: ทำไมขว้างที่ 45 องศาถึงไกลที่สุด');

    await page.getByRole('button', { name: 'ตอบใหม่อีกแบบ' }).click();
    await expect(page.getByRole('button', { name: 'หยุดตอบ' })).toBeVisible();
    await waitForReply(page);
    await expect(answers).toHaveCount(1);
    await expect(answers).toContainText('คำตอบที่ 2');
  });

  test('a reply can be stopped mid-stream', async ({ page }) => {
    await page.goto('/#/tutor');
    const input = page.getByRole('textbox', { name: 'ข้อความถึงหมวย' });
    await input.fill('สรุปหลักของเลอชาเตอลิเอ');
    await input.press('Enter');

    await page.getByRole('button', { name: 'หยุดตอบ' }).click();
    await expect(page.getByText(/^หยุด(ตอบกลางคันแล้ว|ก่อนเริ่มตอบ)$/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'ส่ง', exact: true })).toBeVisible();
  });

  test('a photo of a problem goes to Claude with the question', async ({ page }) => {
    await page.goto('/#/tutor');
    const imageInput = page.locator('input[type="file"][accept^="image/"]');
    await imageInput.setInputFiles(IMAGE);
    await expect(page.getByRole('img', { name: 'problem.png' })).toBeVisible();

    await page.getByRole('button', { name: 'นำ problem.png ออก' }).click();
    await expect(page.getByRole('img', { name: 'problem.png' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'ส่ง', exact: true })).toBeDisabled();

    await imageInput.setInputFiles(IMAGE);
    await page.getByRole('button', { name: 'ส่ง', exact: true }).click();

    const thread = page.getByRole('log', { name: 'บทสนทนา' });
    await expect(thread.getByRole('img', { name: 'problem.png' })).toBeVisible();
    await waitForReply(page);
    expect((await claudeCalls(page)).at(-1)!.images).toBe(1);
  });

  test('a text file is read and its contents sent to Claude', async ({ page }) => {
    await page.goto('/#/tutor');
    await page.locator('input[type="file"][accept^=".txt"]').setInputFiles('e2e/fixtures/loop.py');
    await page.getByRole('textbox', { name: 'ข้อความถึงหมวย' }).fill('โค้ดนี้พิมพ์อะไรออกมา');
    await page.getByRole('button', { name: 'ส่ง', exact: true }).click();
    await waitForReply(page);

    const input = (await claudeCalls(page)).at(-1)!.input as { content: string }[];
    expect(input.at(-1)!.content).toContain('print(i)');
  });

  test('subject and teaching mode can be chosen before asking', async ({ page }) => {
    await page.goto('/#/tutor');
    await page.getByRole('button', { name: 'วิธีสอน: อธิบาย' }).click();
    await page.getByRole('menuitemradio', { name: /ฝึกโจทย์/ }).click();
    await expect(page.getByRole('button', { name: 'วิธีสอน: ฝึกโจทย์' })).toBeFocused();

    await page.getByRole('button', { name: 'วิชา: ทุกวิชา' }).click();
    await page.getByRole('menuitemradio', { name: /ฟิสิกส์/ }).click();
    await expect(page.getByRole('button', { name: 'วิชา: ฟิสิกส์' })).toBeVisible();

    await page.getByRole('textbox', { name: 'ข้อความถึงหมวย' }).fill('ขอโจทย์โมเมนตัม');
    await page.getByRole('button', { name: 'ส่ง', exact: true }).click();
    await waitForReply(page);
    const instructions = ((await claudeCalls(page)).at(-1)!.input as { content: string }[])[0].content;
    expect(instructions).toContain('วิชา: ฟิสิกส์');
    expect(instructions).toContain('สร้างโจทย์ให้ลองทำ');
  });

  test('a chat can be deleted from its menu', async ({ page }) => {
    await page.goto('/#/tutor');
    await page.getByRole('textbox', { name: 'ข้อความถึงหมวย' }).fill('Fibonacci คืออะไร');
    await page.getByRole('button', { name: 'ส่ง', exact: true }).click();
    await waitForReply(page);
    const url = page.url();

    await page.getByRole('button', { name: 'ตัวเลือกเพิ่มเติม' }).click();
    await page.getByRole('menuitem', { name: 'ลบแชทนี้' }).click();
    await expect(page).toHaveURL(/\/tutor$/);

    await page.goto(url);
    await expect(page.getByText('ไม่พบแชทนี้ อาจถูกลบไปแล้ว')).toBeVisible();
  });
});

test('a failed reply explains why and can be retried', async ({ page }) => {
  await onboard(page);
  await fakeClaude(page, { failFirst: 'rate_limited' });
  await page.goto('/#/tutor');
  await page.getByRole('textbox', { name: 'ข้อความถึงหมวย' }).fill('อธิบายสมดุลเคมี');
  await page.getByRole('button', { name: 'ส่ง', exact: true }).click();

  await expect(page.getByRole('alert')).toContainText('ถามถี่เกินไป');
  await page.getByRole('button', { name: 'ลองอีกครั้ง' }).click();
  await waitForReply(page);
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('outside claude.ai the tutor says why it cannot answer', async ({ page }) => {
  await onboard(page);
  await page.goto('/#/tutor');
  await expect(page.getByRole('status').filter({ hasText: 'ต้องเปิดแอปนี้ผ่าน claude.ai' })).toBeVisible();
  await page.getByRole('textbox', { name: 'ข้อความถึงหมวย' }).fill('สวัสดี');
  await expect(page.getByRole('button', { name: 'ส่ง', exact: true })).toBeDisabled();
});

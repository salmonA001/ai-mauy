import { expect, test } from '@playwright/test';
import { onboard, REPLY_TIMEOUT, waitForReply } from './support';

/** Paths resolve from the project root, where Playwright runs. */
const IMAGE = 'e2e/fixtures/problem.png';

test.beforeEach(async ({ page }) => onboard(page));

test('a question from the dashboard opens a chat and streams the answer', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'ถามหมวย' }).fill('ช่วยอธิบายกฎลูกโซ่ให้หน่อย');
  await page.getByRole('button', { name: 'ส่งคำถาม' }).click();

  await expect(page).toHaveURL(/\/tutor\/[\w-]+$/);
  const thread = page.getByRole('log', { name: 'บทสนทนา' });
  await expect(thread.getByText('ช่วยอธิบายกฎลูกโซ่ให้หน่อย')).toBeVisible();
  await expect(page.getByRole('button', { name: 'หยุดตอบ' })).toBeVisible();

  const answer = thread.getByRole('article', { name: 'คำตอบจากหมวย' });
  await expect(answer).toContainText('ฟังก์ชันซ้อนฟังก์ชัน', { timeout: REPLY_TIMEOUT });
  await waitForReply(page);
  await expect(answer.locator('.katex').first()).toBeVisible();
  await expect(answer).toContainText('คณิตศาสตร์');
  await expect(page.getByRole('button', { name: 'ส่ง', exact: true })).toBeVisible();
});

test('an answer can be copied and regenerated', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/#/tutor');
  const input = page.getByRole('textbox', { name: 'ข้อความถึงหมวย' });
  await input.fill('ทำไมขว้างที่ 45 องศาถึงไกลที่สุด');
  await input.press('Enter');
  await waitForReply(page);

  const answers = page.getByRole('log', { name: 'บทสนทนา' }).getByRole('article', { name: 'คำตอบจากหมวย' });
  const first = await answers.innerText();

  await answers.getByRole('button', { name: 'คัดลอก', exact: true }).click();
  await expect(answers.getByRole('button', { name: 'คัดลอกแล้ว' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('มุมที่ขว้างได้ไกลที่สุดคือ $45^\\circ$');

  await page.getByRole('button', { name: 'ตอบใหม่อีกแบบ' }).click();
  await expect(page.getByRole('button', { name: 'หยุดตอบ' })).toBeVisible();
  await waitForReply(page);
  await expect(answers).toHaveCount(1);
  expect(await answers.innerText()).not.toBe(first);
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

test('a photo of a problem can be attached and sent', async ({ page }) => {
  await page.goto('/#/tutor');
  await page.locator('input[type="file"][accept="image/*"]').setInputFiles(IMAGE);
  await expect(page.getByRole('img', { name: 'problem.png' })).toBeVisible();

  await page.getByRole('button', { name: 'นำ problem.png ออก' }).click();
  await expect(page.getByRole('img', { name: 'problem.png' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'ส่ง', exact: true })).toBeDisabled();

  await page.locator('input[type="file"][accept="image/*"]').setInputFiles(IMAGE);
  await page.getByRole('button', { name: 'ส่ง', exact: true }).click();

  const thread = page.getByRole('log', { name: 'บทสนทนา' });
  await expect(thread.getByRole('img', { name: 'problem.png' })).toBeVisible();
  await waitForReply(page);
});

test('subject and teaching mode can be chosen before asking', async ({ page }) => {
  await page.goto('/#/tutor');
  await page.getByRole('button', { name: 'วิธีสอน: อธิบาย' }).click();
  await page.getByRole('menuitemradio', { name: /ฝึกโจทย์/ }).click();
  await expect(page.getByRole('button', { name: 'วิธีสอน: ฝึกโจทย์' })).toBeFocused();

  await page.getByRole('button', { name: 'วิชา: ทุกวิชา' }).click();
  await page.getByRole('menuitemradio', { name: /ฟิสิกส์/ }).click();
  await expect(page.getByRole('button', { name: 'วิชา: ฟิสิกส์' })).toBeVisible();
});

test('a chat can be deleted from its menu', async ({ page }) => {
  await page.goto('/#/tutor/seed-fib');
  await expect(
    page
      .getByRole('log', { name: 'บทสนทนา' })
      .getByText(/fibonacci/i)
      .first(),
  ).toBeVisible();
  await page.getByRole('button', { name: 'ตัวเลือกเพิ่มเติม' }).click();
  await page.getByRole('menuitem', { name: 'ลบแชทนี้' }).click();

  await expect(page).toHaveURL(/\/tutor$/);
  await page.goto('/#/tutor/seed-fib');
  await expect(page.getByText('ไม่พบแชทนี้ อาจถูกลบไปแล้ว')).toBeVisible();
});

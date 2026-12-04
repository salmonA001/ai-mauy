import { expect, test } from '@playwright/test';
import { claudeCalls, fakeClaude, onboard } from './support';

test.beforeEach(async ({ page }) => onboard(page));

test('the exam page counts down to the next official TCAS70 date and links to official papers', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-04T10:00:00+07:00'));
  await page.goto('/#/exams');
  await expect(page.getByRole('region', { name: 'วันสำคัญถัดไป' })).toContainText('41 วัน');
  await expect(page.getByRole('region', { name: 'วันสำคัญถัดไป' })).toContainText('ถึงสมัครสอบ A-Level');
  await expect(page.getByRole('link', { name: /ข้อสอบ A-Level พร้อมเฉลย/ })).toHaveAttribute('href', 'https://www.mytcas.com/answers/');
  await expect(page.getByRole('link', { name: 'สอบ TGAT', exact: true })).toHaveAttribute('href', /^https:\/\/www\.mytcas\.com\//);
});

test('a mock exam written by Claude is timed, scored and explained', async ({ page }) => {
  await fakeClaude(page);
  await page.goto('/#/exams');
  await page.getByRole('button', { name: 'เริ่มทำ A-Level คณิตศาสตร์ประยุกต์ 1' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'หมวยกำลังออกข้อสอบ' })).toBeVisible();

  await expect(page).toHaveURL(/\/exams\/[\w-]+$/);
  await expect(page.getByRole('timer', { name: 'เวลาที่เหลือ' })).toHaveText(/^(30:00|29:5\d)$/);
  const prompt = (await claudeCalls(page)).at(-1)!;
  expect(prompt.json).toBe(true);
  expect(prompt.input).toContain('A-Level คณิตศาสตร์ประยุกต์ 1');

  // The fake key is choice 2 everywhere: answer seven right, two wrong, leave one blank
  const questions = page.getByRole('group', { name: /^ข้อ \d+$/ });
  await expect(questions).toHaveCount(10);
  for (let i = 0; i < 9; i++) {
    await questions
      .nth(i)
      .locator('label')
      .nth(i < 7 ? 1 : 0)
      .click();
  }
  await expect(page.getByText('ตอบแล้ว 9/10')).toBeVisible();
  await page.getByRole('button', { name: 'ส่งคำตอบ' }).first().click();

  await expect(page.getByRole('region', { name: 'คะแนน' })).toContainText('7/10');
  await expect(page.getByText('ข้อ 10 · ไม่ได้ตอบ')).toBeVisible();
  await expect(page.getByText('ข้อ 8 · ผิด')).toBeVisible();

  await page.getByRole('link', { name: 'ถามหมวยข้อนี้' }).nth(7).click();
  await expect(page).toHaveURL(/\/tutor\/[\w-]+$/);
  await expect(page.getByRole('log', { name: 'บทสนทนา' })).toContainText('ช่วยอธิบายข้อสอบจำลองข้อ 8');

  await page.goto('/#/exams');
  await expect(page.getByRole('link', { name: /A-Level คณิตศาสตร์ประยุกต์ 1/ })).toContainText('7/10');
});

test('the exam submits itself when time runs out', async ({ page }) => {
  await page.clock.install();
  await fakeClaude(page);
  await page.goto('/#/exams');
  await page.getByRole('button', { name: 'เริ่มทำ A-Level ภาษาอังกฤษ' }).click();
  await page.clock.runFor(1000);
  await expect(page.getByRole('timer', { name: 'เวลาที่เหลือ' })).toBeVisible();

  await page.getByRole('group', { name: 'ข้อ 1' }).locator('label').nth(1).click();
  await page.clock.fastForward('15:01');
  await expect(page.getByRole('region', { name: 'คะแนน' })).toContainText('1/10');
});

test('outside claude.ai mock exams explain why they cannot start', async ({ page }) => {
  await page.goto('/#/exams');
  await expect(page.getByRole('status').filter({ hasText: 'ต้องเปิดแอปนี้ผ่าน claude.ai' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'เริ่มทำ A-Level เคมี' })).toBeDisabled();
});

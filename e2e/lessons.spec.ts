import { expect, test } from '@playwright/test';
import { onboard } from './support';

test.beforeEach(async ({ page }) => onboard(page));

test('finishing every section celebrates the lesson and leads to the next one', async ({ page }) => {
  await page.goto('/#/lessons/p-projectile');
  await expect(page.getByRole('heading', { level: 1, name: 'การเคลื่อนที่แบบโพรเจกไทล์' })).toBeVisible();
  await expect(page.getByText('0 จาก 3 ส่วน')).toBeVisible();

  await page.getByRole('button', { name: 'เข้าใจแล้ว ไปต่อ' }).click();
  await expect(page.getByText('1 จาก 3 ส่วน')).toBeVisible();
  await page.getByRole('button', { name: 'เข้าใจแล้ว ไปต่อ' }).click();
  await expect(page.getByText('2 จาก 3 ส่วน')).toBeVisible();
  await page.getByRole('button', { name: 'จบบทเรียน' }).click();

  const dialog = page.getByRole('dialog', { name: 'การเคลื่อนที่แบบโพรเจกไทล์' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('เรียนจบแล้ว')).toBeVisible();
  await dialog.getByRole('link', { name: 'บทถัดไป: การเคลื่อนที่แบบวงกลม' }).click();

  await expect(page).toHaveURL(/\/lessons\/p-circular$/);
  await expect(page.getByRole('heading', { level: 1, name: 'การเคลื่อนที่แบบวงกลม' })).toBeVisible();

  await page.goto('/#/lessons?subject=physics');
  await expect(page.getByRole('link', { name: /การเคลื่อนที่แบบโพรเจกไทล์/ })).toContainText('เรียนจบแล้ว');
});

test('lessons can be searched and filtered by subject', async ({ page }) => {
  await page.goto('/#/lessons');
  await page.getByRole('searchbox', { name: 'ค้นหาบทเรียน' }).fill('recursion');
  await expect(page.getByRole('link', { name: /Recursion ใน Python/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /กฎลูกโซ่/ })).toHaveCount(0);

  await page.getByRole('searchbox', { name: 'ค้นหาบทเรียน' }).fill('');
  await page.getByRole('tab', { name: /เคมี/ }).click();
  await expect(page).toHaveURL(/subject=chemistry/);
  await expect(page.getByRole('link', { name: /หลักของเลอชาเตอลิเอ/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /กฎลูกโซ่/ })).toHaveCount(0);
});

test('active minutes in a lesson count toward the weekly goal and streak', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#/lessons/m-limit');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.mouse.wheel(0, 200);
  await page.clock.runFor('02:00');

  await page.getByRole('link', { name: 'หน้าหลัก', exact: true }).click();
  await expect(page.getByText(/สัปดาห์นี้เรียนไป 2 นาที/)).toBeVisible();
  await expect(page.getByText('เรียนต่อเนื่อง 1 วัน')).toBeVisible();
});

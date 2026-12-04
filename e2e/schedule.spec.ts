import { expect, test } from '@playwright/test';
import { onboard } from './support';

test.beforeEach(async ({ page }) => onboard(page));

test('the student plans a study session, sees it on the dashboard and removes it', async ({ page }) => {
  await page.goto('/#/schedule');
  await expect(page.getByText(/ยังไม่มีแผนการเรียนในสัปดาห์นี้/)).toBeVisible();

  await page.getByRole('button', { name: 'เพิ่มเวลาเรียน' }).click();
  const dialog = page.getByRole('dialog', { name: 'เพิ่มเวลาเรียน' });
  await dialog.getByRole('textbox', { name: 'จะเรียนอะไร' }).fill('ทบทวนอนุพันธ์ 10 ข้อ');
  await dialog.getByRole('combobox', { name: 'วิชา' }).selectOption({ label: 'คณิตศาสตร์' });
  await dialog.getByRole('combobox', { name: 'นานเท่าไร' }).selectOption({ label: '45 นาที' });
  // Late tonight, so the session is still ahead whenever the test runs
  await dialog.getByLabel('เวลา').fill('23:30');
  await dialog.getByRole('button', { name: 'บันทึก' }).click();
  await expect(dialog).toBeHidden();

  await expect(page.getByText('ทบทวนอนุพันธ์ 10 ข้อ')).toBeVisible();
  await expect(page.getByText('คณิตศาสตร์ · 45 นาที')).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'สรุปสัปดาห์' })).toContainText('รวม 45 นาที');

  await page.getByRole('link', { name: 'หน้าหลัก', exact: true }).click();
  await expect(page.getByText('ทบทวนอนุพันธ์ 10 ข้อ')).toBeVisible();

  await page.getByRole('link', { name: 'ตารางเรียน', exact: true }).click();
  await page.getByRole('button', { name: 'ลบ ทบทวนอนุพันธ์ 10 ข้อ' }).click();
  await expect(page.getByText(/ยังไม่มีแผนการเรียนในสัปดาห์นี้/)).toBeVisible();
});

test('TCAS exam days show up in the week they fall in', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-28T10:00:00+07:00'));
  await page.goto('/#/schedule');
  await expect(page.getByRole('list', { name: 'วันสำคัญ TCAS70 ในสัปดาห์นี้' })).toContainText('สอบ TGAT');
});

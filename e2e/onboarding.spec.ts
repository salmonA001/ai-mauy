import { expect, test } from '@playwright/test';

test('a new student introduces themselves and starts from an empty, honest dashboard', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/welcome$/);

  const start = page.getByRole('button', { name: 'เริ่มเรียนกับหมวย' });
  await expect(start).toBeDisabled();

  await page.getByRole('textbox', { name: 'ชื่อเล่น' }).fill('มะปราง');
  await page.getByRole('radio', { name: 'ม.6' }).click();
  await expect(start).toBeDisabled();

  const chemistry = page.getByRole('button', { name: 'เคมี', exact: true });
  await chemistry.click();
  await expect(chemistry).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('radio', { name: '9 ชม.' }).click();
  await expect(page.getByText('ประมาณวันละ 77 นาที')).toBeVisible();

  await start.click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1, name: /มะปราง/ })).toBeVisible();
  await expect(page.getByText('สัปดาห์นี้เรียนไป 0 นาที จากเป้า 9 ชม.')).toBeVisible();
  await expect(page.getByText('เริ่มนับวันเรียนต่อเนื่องได้วันนี้')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'บทเรียนถัดไป' })).toBeVisible();
  await expect(page.getByText('บทเรียนที่เปิดอ่านจะแสดงที่นี่')).toBeVisible();
  await expect(page.getByText('ยังไม่มีแผนการเรียน')).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1, name: /มะปราง/ })).toBeVisible();
});

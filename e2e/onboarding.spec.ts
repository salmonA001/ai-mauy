import { expect, test } from '@playwright/test';

test('a new student sets focus subjects and a weekly goal before reaching the dashboard', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/welcome$/);

  const start = page.getByRole('button', { name: 'เริ่มเรียนกับหมวย' });
  for (const name of ['คณิตศาสตร์', 'ฟิสิกส์']) {
    const chip = page.getByRole('button', { name, exact: true });
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await chip.click();
  }
  await expect(start).toBeDisabled();

  const chemistry = page.getByRole('button', { name: 'เคมี', exact: true });
  await chemistry.click();
  await expect(chemistry).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('radio', { name: '9 ชม.' }).click();
  await expect(page.getByText('ประมาณวันละ 77 นาที')).toBeVisible();

  await start.click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1, name: /พิมพ์/ })).toBeVisible();
  await expect(page.getByText(/จากเป้า 9 ชม\./)).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/$/);
});

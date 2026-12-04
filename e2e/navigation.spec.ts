import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, fakeClaude, NICKNAME, onboard, waitForReply } from './support';

test.beforeEach(async ({ page }) => onboard(page));

test('every section is reachable from the main menu without horizontal scrolling', async ({ page, isMobile }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: new RegExp(NICKNAME) })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  const sections = [
    { link: 'ตารางเรียน', heading: 'ตารางเรียน', url: /\/schedule$/ },
    { link: 'บทเรียน', heading: 'บทเรียน', url: /\/lessons$/ },
    { link: 'เตรียมสอบ', heading: 'เตรียมสอบ', url: /\/exams$/ },
    { link: 'หน้าหลัก', heading: new RegExp(NICKNAME), url: /\/$/ },
  ];
  for (const { link, heading, url } of sections) {
    await page.getByRole('link', { name: link, exact: true }).click();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  }

  await page.getByRole('link', { name: 'ติวเตอร์', exact: true }).click();
  await expect(page).toHaveURL(/\/tutor$/);
  const composer = page.getByRole('textbox', { name: 'ข้อความถึงหมวย' });
  // The composer only takes focus with a precise pointer, so touch keyboards don't pop up uninvited
  if (isMobile) await expect(composer).not.toBeFocused();
  else await expect(composer).toBeFocused();
});

test('a chat with wide formulas and code stays within the screen', async ({ page, isMobile }) => {
  await fakeClaude(page);
  await page.goto('/#/tutor');
  await page.getByRole('textbox', { name: 'ข้อความถึงหมวย' }).fill('ขอสูตรยาว ๆ กับโค้ดตัวอย่าง');
  await page.getByRole('button', { name: 'ส่ง', exact: true }).click();
  await waitForReply(page);
  await expect(page.getByRole('log', { name: 'บทสนทนา' }).locator('.katex-display').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'คัดลอกโค้ด' }).first()).toBeVisible();
  await expectNoHorizontalOverflow(page);

  if (isMobile) {
    await expect(page.getByRole('navigation', { name: 'เมนูหลัก' })).toHaveCount(0);
    await page.getByRole('button', { name: 'กลับหน้าหลัก' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('navigation', { name: 'เมนูหลัก' })).toBeVisible();
  }
});

test('chat history opens as a sheet on small screens and lists past chats', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Desktop shows history in a fixed column');
  await fakeClaude(page);
  await page.goto('/#/tutor');
  await page.getByRole('textbox', { name: 'ข้อความถึงหมวย' }).fill('Fibonacci คืออะไร');
  await page.getByRole('button', { name: 'ส่ง', exact: true }).click();
  await waitForReply(page);
  const chatUrl = page.url();

  await page.getByRole('button', { name: 'แชทใหม่' }).click();
  await expect(page).toHaveURL(/\/tutor$/);
  await page.getByRole('button', { name: 'ประวัติแชท' }).click();
  const sheet = page.getByRole('dialog', { name: 'ประวัติแชท' });
  await expect(sheet).toBeVisible();
  await sheet.getByRole('link', { name: /Fibonacci/ }).click();
  await expect(page).toHaveURL(chatUrl);
  await expect(sheet).toBeHidden();
});

test('the chosen theme applies immediately and survives a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^บัญชีของ/ }).click();
  await page.getByRole('menuitemradio', { name: 'มืด' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('unknown addresses show a way back home', async ({ page }) => {
  await page.goto('/#/does-not-exist');
  await expect(page.getByRole('heading', { name: 'ไม่พบหน้านี้' })).toBeVisible();
  await page.getByRole('link', { name: 'กลับหน้าหลัก' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('the app still starts where the browser blocks storage', async ({ browser }) => {
  const page = await browser.newPage();
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage is disabled', 'SecurityError');
      },
    });
  });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/');
  await page.getByRole('textbox', { name: 'ชื่อเล่น' }).fill('ฟ้า');
  await page.getByRole('radio', { name: 'ม.4' }).click();
  await page.getByRole('button', { name: 'คณิตศาสตร์', exact: true }).click();
  await page.getByRole('button', { name: 'เริ่มเรียนกับหมวย' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /ฟ้า/ })).toBeVisible();
  expect(errors).toEqual([]);
  await page.close();
});

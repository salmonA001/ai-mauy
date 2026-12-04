import { expect, test } from '@playwright/test';
import { claudeCalls, fakeClaude, NICKNAME, onboard, waitForReply } from './support';

test('welcome offers every grade and only the subjects that grade studies', async ({ page }) => {
  await page.goto('/#/welcome');
  await page.getByRole('textbox', { name: 'ชื่อเล่น' }).fill('น้ำใส');
  await expect(page.getByRole('radiogroup', { name: 'ระดับชั้น' }).getByRole('radio')).toHaveCount(12);
  const start = page.getByRole('button', { name: 'เริ่มเรียนกับหมวย' });

  await page.getByRole('radio', { name: 'ม.5' }).click();
  await page.getByRole('button', { name: 'ฟิสิกส์', exact: true }).click();
  await expect(start).toBeEnabled();

  // ป.4 does not study physics: it leaves the list and the focus
  await page.getByRole('radio', { name: 'ป.4' }).click();
  await expect(page.getByRole('button', { name: 'ฟิสิกส์', exact: true })).toHaveCount(0);
  await expect(start).toBeDisabled();
  await page.getByRole('button', { name: 'วิทยาศาสตร์', exact: true }).click();
  await start.click();

  await expect(page.getByRole('heading', { name: 'เริ่มบทเรียนแรกกับหมวย' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'TCAS70' })).toHaveCount(0);

  await page.getByRole('link', { name: 'ให้หมวยเขียนบทเรียน' }).click();
  await expect(page.getByRole('dialog', { name: 'ให้หมวยเขียนบทเรียน' })).toBeVisible();
});

test.describe('a primary student', () => {
  test.beforeEach(async ({ page }) => {
    await onboard(page, { grade: 'ป.4', focusSubjects: ['math', 'science'] });
    await fakeClaude(page);
  });

  test('Claude writes a lesson for their grade, which they can study and remove', async ({ page }) => {
    await page.goto('/#/lessons');
    await expect(page.getByRole('heading', { name: 'ยังไม่มีบทเรียนของชั้น ป.4' })).toBeVisible();
    await page.getByRole('button', { name: 'เขียนบทเรียนแรก' }).click();

    const dialog = page.getByRole('dialog', { name: 'ให้หมวยเขียนบทเรียน' });
    await expect(dialog.getByRole('combobox', { name: 'วิชา' }).locator('option')).toHaveText([
      'คณิตศาสตร์',
      'วิทยาศาสตร์',
      'ภาษาอังกฤษ',
      'วิทยาการคำนวณ',
    ]);
    await dialog.getByRole('textbox', { name: 'เรื่องที่อยากเรียน' }).fill('เศษส่วน');
    await dialog.getByRole('button', { name: 'เขียนบทเรียน' }).click();
    await expect(dialog.getByRole('status')).toContainText('หมวยกำลังเขียนบทเรียน');

    await expect(page).toHaveURL(/\/lessons\/my-[\w-]+$/);
    await expect(page.getByRole('heading', { level: 1, name: 'รู้จักเศษส่วน' })).toBeVisible();
    await expect(page.locator('.katex').first()).toBeVisible();
    const prompt = (await claudeCalls(page)).at(-1)!.input as string;
    expect(prompt).toContain('วิชาคณิตศาสตร์ เรื่อง "เศษส่วน" สำหรับนักเรียนชั้น ป.4');
    expect(prompt).toContain('ใช้ประโยคสั้น คำง่าย');

    await page.getByRole('button', { name: 'เข้าใจแล้ว ไปต่อ' }).click();
    await expect(page.getByText('1 จาก 2 ส่วน')).toBeVisible();

    await page.goto('/#/');
    await expect(page.getByRole('heading', { name: 'เรียนต่อจากครั้งก่อน' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'รู้จักเศษส่วน' })).toBeVisible();

    await page.goto('/#/lessons');
    await page.getByRole('link', { name: /รู้จักเศษส่วน/ }).click();
    await page.getByRole('button', { name: 'ลบบทเรียนนี้' }).click();
    await expect(page).toHaveURL(/\/lessons$/);
    await expect(page.getByRole('heading', { name: 'ยังไม่มีบทเรียนของชั้น ป.4' })).toBeVisible();
  });

  test('the tutor teaches at their level, in their subjects', async ({ page }) => {
    await page.goto('/#/tutor');
    await page.getByRole('button', { name: 'วิชา: ทุกวิชา' }).click();
    await expect(page.getByRole('menuitemradio', { name: /ฟิสิกส์/ })).toHaveCount(0);
    await page.getByRole('menuitemradio', { name: /วิทยาศาสตร์/ }).click();

    await page.getByRole('textbox', { name: 'ข้อความถึงหมวย' }).fill('ทำไมกลางวันกับกลางคืนถึงไม่เท่ากัน');
    await page.getByRole('button', { name: 'ส่ง', exact: true }).click();
    await waitForReply(page);
    const instructions = ((await claudeCalls(page)).at(-1)!.input as { content: string }[])[0].content;
    expect(instructions).toContain(`กำลังคุยกับ ${NICKNAME} นักเรียนชั้น ป.4 (ประถมศึกษา)`);
    expect(instructions).toContain('ใช้ประโยคสั้น คำง่าย');
    expect(instructions).toContain('วิชา: วิทยาศาสตร์');
  });
});

test('a lower-secondary student practises four-choice tests on their own grade, without TCAS', async ({ page }) => {
  await onboard(page, { grade: 'ม.2', focusSubjects: ['science'] });
  await fakeClaude(page);
  await page.goto('/#/exams');
  await expect(page.getByText('แบบทดสอบตามหลักสูตรชั้น ม.2')).toBeVisible();
  await expect(page.getByRole('region', { name: 'วันสำคัญถัดไป' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^เริ่มทำ A-Level/ })).toHaveCount(0);

  await page.getByRole('button', { name: 'เริ่มทำ แบบทดสอบวิทยาศาสตร์' }).click();
  await expect(page).toHaveURL(/\/exams\/[\w-]+$/);
  await expect(page.getByRole('timer', { name: 'เวลาที่เหลือ' })).toHaveText(/^(20:00|19:5\d)$/);
  await expect(page.getByRole('group', { name: 'ข้อ 1', exact: true }).getByRole('radio')).toHaveCount(4);
  const prompt = (await claudeCalls(page)).at(-1)!.input as string;
  expect(prompt).toContain('แบบทดสอบปรนัยวิชาวิทยาศาสตร์ สำหรับนักเรียนชั้น ม.2');
  expect(prompt).toContain('แต่ละข้อมี 4 ตัวเลือก');
});

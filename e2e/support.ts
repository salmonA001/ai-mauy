import { expect, type Page } from '@playwright/test';

/** Starts the session as a student who has already finished onboarding. */
export async function onboard(page: Page) {
  await page.addInitScript(() => {
    if (localStorage.getItem('muay.preferences') !== null) return;
    localStorage.setItem('muay.preferences', JSON.stringify({ onboarded: true, weeklyGoalHours: 6, focusSubjects: ['math', 'physics'] }));
  });
}

/** Streaming replies are simulated with realistic pacing, so they need more than the default timeout. */
export const REPLY_TIMEOUT = 20_000;

export async function waitForReply(page: Page) {
  await expect(page.getByRole('button', { name: 'ตอบใหม่อีกแบบ' })).toBeVisible({ timeout: REPLY_TIMEOUT });
}

export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
}

import { expect, type Page, test } from '@playwright/test';

async function join(page: Page) {
  await page.goto('/');
  await page.getByLabel('邀請碼').fill('nz27kiwi');
  await page.getByRole('button', { name: '下一步' }).click();
  await page.getByLabel('你的名字').fill('Paul');
  await page.getByRole('button', { name: '加入旅程' }).click();
  await expect(page.getByRole('link', { name: /今天/ })).toHaveAttribute('aria-current', 'page');
}

test('join and see today', async ({ page }) => {
  await join(page);
});

test('itinerary day switch', async ({ page }) => {
  await join(page);
  await page.getByRole('navigation').getByRole('link', { name: /^行程$/ }).click();
  await page.getByRole('tab', { name: /D5/ }).click();
  await expect(page.getByText(/Te Anau/).first()).toBeVisible();
});

test('works offline after first load', async ({ page, context }) => {
  await join(page);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker?.controller), { timeout: 15_000 }).toBe(true);
  await page.goto('/#/itinerary/d5');
  await expect(page.getByText(/Te Anau/).first()).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText('離線中，資料會在連線後同步')).toBeVisible();
  await expect(page.getByText(/Te Anau/).first()).toBeVisible();
});

test('a wrong code is rejected by the server and a retry with the right one works', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('邀請碼').fill('NZ27-WRONGX');
  await page.getByRole('button', { name: '下一步' }).click();
  await page.getByLabel('你的名字').fill('Mason');
  await page.getByRole('button', { name: '加入旅程' }).click();
  await expect(page.getByText('邀請碼不正確')).toBeVisible();
  await page.getByLabel('邀請碼').fill('NZ27-KIWI');
  await page.getByRole('button', { name: '下一步' }).click();
  await expect(page.getByLabel('你的名字')).toHaveValue('Mason');
  await page.getByRole('button', { name: '加入旅程' }).click();
  await expect(page.getByRole('link', { name: /今天/ })).toHaveAttribute('aria-current', 'page');
});

test('the trip switcher lists this trip and offers to join another', async ({ page }) => {
  await join(page);
  await page.getByRole('button', { name: /切換旅程/ }).click();
  await expect(page.getByRole('button', { name: /輸入邀請碼加入新旅程/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('record an expense in TWD and see it in the list', async ({ page }) => {
  await join(page);
  await page.getByRole('link', { name: '分帳' }).click();
  await page.getByRole('button', { name: /記一筆/ }).click();
  await page.getByLabel('金額').fill('3000');
  await page.getByRole('button', { name: 'TWD' }).click();
  await page.getByRole('button', { name: /住宿/ }).click();
  await page.getByRole('button', { name: '記下來' }).click();
  await expect(page.getByRole('button', { name: /住宿.*NT\$3,000/ })).toBeVisible();
});

test('practice diary: take the pen, add a part, read it back', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-09T12:00:00+13:00'));
  await join(page);
  await page.getByRole('link', { name: '我們' }).click();
  await page.getByRole('link', { name: /試寫日記/ }).click();
  await page.getByRole('button', { name: '拿筆接下一句' }).click();
  await page.getByLabel('你的這一段').fill('出發前先來試寫一段看看會怎樣。');
  await page.getByRole('button', { name: '接上去' }).click();
  await expect(page.getByText('今天已經接了 1 段')).toBeVisible();
  await page.getByRole('button', { name: '讀整篇' }).click();
  await expect(page.getByRole('article')).toContainText('出發前先來試寫一段看看會怎樣。');
});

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
  await page.getByRole('navigation').getByRole('link', { name: /每日行程/ }).click();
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

test('the trip switcher shows the trip, and leaving lets you rejoin under another name', async ({ page }) => {
  await join(page);
  await page.getByRole('button', { name: /切換旅程/ }).click();
  await expect(page.getByRole('button', { name: /輸入邀請碼加入新旅程/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.goto('/#/info');
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: /離開這趟旅程/ }).click();
  await page.getByLabel('邀請碼').fill('NZ27-KIWI');
  await page.getByRole('button', { name: '下一步' }).click();
  await page.getByLabel('你的名字').fill('Charlie');
  await page.getByRole('button', { name: '加入旅程' }).click();
  await expect(page.getByRole('link', { name: /今天/ })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('navigation').getByRole('link', { name: /資訊/ }).click();
  await expect(page.getByText('Charlie', { exact: true })).toBeVisible();
});

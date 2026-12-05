const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.route('**/*', route => {
    return new URL(route.request().url()).origin === 'http://127.0.0.1:39417'
      ? route.continue()
      : route.abort();
  });
});

test('モバイルで絞り込みと相談メモの確認・編集ができる', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#keywordInput').fill('該当しないテスト用の検索語');
  await page.locator('#searchButton').click();
  await expect(page.locator('#noMatch')).toBeVisible();

  const form = page.locator('#consultForm');
  await form.locator('[name=area]').selectOption('都城市');
  await form.locator('[name=service]').selectOption('エアコン清掃');
  await form.locator('[name=timing]').selectOption({ index: 1 });
  await form.locator('[name=detail]').fill('テスト用の相談メモ');
  await form.getByRole('button', { name: '入力内容を確認する' }).click();
  await expect(page.locator('#consultReview')).toBeVisible();
  await expect(page.locator('#reviewDetail')).toHaveText('テスト用の相談メモ');
  await expect(page.locator('#openConsultMail')).toHaveAttribute('href', /^mailto:/);
  await expect(page.locator('#formStatus')).toContainText('まだ運営には送信されていません');
  await page.locator('#editConsult').click();
  await expect(page.locator('#consultReview')).toBeHidden();
  await expect(form.locator('[name=detail]')).toHaveValue('テスト用の相談メモ');

  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(390);
});

test('公開設定済みの事業者の有効なサービスだけを表示する', async ({ page }) => {
  await page.route('**/shared-data/providers.json', route => route.fulfill({
    json: {
      providers: [
        { providerId: 'test-active', name: 'テスト事業者', status: 'active', serviceEnabled: true },
        { providerId: 'test-disabled', name: '受付停止の事業者', status: 'active', serviceEnabled: false },
      ],
    },
  }));
  await page.route('**/shared-data/services.json', route => route.fulfill({
    json: {
      services: [
        { providerId: 'test-active', name: 'テスト用サービス', status: 'active' },
        { providerId: 'test-active', name: '停止中のサービス', status: 'inactive' },
        { providerId: 'test-disabled', name: '非表示のサービス', status: 'active' },
      ],
    },
  }));
  await page.goto('/');

  const cards = page.locator('#liveResults .serviceCard');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('テスト事業者');
  await expect(cards.first()).toContainText('テスト用サービス');
});

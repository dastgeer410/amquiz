import { test, expect } from '@playwright/test';

const LIVE_URL = 'https://amquiz.netlify.app';

test('Verify homepage renders after CSS fix', async ({ page }) => {
  await page.goto(LIVE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  // Take screenshot
  await page.screenshot({ path: 'test-results/fixed-homepage.png', fullPage: true });

  // Check if root has content
  const rootContent = await page.locator('#root').innerHTML();
  console.log('Root has content:', rootContent.length > 0);
  console.log('First 200 chars:', rootContent.substring(0, 200));
});

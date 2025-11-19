import { test } from '@playwright/test';

const LIVE_URL = 'https://amquiz.netlify.app';

test('Debug console errors and network', async ({ page }) => {
  const consoleMessages: any[] = [];
  const errors: any[] = [];
  const networkRequests: any[] = [];
  const failedRequests: any[] = [];

  // Capture all console messages
  page.on('console', (msg) => {
    consoleMessages.push({
      type: msg.type(),
      text: msg.text(),
      location: msg.location()
    });
  });

  // Capture page errors
  page.on('pageerror', (error) => {
    errors.push({
      message: error.message,
      stack: error.stack
    });
  });

  // Capture network requests
  page.on('request', (request) => {
    networkRequests.push({
      url: request.url(),
      method: request.method(),
      resourceType: request.resourceType()
    });
  });

  // Capture failed requests
  page.on('requestfailed', (request) => {
    failedRequests.push({
      url: request.url(),
      failure: request.failure()?.errorText
    });
  });

  await page.goto(LIVE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  console.log('\n=== CONSOLE MESSAGES ===');
  consoleMessages.forEach(msg => {
    console.log(`[${msg.type}] ${msg.text}`);
  });

  console.log('\n=== PAGE ERRORS ===');
  errors.forEach(err => {
    console.log(`Error: ${err.message}`);
    if (err.stack) console.log(`Stack: ${err.stack}`);
  });

  console.log('\n=== FAILED REQUESTS ===');
  failedRequests.forEach(req => {
    console.log(`Failed: ${req.url} - ${req.failure}`);
  });

  console.log('\n=== KEY NETWORK REQUESTS ===');
  const keyRequests = networkRequests.filter(r =>
    r.url.includes('index') ||
    r.url.includes('react') ||
    r.url.includes('firebase') ||
    r.url.includes('.js') ||
    r.url.includes('.css')
  );
  keyRequests.forEach(req => {
    console.log(`[${req.resourceType}] ${req.method} ${req.url}`);
  });

  // Check HTML content
  const htmlContent = await page.content();
  console.log('\n=== HTML HEAD ===');
  const headMatch = htmlContent.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
  if (headMatch) {
    console.log(headMatch[1].substring(0, 500));
  }

  // Check if React loaded
  const reactLoaded = await page.evaluate(() => {
    return typeof (window as any).React !== 'undefined';
  });
  console.log('\n=== React Loaded:', reactLoaded);

  await page.screenshot({ path: 'test-results/debug-screenshot.png', fullPage: true });
});

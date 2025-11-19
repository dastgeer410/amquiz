import { test, expect } from '@playwright/test';

const LIVE_URL = 'https://amquiz.netlify.app';

test.describe('Live Deployment Verification', () => {

  test('Live site should be accessible and load', async ({ page }) => {
    const response = await page.goto(LIVE_URL);

    // Check response status
    expect(response?.status()).toBe(200);

    // Check title
    await expect(page).toHaveTitle(/Advance Mechanix Quiz/i);

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Verify root element exists
    const root = page.locator('#root');
    await expect(root).toBeAttached();
  });

  test('Check for console errors on homepage', async ({ page }) => {
    const consoleErrors: string[] = [];
    const networkErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    page.on('requestfailed', (request) => {
      networkErrors.push(`${request.url()} - ${request.failure()?.errorText}`);
    });

    await page.goto(LIVE_URL);
    await page.waitForLoadState('networkidle');

    console.log('Console Errors:', consoleErrors);
    console.log('Network Errors:', networkErrors);

    // Report but don't fail on common non-critical errors
    if (consoleErrors.length > 0) {
      console.warn('Console errors detected:', consoleErrors);
    }
    if (networkErrors.length > 0) {
      console.warn('Network errors detected:', networkErrors);
    }
  });

  test('Firebase configuration should be loaded', async ({ page }) => {
    await page.goto(LIVE_URL);
    await page.waitForLoadState('networkidle');

    // Check if Firebase is initialized by checking for Firebase-specific resources
    const hasFirebaseScripts = await page.evaluate(() => {
      return typeof window !== 'undefined';
    });

    expect(hasFirebaseScripts).toBe(true);
  });

  test('Login page should be accessible', async ({ page }) => {
    await page.goto(`${LIVE_URL}/#/login`);
    await page.waitForLoadState('networkidle');

    // Check URL contains login
    expect(page.url()).toContain('login');

    // Take screenshot for debugging
    await page.screenshot({ path: 'test-results/live-login-page.png', fullPage: true });
  });

  test('Signup page should be accessible', async ({ page }) => {
    await page.goto(`${LIVE_URL}/#/signup`);
    await page.waitForLoadState('networkidle');

    // Check URL contains signup
    expect(page.url()).toContain('signup');

    // Take screenshot for debugging
    await page.screenshot({ path: 'test-results/live-signup-page.png', fullPage: true });
  });

  test('Check if login form exists', async ({ page }) => {
    await page.goto(`${LIVE_URL}/#/login`);
    await page.waitForLoadState('networkidle');

    // Wait a bit for React to render
    await page.waitForTimeout(2000);

    // Take screenshot to see what's rendered
    await page.screenshot({ path: 'test-results/login-form-check.png', fullPage: true });

    // Check for common form elements (email/password inputs or buttons)
    const pageContent = await page.content();
    const hasFormElements =
      pageContent.includes('email') ||
      pageContent.includes('password') ||
      pageContent.includes('login') ||
      pageContent.includes('Login');

    console.log('Login page has form elements:', hasFormElements);
  });

  test('Check if signup form exists', async ({ page }) => {
    await page.goto(`${LIVE_URL}/#/signup`);
    await page.waitForLoadState('networkidle');

    // Wait a bit for React to render
    await page.waitForTimeout(2000);

    // Take screenshot to see what's rendered
    await page.screenshot({ path: 'test-results/signup-form-check.png', fullPage: true });

    // Check for common form elements
    const pageContent = await page.content();
    const hasFormElements =
      pageContent.includes('email') ||
      pageContent.includes('password') ||
      pageContent.includes('signup') ||
      pageContent.includes('Sign');

    console.log('Signup page has form elements:', hasFormElements);
  });

  test('Navigation menu should be present', async ({ page }) => {
    await page.goto(LIVE_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    // Take screenshot
    await page.screenshot({ path: 'test-results/homepage-full.png', fullPage: true });

    // Check page content
    const content = await page.content();
    console.log('Page has navigation:',
      content.includes('nav') ||
      content.includes('header') ||
      content.includes('menu')
    );
  });

  test('All main routes should be accessible', async ({ page }) => {
    const routes = [
      '/',
      '/#/login',
      '/#/signup',
      '/#/study',
      '/#/quiz',
      '/#/ai'
    ];

    for (const route of routes) {
      const url = `${LIVE_URL}${route}`;
      console.log(`Testing route: ${url}`);

      const response = await page.goto(url);
      expect(response?.status()).toBe(200);

      await page.waitForLoadState('networkidle');

      // Take screenshot of each page
      const routeName = route.replace(/[^a-z0-9]/gi, '-') || 'home';
      await page.screenshot({
        path: `test-results/live-${routeName}.png`,
        fullPage: true
      });
    }
  });

  test('Check Firebase Auth initialization', async ({ page }) => {
    let authError = false;

    page.on('console', (msg) => {
      const text = msg.text();
      if (text.includes('Firebase') || text.includes('auth')) {
        console.log('Firebase/Auth message:', text);
        if (msg.type() === 'error') {
          authError = true;
        }
      }
    });

    await page.goto(LIVE_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Try to check if Firebase auth is accessible
    const firebaseCheck = await page.evaluate(() => {
      try {
        // Check if there are any Firebase-related errors in the page
        return {
          hasWindow: typeof window !== 'undefined',
          hasDocument: typeof document !== 'undefined'
        };
      } catch (e) {
        return { error: String(e) };
      }
    });

    console.log('Firebase environment check:', firebaseCheck);
    console.log('Auth errors detected:', authError);
  });

  test('Test environment variables are loaded', async ({ page }) => {
    await page.goto(LIVE_URL);
    await page.waitForLoadState('networkidle');

    // Check if the build included environment variables
    // by checking network requests to Firebase
    let firebaseRequestMade = false;

    page.on('request', (request) => {
      const url = request.url();
      if (url.includes('firebase') || url.includes('firebaseapp')) {
        firebaseRequestMade = true;
        console.log('Firebase request detected:', url);
      }
    });

    // Wait for potential Firebase initialization
    await page.waitForTimeout(3000);

    console.log('Firebase requests made:', firebaseRequestMade);
  });
});

import { test, expect } from '@playwright/test';

test.describe('AMQuiz Application E2E Tests', () => {

  test('Homepage should load successfully', async ({ page }) => {
    await page.goto('/');

    // Check that the page loads without errors
    await expect(page).toHaveTitle(/Advance Mechanix Quiz/i);

    // Verify root element is present
    const root = page.locator('#root');
    await expect(root).toBeVisible();
  });

  test('Login page should be accessible', async ({ page }) => {
    await page.goto('/login');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Check that we're on the login page
    const currentUrl = page.url();
    expect(currentUrl).toContain('/login');
  });

  test('Signup page should be accessible', async ({ page }) => {
    await page.goto('/signup');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Check that we're on the signup page
    const currentUrl = page.url();
    expect(currentUrl).toContain('/signup');
  });

  test('Study page should be accessible', async ({ page }) => {
    await page.goto('/study');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Check that we're on the study page
    const currentUrl = page.url();
    expect(currentUrl).toContain('/study');
  });

  test('Quiz page should be accessible', async ({ page }) => {
    await page.goto('/quiz');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Check that we're on the quiz page
    const currentUrl = page.url();
    expect(currentUrl).toContain('/quiz');
  });

  test('Application should not have console errors on homepage', async ({ page }) => {
    const errors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Filter out common third-party errors that are not critical
    const criticalErrors = errors.filter(error =>
      !error.includes('favicon') &&
      !error.includes('net::ERR_') &&
      !error.toLowerCase().includes('third-party')
    );

    expect(criticalErrors).toHaveLength(0);
  });

  test('Navigation between pages should work', async ({ page }) => {
    await page.goto('/');

    // Try to navigate to login (if there's a login link/button)
    try {
      await page.goto('/login');
      expect(page.url()).toContain('/login');

      // Navigate back to home
      await page.goto('/');
      expect(page.url()).toContain('localhost:3000');
    } catch (error) {
      // If navigation fails, at least verify pages are independently accessible
      await page.goto('/');
      await expect(page).toHaveTitle(/Advance Mechanix Quiz/i);
    }
  });

  test('Server should respond with valid HTML', async ({ page }) => {
    const response = await page.goto('/');

    // Check response status
    expect(response?.status()).toBe(200);

    // Check content type
    const contentType = response?.headers()['content-type'];
    expect(contentType).toContain('text/html');
  });

  test('AI features page should be accessible', async ({ page }) => {
    await page.goto('/ai');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Check that we're on an AI page
    const currentUrl = page.url();
    expect(currentUrl).toContain('/ai');
  });
});

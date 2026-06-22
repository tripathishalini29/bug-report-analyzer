import { test, expect } from '@playwright/test';

test.describe('Bug Report Quality Analyzer', () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to our local server
    await page.goto('/');
  });

  test('should render the application header and initial state', async ({ page }) => {
    // Check main title
    const header = page.locator('h1');
    await expect(header).toHaveText('Bug Report Quality Analyzer');

    // Check settings button presence
    const settingsBtn = page.getByRole('button', { name: /settings/i });
    await expect(settingsBtn).toBeVisible();

    // Check placeholder empty state is visible
    const placeholder = page.getByText('Ready for Bug Analysis');
    await expect(placeholder).toBeVisible();
  });

  test('should open and close the settings modal', async ({ page }) => {
    // Click Settings
    const settingsBtn = page.getByRole('button', { name: /settings/i });
    await settingsBtn.click();

    // Verify modal is open
    const modalHeader = page.getByRole('heading', { name: /configuration settings/i });
    await expect(modalHeader).toBeVisible();

    // Close the modal
    const closeBtn = page.getByLabel(/close modal/i);
    await closeBtn.click();

    // Verify modal is closed
    await expect(modalHeader).not.toBeVisible();
  });

  test('should load preset sample reports', async ({ page }) => {
    // Locate the sample button for "App crash"
    const sampleBtn = page.locator('.sample-btn').first();
    await expect(sampleBtn).toBeVisible();
    await sampleBtn.click();

    // Verify the textarea contains the sample text
    const textarea = page.locator('textarea#bug-content');
    await expect(textarea).toHaveValue(/it crash when i login/i);
  });

  test('should perform quality analysis using local heuristics engine', async ({ page }) => {
    // Select the "Checkout button not working" sample
    const sampleBtn = page.locator('.sample-btn').nth(1); // Second item (Weak checkout)
    await sampleBtn.click();

    // Locate and click the analyze button
    const analyzeBtn = page.getByRole('button', { name: /run quality analysis/i });
    await analyzeBtn.click();

    // Verify that the score meter is displayed
    const scoreMeterLabel = page.getByText(/defect lifecycle quality score/i);
    await expect(scoreMeterLabel).toBeVisible({ timeout: 5000 });

    // Verify overall score is visible
    const scoreCircle = page.locator('svg circle').nth(1);
    await expect(scoreCircle).toBeVisible();

    // Verify Quality Dimensions accordion list is present
    const accordionHeader = page.getByText(/title clarity/i);
    await expect(accordionHeader).toBeVisible();

    // Verify Refactored Output is present
    const refactoredTab = page.getByRole('button', { name: /ai refactored/i });
    await expect(refactoredTab).toBeVisible();
  });

  test('should support tab switching in refactored panel', async ({ page }) => {
    // Load a sample and analyze it to show results
    const sampleBtn = page.locator('.sample-btn').first();
    await sampleBtn.click();
    
    const analyzeBtn = page.getByRole('button', { name: /run quality analysis/i });
    await analyzeBtn.click();

    // Switch to Raw Markdown view
    const rawTab = page.getByRole('button', { name: /raw markdown/i });
    await expect(rawTab).toBeVisible();
    await rawTab.click();

    // Verify a read-only textarea with markdown content is shown
    const markdownTextArea = page.locator('textarea:not(#bug-content)');
    await expect(markdownTextArea).toBeVisible();
    await expect(markdownTextArea).toHaveAttribute('readonly', '');

    // Switch to Side-by-Side compare view
    const compareTab = page.getByRole('button', { name: /side-by-side diff/i });
    await compareTab.click();

    // Verify both original and refactored headers are shown
    const originalHeader = page.getByText(/original raw report/i);
    const refactoredHeader = page.getByText(/polished ai defect/i);
    await expect(originalHeader).toBeVisible();
    await expect(refactoredHeader).toBeVisible();
  });
});

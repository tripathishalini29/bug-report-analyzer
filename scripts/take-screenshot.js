import { chromium } from '@playwright/test';
import fs from 'fs';
import path from 'path';

async function capture() {
  console.log('Launching browser to capture dashboard screenshot...');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  // Set viewport to a nice laptop resolution
  await page.setViewportSize({ width: 1280, height: 800 });
  
  try {
    console.log('Navigating to http://localhost:5173...');
    await page.goto('http://localhost:5173');
    
    // Wait for the app to render
    await page.waitForSelector('.sample-btn');
    
    console.log('Selecting "Excellent" sample report...');
    // Click the 5th sample (index 4)
    const samples = page.locator('.sample-btn');
    await samples.nth(4).click();
    
    console.log('Clicking "Run Quality Analysis" button...');
    const analyzeBtn = page.getByRole('button', { name: /run quality analysis/i });
    await analyzeBtn.click();
    
    // Wait for the results grid to fade in
    console.log('Waiting for analysis results...');
    await page.waitForSelector('.results-grid');
    
    // Wait for the circular gauge score animation to complete (takes ~800ms)
    await page.waitForTimeout(1500);
    
    // Expand the "Title Clarity" accordion to show rich feedback
    console.log('Expanding Title Clarity accordion...');
    const accordionHeader = page.getByRole('button', { name: /title clarity/i });
    await accordionHeader.click();
    await page.waitForTimeout(300);

    // Create screenshots directory
    const screenshotDir = path.join(process.cwd(), 'screenshots');
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir);
    }
    
    const screenshotPath = path.join(screenshotDir, 'dashboard_preview.png');
    console.log(`Saving screenshot to ${screenshotPath}...`);
    await page.screenshot({ path: screenshotPath });
    console.log('Screenshot captured successfully!');
  } catch (error) {
    console.error('Failed to capture screenshot:', error);
  } finally {
    await browser.close();
  }
}

capture();

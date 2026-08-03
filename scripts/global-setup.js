import { chromium } from '@playwright/test';
// import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import LoginPage from '../pages/LoginPage.js';

// dotenv.config();

export default async function globalSetup() {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  const loginPage = new LoginPage(page);
  await page.goto(process.env.ADMIN_PANEL_URL);
  await loginPage.login(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
  // Wait for a reliable post-login element (Admin Management link) to appear
  const adminLink = page.getByRole('link', { name: /admin management/i });
  await adminLink.waitFor({ state: 'visible', timeout: 60000 });

  const authDir = path.resolve(process.cwd(), 'auth');
  if (!fs.existsSync(authDir)) fs.mkdirSync(authDir);
  const storage = path.join(authDir, 'adminStorage.json');
  await context.storageState({ path: storage });

  await browser.close();
}

import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage();
await page.setViewportSize({ width: 1280, height: 900 });
await page.goto('http://localhost:5175/sujin-portfolio/', { waitUntil: 'networkidle' });
const out = 'C:/Users/kls06/AppData/Local/Temp/claude/c--Users-kls06-Desktop-sujin-portfolio/72142398-80f7-4e37-b0f4-194abb89d074/scratchpad';

// Hero
await page.screenshot({ path: `${out}/new_hero.png` });

// About
await page.evaluate(() => document.querySelector('#about')?.scrollIntoView());
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/new_about.png` });

// Gallery
await page.evaluate(() => document.querySelector('#projects')?.scrollIntoView());
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/new_gallery.png` });

// MyRole
await page.evaluate(() => document.querySelector('#role')?.scrollIntoView());
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/new_role.png` });

await browser.close();

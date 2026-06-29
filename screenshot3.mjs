import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage();
await page.setViewportSize({ width: 1280, height: 900 });
await page.goto('http://localhost:5175/sujin-portfolio/', { waitUntil: 'networkidle' });
const out = 'C:/Users/kls06/AppData/Local/Temp/claude/c--Users-kls06-Desktop-sujin-portfolio/72142398-80f7-4e37-b0f4-194abb89d074/scratchpad';

await page.evaluate(() => document.querySelector('#role')?.scrollIntoView());
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/v_role.png` });

await page.evaluate(() => document.querySelector('#trouble')?.scrollIntoView());
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/v_trouble.png` });

await page.evaluate(() => document.querySelector('#about')?.scrollIntoView());
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/v_about.png` });

await browser.close();

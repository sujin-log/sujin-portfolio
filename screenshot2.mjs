import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage();
await page.setViewportSize({ width: 1280, height: 900 });
await page.goto('http://localhost:5175/sujin-portfolio/', { waitUntil: 'networkidle' });

const out = 'C:/Users/kls06/AppData/Local/Temp/claude/c--Users-kls06-Desktop-sujin-portfolio/72142398-80f7-4e37-b0f4-194abb89d074/scratchpad';

await page.screenshot({ path: `${out}/v_hero.png` });

await page.evaluate(() => document.querySelector('#projects')?.scrollIntoView());
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}/v_gallery.png` });

await page.evaluate(() => document.querySelector('#petcare')?.scrollIntoView());
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}/v_petcare.png` });

await page.evaluate(() => window.scrollBy(0, 700));
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}/v_petcare_code.png` });

await page.evaluate(() => document.querySelector('#petinsurance')?.scrollIntoView());
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}/v_petinsurance.png` });

await browser.close();
console.log('done');

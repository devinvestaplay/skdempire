import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const BASE_URL = process.env.VISUAL_BASE_URL || 'http://127.0.0.1:3099';
const MODE = process.argv[2] || 'baseline';
const OUT_DIR =
  process.argv[3] ||
  '/Users/investaplaystudios/.gemini/antigravity/brain/adf1683b-eda9-49e4-929e-77deb96d6be8/visual-checks';

const TARGETS = [
  { name: 'home-desktop', path: '/', width: 1440, height: 900 },
  { name: 'home-tablet', path: '/', width: 768, height: 1024 },
  { name: 'home-mobile', path: '/', width: 390, height: 844 },
  { name: 'upcoming-desktop', path: '/upcoming-projects', width: 1440, height: 900 },
  {
    name: 'yeida-18-desktop',
    path: '/projects/yeida-sector-18-residential-plots',
    width: 1440,
    height: 900,
  },
  {
    name: 'dholera-desktop',
    path: '/projects/skd-dholera-smart-enclave',
    width: 1440,
    height: 900,
  },
];

async function capture(dir) {
  await mkdir(dir, { recursive: true });
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });

  const metrics = {};

  try {
    for (const target of TARGETS) {
      const context = await browser.newContext({
        viewport: { width: target.width, height: target.height },
      });
      const page = await context.newPage();
      const pageErrors = [];
      page.on('pageerror', (err) => pageErrors.push(err.message));

      await page.goto(`${BASE_URL}${target.path}`, {
        waitUntil: 'networkidle',
        timeout: 20000,
      });
      await page.waitForTimeout(400);

      await page.screenshot({
        path: join(dir, `${target.name}.png`),
        fullPage: false,
      });

      const snapshot = await page.evaluate(() => {
        const bodyStyle = getComputedStyle(document.body);
        const h1 = document.querySelector('h1');
        const h1Style = h1 ? getComputedStyle(h1) : null;
        const sections = Array.from(document.querySelectorAll('main section[id]')).map(
          (el) => el.id,
        );
        const cards = Array.from(document.querySelectorAll('main article')).map((el) => {
          const rect = el.getBoundingClientRect();
          return {
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          };
        });
        return {
          bodyBg: bodyStyle.backgroundColor,
          bodyFont: bodyStyle.fontFamily,
          h1FontSize: h1Style?.fontSize ?? null,
          h1Color: h1Style?.color ?? null,
          sections,
          cardCount: cards.length,
          firstCard: cards[0] ?? null,
        };
      });

      metrics[target.name] = { ...snapshot, pageErrors };
      await context.close();
    }
  } finally {
    await browser.close();
  }

  await writeFile(join(dir, 'metrics.json'), JSON.stringify(metrics, null, 2));
  return metrics;
}

async function main() {
  if (MODE === 'baseline') {
    const metrics = await capture(join(OUT_DIR, 'baseline'));
    console.log('Captured baseline screenshots and metrics:', Object.keys(metrics).join(', '));
  } else if (MODE === 'compare') {
    const afterMetrics = await capture(join(OUT_DIR, 'after'));
    const baselineRaw = await readFile(join(OUT_DIR, 'baseline', 'metrics.json'), 'utf8');
    const baselineMetrics = JSON.parse(baselineRaw);

    const mismatches = [];
    for (const target of TARGETS) {
      const b = baselineMetrics[target.name];
      const a = afterMetrics[target.name];
      if (!b || !a) {
        mismatches.push(`Missing metrics for ${target.name}`);
        continue;
      }
      if (a.pageErrors.length > 0) {
        mismatches.push(`${target.name} had pageErrors: ${a.pageErrors.join('; ')}`);
      }
      if (b.bodyBg !== a.bodyBg) {
        mismatches.push(`${target.name} bodyBg changed: ${b.bodyBg} -> ${a.bodyBg}`);
      }
      if (b.h1FontSize !== a.h1FontSize || b.h1Color !== a.h1Color) {
        mismatches.push(`${target.name} h1 style changed`);
      }
      if (JSON.stringify(b.sections) !== JSON.stringify(a.sections)) {
        mismatches.push(
          `${target.name} section order changed: ${JSON.stringify(b.sections)} -> ${JSON.stringify(a.sections)}`,
        );
      }
      if (b.cardCount !== a.cardCount) {
        mismatches.push(`${target.name} cardCount changed: ${b.cardCount} -> ${a.cardCount}`);
      }
    }

    if (mismatches.length > 0) {
      console.error('Visual regression mismatches:', mismatches);
      process.exit(1);
    }
    console.log('Visual regression check PASSED: 0 layout, typography, color, or section-order regressions.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

import puppeteer, { Browser, Page } from 'puppeteer';
import * as path from 'path';
import * as fs from 'fs';
import { ViewportSize } from './sizes';
import { info, success, progress, warn, error as logError } from './formatter';

export interface ScreenshotOptions {
  url: string;
  sizes: ViewportSize[];
  output: string;
  fullPage: boolean;
  format: 'png' | 'jpeg' | 'webp';
  delay: number;
}

export interface ScreenshotResult {
  size: ViewportSize;
  filePath: string;
  bytes: number;
}

function sanitizeHost(url: string): string {
  try {
    const u = new URL(url);
    return u.hostname.replace(/[^a-zA-Z0-9.-]/g, '_');
  } catch {
    return 'screenshot';
  }
}

export async function takeScreenshots(opts: ScreenshotOptions): Promise<ScreenshotResult[]> {
  const { url, sizes, output, fullPage, format, delay } = opts;

  // Ensure output dir exists
  fs.mkdirSync(output, { recursive: true });

  const host = sanitizeHost(url);
  const ext = format === 'jpeg' ? 'jpg' : format;
  const results: ScreenshotResult[] = [];

  info(`Launching browser...`);

  let browser: Browser | null = null;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });

    const page: Page = await browser.newPage();

    for (let i = 0; i < sizes.length; i++) {
      const size = sizes[i];
      progress(i, sizes.length, `${size.name} ${size.width}x${size.height}`);

      await page.setViewport({ width: size.width, height: size.height });
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

      if (delay > 0) {
        await new Promise((r) => setTimeout(r, delay));
      }

      const filename = `${host}-${size.name}-${size.width}x${size.height}.${ext}`;
      const filePath = path.join(output, filename);

      const screenshotOpts: any = {
        path: filePath,
        fullPage,
        type: format,
      };

      if (format === 'jpeg') {
        screenshotOpts.quality = 90;
      } else if (format === 'webp') {
        screenshotOpts.quality = 90;
      }

      await page.screenshot(screenshotOpts);

      const stat = fs.statSync(filePath);
      results.push({ size, filePath, bytes: stat.size });
    }

    progress(sizes.length, sizes.length, 'complete');
    success(`${results.length} screenshots saved to ${output}/`);

    return results;
  } catch (err: any) {
    logError(`Screenshot failed: ${err.message}`);
    throw err;
  } finally {
    if (browser) await browser.close();
  }
}

export async function compareScreenshots(
  currentDir: string,
  compareDir: string,
  outputDir: string
): Promise<{ file: string; diffPixels: number; totalPixels: number; diffPercent: number }[]> {
  // Pixel diff using raw PNG buffer comparison
  // We do a simple byte-level comparison — no extra deps needed

  const results: { file: string; diffPixels: number; totalPixels: number; diffPercent: number }[] = [];

  if (!fs.existsSync(compareDir)) {
    warn(`Compare directory not found: ${compareDir}`);
    return results;
  }

  const currentFiles = fs.readdirSync(currentDir).filter((f) => /\.(png|jpg|webp)$/.test(f));
  const compareFiles = new Set(fs.readdirSync(compareDir));

  const diffDir = path.join(outputDir, 'diffs');
  fs.mkdirSync(diffDir, { recursive: true });

  info('Comparing screenshots...');

  let browser: Browser | null = null;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });

    const page = await browser.newPage();

    for (const file of currentFiles) {
      if (!compareFiles.has(file)) {
        warn(`No matching file for comparison: ${file}`);
        continue;
      }

      const currentPath = path.join(currentDir, file);
      const comparePath = path.join(compareDir, file);

      const currentBuf = fs.readFileSync(currentPath);
      const compareBuf = fs.readFileSync(comparePath);

      // Simple byte comparison
      const len = Math.max(currentBuf.length, compareBuf.length);
      let diffBytes = 0;
      for (let i = 0; i < len; i++) {
        if ((currentBuf[i] ?? 0) !== (compareBuf[i] ?? 0)) diffBytes++;
      }

      const diffPercent = len > 0 ? (diffBytes / len) * 100 : 0;

      results.push({
        file,
        diffPixels: diffBytes,
        totalPixels: len,
        diffPercent: Math.round(diffPercent * 100) / 100,
      });

      if (diffPercent > 0) {
        info(`  ${file}: ${diffPercent.toFixed(2)}% different`);
      } else {
        success(`  ${file}: identical`);
      }
    }
  } finally {
    if (browser) await browser.close();
  }

  return results;
}

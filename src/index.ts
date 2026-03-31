#!/usr/bin/env node

import * as path from 'path';
import { resolveSizes } from './sizes';
import { takeScreenshots, compareScreenshots } from './screenshotter';
import { generateReport } from './report';
import { banner, info, error, success, c } from './formatter';

interface CliArgs {
  url: string;
  sizes?: string;
  output: string;
  full: boolean;
  format: 'png' | 'jpeg' | 'webp';
  delay: number;
  compare?: string;
  help: boolean;
}

function printHelp() {
  banner();
  console.log(`${c.bold}USAGE${c.reset}`);
  console.log(`  responsive-check <url> [options]\n`);
  console.log(`${c.bold}OPTIONS${c.reset}`);
  console.log(`  --sizes <list>      Comma-separated sizes: mobile,tablet,laptop,desktop,4k`);
  console.log(`                      Or custom WxH: 1920x1080,375x812`);
  console.log(`  --output <dir>      Output directory (default: ./responsive-screenshots)`);
  console.log(`  --full              Full page screenshot (not just viewport)`);
  console.log(`  --format <fmt>      png | jpg | webp (default: png)`);
  console.log(`  --delay <ms>        Wait before screenshot, in ms (default: 0)`);
  console.log(`  --compare <dir>     Compare with previous screenshots (pixel diff)`);
  console.log(`  --help              Show this help\n`);
  console.log(`${c.bold}EXAMPLES${c.reset}`);
  console.log(`  responsive-check https://example.com`);
  console.log(`  responsive-check https://example.com --sizes mobile,tablet,desktop`);
  console.log(`  responsive-check https://example.com --full --format webp --delay 2000`);
  console.log(`  responsive-check https://example.com --compare ./before\n`);
}

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {
    url: '',
    output: './responsive-screenshots',
    full: false,
    format: 'png',
    delay: 0,
    help: false,
  };

  let i = 0;
  while (i < argv.length) {
    const arg = argv[i];

    if (arg === '--help' || arg === '-h') {
      args.help = true;
    } else if (arg === '--sizes') {
      args.sizes = argv[++i];
    } else if (arg === '--output' || arg === '-o') {
      args.output = argv[++i];
    } else if (arg === '--full') {
      args.full = true;
    } else if (arg === '--format') {
      const fmt = argv[++i];
      if (fmt === 'jpg' || fmt === 'jpeg') args.format = 'jpeg';
      else if (fmt === 'webp') args.format = 'webp';
      else if (fmt === 'png') args.format = 'png';
      else {
        error(`Unknown format: ${fmt}. Use png, jpg, or webp.`);
        process.exit(1);
      }
    } else if (arg === '--delay') {
      args.delay = parseInt(argv[++i], 10);
      if (isNaN(args.delay) || args.delay < 0) {
        error('Delay must be a positive number in milliseconds.');
        process.exit(1);
      }
    } else if (arg === '--compare') {
      args.compare = argv[++i];
    } else if (!arg.startsWith('-') && !args.url) {
      args.url = arg;
    }

    i++;
  }

  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help || !args.url) {
    printHelp();
    process.exit(args.help ? 0 : 1);
  }

  // Validate URL
  try {
    new URL(args.url);
  } catch {
    error(`Invalid URL: ${args.url}`);
    process.exit(1);
  }

  banner();

  const sizes = resolveSizes(args.sizes);
  const outputDir = path.resolve(args.output);

  info(`URL:    ${c.bold}${args.url}${c.reset}`);
  info(`Sizes:  ${sizes.map((s) => `${s.name} (${s.width}x${s.height})`).join(', ')}`);
  info(`Output: ${outputDir}`);
  info(`Format: ${args.format} | Full page: ${args.full} | Delay: ${args.delay}ms\n`);

  const results = await takeScreenshots({
    url: args.url,
    sizes,
    output: outputDir,
    fullPage: args.full,
    format: args.format,
    delay: args.delay,
  });

  let compareResults;
  if (args.compare) {
    const compareDir = path.resolve(args.compare);
    compareResults = await compareScreenshots(outputDir, compareDir, outputDir);
  }

  generateReport(args.url, results, outputDir, compareResults);

  console.log('');
  success(`All done! Open ${c.bold}${outputDir}/report.html${c.reset} to view the montage.`);
}

main().catch((err) => {
  error(err.message);
  process.exit(1);
});

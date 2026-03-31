// ANSI color helpers — zero deps

const ESC = '\x1b[';

export const c = {
  reset:   `${ESC}0m`,
  bold:    `${ESC}1m`,
  dim:     `${ESC}2m`,
  green:   `${ESC}32m`,
  yellow:  `${ESC}33m`,
  blue:    `${ESC}34m`,
  magenta: `${ESC}35m`,
  cyan:    `${ESC}36m`,
  red:     `${ESC}31m`,
  white:   `${ESC}37m`,
  gray:    `${ESC}90m`,
};

export function log(msg: string) {
  console.log(msg);
}

export function info(msg: string) {
  console.log(`${c.cyan}[info]${c.reset} ${msg}`);
}

export function success(msg: string) {
  console.log(`${c.green}[done]${c.reset} ${msg}`);
}

export function warn(msg: string) {
  console.log(`${c.yellow}[warn]${c.reset} ${msg}`);
}

export function error(msg: string) {
  console.error(`${c.red}[error]${c.reset} ${msg}`);
}

export function progress(current: number, total: number, label: string) {
  const pct = Math.round((current / total) * 100);
  const bar = '█'.repeat(Math.round(pct / 5)) + '░'.repeat(20 - Math.round(pct / 5));
  process.stdout.write(`\r${c.blue}[${bar}]${c.reset} ${pct}% ${c.dim}${label}${c.reset}`);
  if (current === total) process.stdout.write('\n');
}

export function banner() {
  log(`\n${c.bold}${c.cyan}  responsive-check${c.reset} ${c.dim}v1.0.0${c.reset}`);
  log(`${c.dim}  Screenshot your site at multiple viewport sizes${c.reset}\n`);
}

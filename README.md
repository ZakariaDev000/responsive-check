# responsive-check

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg) ![License](https://img.shields.io/badge/license-MIT-green.svg) ![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6.svg)

> Screenshot your website at multiple viewport sizes in one command

## Features

- CLI tool
- TypeScript support

## Tech Stack

**Runtime:**
- TypeScript v5.7.0

## Prerequisites

- Node.js >= 18.0.0
- npm or yarn

## Installation

```bash
cd responsive-check
npm install
```

Or install globally:

```bash
npm install -g responsive-check
```

## Usage

### CLI

```bash
responsive-check
```

### Available Scripts

| Script | Command |
|--------|---------|
| `npm run build` | `tsc` |
| `npm run start` | `node dist/index.js` |

## Project Structure

```
├── src
│   ├── formatter.ts
│   ├── index.ts
│   ├── report.ts
│   ├── screenshotter.ts
│   └── sizes.ts
├── package.json
├── README.md
└── tsconfig.json
```

## License

This project is licensed under the **MIT** license.

## Author

**Zakaria Kone**

# Text & Code Diff Checker

[![CI](https://github.com/tfevan/text-diff-checker/actions/workflows/ci.yml/badge.svg)](https://github.com/tfevan/text-diff-checker/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Compare text and code privately in your browser: **[text-diff.talhaf.com](https://text-diff.talhaf.com)**

![Split view in dark mode](docs/screenshot-dark.png)

## Features

- Split and unified views with line, word and character level highlighting
- Syntax highlighting with language auto-detection
- Ignore whitespace, case or blank lines
- Change navigation and collapsible unchanged blocks
- Export as a `git apply` compatible patch or a standalone HTML report
- Dark and light themes, keyboard shortcuts, drag and drop
- No server and no tracking: your text never leaves the browser

## Engineering highlights

- **Own diff engine:** Myers' algorithm in linear space, checked against a reference LCS on random input
- **Responsive under load:** comparison runs in a Web Worker and outdated runs are cancelled
- **Virtualised results:** only visible rows are rendered, including wrapped rows of varying height
- **Safe rendering:** highlighted code is parsed into data, never injected with `v-html`
- **Quality gates:** strict TypeScript, type-aware ESLint, Vitest, Playwright and CI before every deploy

## Architecture

```
src/
├── core/         Framework-free logic: diff, highlight, export, view
├── workers/      Runs the comparison off the main thread
├── composables/  State and browser APIs
└── components/   Presentation
```

## Getting started

Requires Node.js 22.22.1+ or 24+.

```bash
npm install
npm run dev
```

| Script             | Purpose                                    |
| ------------------ | ------------------------------------------ |
| `npm run check`    | Format, lint, type-check and test coverage |
| `npm run build`    | Production build                           |
| `npm run test:e2e` | End-to-end tests (run `build` first)       |

## Keyboard shortcuts

| Keys          | Action                 |
| ------------- | ---------------------- |
| `Alt` + `↓/↑` | Next / previous change |
| `Alt` + `S`   | Swap texts             |
| `Alt` + `V`   | Toggle view            |

## Limitations

Files up to 2 MB can be loaded. Because results are virtualised, the browser's page search only
finds rows that are currently on screen.

## License

[MIT](LICENSE) © Md Talha Faisal

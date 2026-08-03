# SMSPlus AdminPanel Automation

Comprehensive guide for the Playwright-based end-to-end test automation in this repository.

## Project overview

- Purpose: Automated E2E tests for the SMSPlus Admin Panel using Playwright.
- Test framework: `@playwright/test` with browser projects (chromium, firefox, webkit).
- Reporting: Playwright HTML reporter and Allure results via `allure-playwright`.

## Requirements

- Node.js (v16+ recommended)
- npm
- Optional: Allure CLI (for generating Allure HTML reports)
- On Windows: PowerShell or a Bash shell

## Quick start

1. Install dependencies

```
npm install
```

Install Playwright browsers (recommended):

```
npm run prepare
```

2. Add environment variables

- Copy or create a `.env` file at the repository root and add required variables (API URLs, credentials, etc.). The repo includes a `.env` placeholder.

3. Run tests

- Run all tests (default projects and settings):

```
npx playwright test
```

- Run a single test file:

```
npx playwright test tests/my.spec.ts
```

- Run tests for a specific browser project (e.g., chromium):

```
npx playwright test --project=chromium
```

- View the Playwright HTML report (after tests run):

```
npx playwright show-report
```

Note: The `tests/admin.spec.ts` interacts with the live admin data; run it intentionally when you're ready (it's not executed by default by automation helpers).

## Allure reporting

This project records Allure-compatible results into `allure-results/` (configured in `playwright.config.ts`). To generate an Allure report, install the Allure CLI (https://docs.qameta.io/allure/) and run:

```
allure generate allure-results -o allure-report --clean
allure open allure-report
```

Note: If you don't have the `allure` binary installed, you can use Docker or Homebrew (macOS) or the Windows installer.

## Playwright configuration highlights

See `playwright.config.ts` for details. Key configuration in this repository:

- `testDir`: `./tests`
- `fullyParallel`: `true` (tests may run in parallel across files)
- `reporter`: HTML and `allure-playwright` (output `allure-results`)
- `use.screenshot` / `video` / `trace`: retained on failure
- Browser projects: `chromium`, `firefox`, `webkit`

## Scripts

This repository includes npm scripts for common tasks. Run them using `npm run <script>`.

```json
{
  "scripts": {
    "test": "npx playwright test",
    "test:headed": "npx playwright test --headed",
    "test:report": "npx playwright show-report",
    "report:allure:generate": "allure generate allure-results -o allure-report --clean",
    "report:allure:open": "allure open allure-report"
  }
}
```

## Repository structure

- `package.json` - Node project manifest and dependencies
- `playwright.config.ts` - Playwright test configuration
- `.env` - Environment variables (not committed; create locally)
- `.env.example` - sample environment file with required variables
- `tests/` - Playwright test specs
- `helpers/` - Helper utilities and test helpers (custom functions)
- `pages/` - Page objects and selectors
- `allure-results/` - Raw Allure results (generated during test runs)
- `playwright-report/` - Playwright report artifacts (generated)
- `test-results/` - Additional test artifacts (videos, logs)
- `test-app.apk` - (optional) mobile app used by some tests

## Tips and best practices

- Keep tests idempotent and resilient to transient failures.
- Use page object pattern in `pages/` to centralize selectors and actions.
- Store secrets in `.env` and never commit them to the repository.
- Use `npx playwright test -g "@smoke"` to run tagged smoke tests (decorate tests as needed).

## Troubleshooting

- If Playwright browsers are missing, run:

```
npx playwright install
```

- If tests fail with flaky behavior, enable traces and videos by adjusting `playwright.config.ts` or running with `--trace=on`.

## Contributing

- Create a new branch for features/fixes.
- Add or update tests inside `tests/` and corresponding page objects in `pages/`.
- Run the full test suite locally before opening a PR.

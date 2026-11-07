# ResolveNow Browser Verification

## Requirements

- Node.js 22 or newer
- npm
- Playwright Chromium

## Install

```bash
npm install
npx playwright install chromium
```

## Run

```bash
npm run test:browser
npm run test:browser:headed
npm run test:browser:ui
npm run test:browser:repeat
```

The browser suite starts Vite on `127.0.0.1:4179` and stops only that test server.
Set `PLAYWRIGHT_BASE_URL` only if the suite should use an already supplied base URL.

## Isolation

- Authentication uses local storage keys and a citizen fixture in isolated browser contexts.
- API requests are intercepted by route-specific fixtures.
- Google external scripts are blocked for isolated browser tests.
- Real Google OAuth and Maps integrations are not exercised or changed.
- Unexpected API requests and methods return explicit failures.

## Artifacts

Failed runs produce traces and screenshots under:

- `test-results/`
- `playwright-report/`

Both directories are ignored by Git.

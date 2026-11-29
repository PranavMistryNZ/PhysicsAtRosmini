---
name: live-debug
description: Explore the running Physics@Rosmini app in a browser to debug or check a visual change - click, type, drag sliders, read console errors, take light and dark screenshots at desktop and phone size. Use when a bug or layout needs to be seen, not only unit tested.
---

# Live debug

Exploring is not the only check: turn every repeatable bug into a Vitest or Playwright test (step 7).

## Safety

- Use only the local app and made-up data. Never type a real student's name, email or progress code.
- Analytics runs only in production builds. The dev server never sends it, so prefer it. Use a preview build only with analytics blocked before the page loads (Playwright route below).
- Stop only the server you started. Never stop one that was already running.

## 1. Start a server on a free port

Always pick a new port, so a server someone else started is never reused or stopped. Run from the repo root:

```sh
PORT=$(node -e "const s=require('node:net').createServer().listen(0,()=>{console.log(s.address().port);s.close()})")
npm run dev -- --port $PORT --strictPort > "$TEMP/live-debug-dev.log" 2>&1 &
URL=http://localhost:$PORT/PhysicsAtRosmini/
```

Wait until `curl -sf $URL` succeeds and record `$URL`. For the production build run `npm run build` first and use `npm run preview -- --port $PORT --strictPort` instead.

Stop it by the process listening on that port, which is yours because the port was free. On Windows:

```sh
taskkill //PID $(netstat -ano | rg ":$PORT .*LISTENING" | awk '{print $NF}' | head -1) //T //F
```

## 2. Open the page

### Orca browser, when `orca` is available

Run `orca skills get orca-cli` and `orca skills get orca-cli --reference references/browser.md` first, then `orca <command> --help`. Use only commands those documented. Pin one page with `orca tab create --url $URL --json` (it opens behind the visible tab; add no `--focus`) and pass `--page <browserPageId>` to every command.

Orca documents no way to block requests. With Orca use the dev server only, never a preview build.

### Playwright, when Orca is unavailable or a preview build is needed

Playwright is already installed (`@playwright/test`). Add no other browser package. Write a script in a temp folder and load the repo's copy:

```js
import { createRequire } from 'node:module';
const { chromium } = createRequire(`${process.argv[2]}/package.json`)('@playwright/test');
// Browser-level block: every host except localhost fails to resolve, for every context.
const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark', serviceWorkers: 'block' });
// Context-level route, before any page opens, so popups are covered and a blocked request is reported.
await context.route((url) => !['localhost', '127.0.0.1'].includes(url.hostname), (route) => route.abort());
const page = await context.newPage();
```

Every extra context needs the same route before its first page. Close the browser in a `finally`. Run the script with `node <script> <repo root>`.

## 3. Act and read

Orca: `snapshot --interactive`, then `click`, `fill`, `type`, `keypress`, `scroll`, `goto`, `back`, `console`, `network`. A slider is a focusable element: `focus` it and use `keypress` with arrow keys, or `mouse` for a canvas drag if its help lists it.

Playwright: `page.getByRole(...).click()`, `fill`, `keyboard.press`, `page.mouse.move/down/up` on a canvas, `page.goBack()`. Read problems with `page.on('console')` (type `error`), `page.on('pageerror')`, `page.on('requestfailed')` and `await page.locator('body').ariaSnapshot()` for the accessible elements.

## 4. Screenshots

Sizes 1440x900 and 390x844, themes light and dark. Save to a temp folder, never to the repo. Open each image and look at it before reporting on it.

`shoot.mjs` in this folder does all four for one URL, blocks other sites and prints console errors, failed requests and sideways scroll:

```sh
node .agents/skills/live-debug/shoot.mjs "$(pwd)" $URL "$TEMP/live-debug-shots"
```

Orca: `viewport --page <id> --width 390 --height 844 --mobile` (run again after each navigation), and take `screenshot`. Switch theme with the page's own switch, or emulate the system scheme if Orca documents it.

## 5. Check a visual change

- Screenshot before the change and after, same sizes and themes, and compare the pair.
- No sideways scroll: `document.documentElement.scrollWidth <= clientWidth`.
- Text is readable in both themes.
- Simulations move while on screen and stop when scrolled off screen: take two screenshots a moment apart on screen, then scroll away and compare again.

## 6. Report

Give the URL, the steps, sizes, themes, console output and screenshot paths. Keep what was seen apart from what was assumed, and say which steps you did not run.

## 7. Keep the bug

Write a Vitest test (logic, components) or a Playwright test in `e2e/` (real browser, routing, layout), and watch it fail before the fix.

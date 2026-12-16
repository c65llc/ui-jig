// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
//
// The kit draws art and replays tours with Playwright's Chromium. uijig.com
// depends on `playwright`; the tool sites already have `@playwright/test` for
// their end-to-end tests, which carries the same Chromium API.

/**
 * loadChromium returns Playwright's chromium launcher from whichever of the
 * two packages the site installed.
 * @returns {Promise<import('playwright').BrowserType>}
 * @throws {Error} naming both packages when neither is installed
 */
export async function loadChromium() {
  for (const name of ['playwright', '@playwright/test']) {
    try {
      return (await import(name)).chromium;
    } catch (err) {
      if (err?.code !== 'ERR_MODULE_NOT_FOUND') throw err;
    }
  }
  throw new Error('Drawing art and replaying tours need Playwright. Add playwright or @playwright/test to the site\'s devDependencies.');
}

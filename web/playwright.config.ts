import { defineConfig } from "@playwright/test";

/** Browser tests, against the production build on port 3100 (run `npm run build` first). */
/* NEXT_PORT: another port for the new site, when 3100 is taken by another run */
const NEXT_PORT = process.env.NEXT_PORT || "3100";
export const NEXT_URL = `http://localhost:${NEXT_PORT}`;

export default defineConfig({
  testDir: "./tests",
  /* tests/admin edits the price list in WooCommerce while it runs: only on request (npm run test:admin), on its own */
  testIgnore: process.env.ADMIN_TESTS ? [] : ["**/admin/**"],
  outputDir: "./test-results",
  fullyParallel: false,
  workers: 3,
  /* three pages share one machine: a timing-based check may need a second go; comparisons are deterministic */
  retries: 1,
  timeout: 90_000,
  reporter: [["list"]],
  use: { channel: "chrome", headless: true },
  webServer: [
    /* SITE_URL: the pricing manager's sign-in needs to know this site's own address */
    { command: `npm run start -- -p ${NEXT_PORT}`, url: NEXT_URL, reuseExistingServer: true, stdout: "ignore", stderr: "pipe", env: { SITE_URL: NEXT_URL } },
  ],
});

import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const CI = Boolean(process.env.CI);

/**
 * End-to-end tests against the production build, the same files Vercel serves.
 * Locally: `pnpm test:e2e` builds first. In CI the build step has already run.
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // The game follows the browser's language; tests run as a Portuguese (Portugal) browser
    // unless they say otherwise.
    locale: 'pt-PT',
    trace: 'retain-on-failure',
    // Tests start as a browser that refuses the offline cache (service worker), so every test
    // loads the app from the network. The offline test turns it back on.
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
    // No GPU here: WebGL (the 3D roaster) runs on Chromium's software renderer, SwiftShader.
    // The page itself is composited on the CPU. Compositing through SwiftShader as well made a
    // 2-core CI runner ~5x slower and tests timed out at random; on the CPU they take seconds.
    launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-compositing'] },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } } },
    { name: 'reduced-motion', grep: /@core/, use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' } },
    { name: 'phone', grep: /@core/, use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `${CI ? '' : 'pnpm build && '}pnpm exec vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !CI,
  },
});

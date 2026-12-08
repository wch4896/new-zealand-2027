// Run unit tests in a non-NZ time zone so NZ-time logic can't lean on the device zone.
process.env.TZ = 'Asia/Taipei';

import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';

export default defineConfig({
  plugins: [preact()],
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/unit/**/*.test.{ts,tsx}'],
  },
});

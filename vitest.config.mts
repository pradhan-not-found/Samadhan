import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.{ts,tsx}', 'tests/integration/**/*.test.{ts,tsx}', 'tests/ui/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/domain/**', 'src/application/**', 'src/infrastructure/**', 'src/shared/**', 'src/proxy.ts'],
      exclude: ['src/infrastructure/supabase/**'],
      reporter: ['text-summary', 'html'],
      // CI fails if coverage of the core layers drops below these floors.
      thresholds: { statements: 93, branches: 83, functions: 93, lines: 93 },
    },
  },
});

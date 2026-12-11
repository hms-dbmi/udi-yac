import { defineConfig } from 'vite';
import { resolve } from 'path';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';

// React is a peer dependency, and Vitessce a dependency the host's bundler
// resolves and splits off behind the plugin's dynamic import: both external.
const isExternal = (id: string) =>
  id === 'react' ||
  id === 'react-dom' ||
  id.startsWith('react/') ||
  id.startsWith('react-dom/') ||
  id === 'vitessce';

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    react(),
    ...(mode === 'lib'
      ? [
          dts({
            exclude: ['src/main.tsx', 'src/**/*.test.*'],
            tsconfigPath: resolve(import.meta.dirname, 'tsconfig.app.json'),
            bundleTypes: true,
          }),
        ]
      : []),
  ],
  server: { port: 5185 },
  build:
    mode === 'lib'
      ? {
          lib: {
            entry: resolve(import.meta.dirname, 'src/index.ts'),
            fileName: 'udi-vitessce',
            formats: ['es'] as const,
          },
          rollupOptions: { external: isExternal },
          cssCodeSplit: false,
        }
      : {},
}));

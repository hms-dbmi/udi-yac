import { defineConfig } from 'vite';
import { resolve } from 'path';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';

// React (+ its subpaths) are peer deps and must stay external: a bundled second
// copy has its own hook dispatcher that the host's renderer never installs.
// Everything else (roughjs, papaparse) is bundled so hosts don't install it.
const isReactExternal = (id: string) =>
  id === 'react' || id === 'react-dom' || id.startsWith('react/') || id.startsWith('react-dom/');

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    react(),
    ...(mode === 'lib'
      ? [
          dts({
            exclude: ['src/App.tsx', 'src/main.tsx', 'src/**/*.test.*'],
            tsconfigPath: resolve(import.meta.dirname, 'tsconfig.app.json'),
            bundleTypes: true,
          }),
        ]
      : []),
  ],
  resolve: {
    alias: { '@': resolve(import.meta.dirname, './src') },
  },
  // public/data is the sample-data copy the dev harness reads; the library takes
  // its rows from the host, so none of it ships.
  publicDir: mode === 'lib' ? false : 'public',
  server: { port: 5184 },
  build:
    mode === 'lib'
      ? {
          lib: {
            entry: resolve(import.meta.dirname, 'src/index.ts'),
            fileName: 'udi-chronicle',
            formats: ['es'] as const,
          },
          rollupOptions: { external: isReactExternal },
          cssCodeSplit: false,
        }
      : {},
}));

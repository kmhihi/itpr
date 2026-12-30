import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function staticFileFriendlyHtml(): Plugin {
  return {
    name: 'static-file-friendly-html',
    enforce: 'post',
    transformIndexHtml(html) {
      return html
        .replace(
          /<script type="module" crossorigin src="([^"]+)"><\/script>/g,
          '<script defer src="$1"></script>'
        )
        .replace(
          /<link rel="stylesheet" crossorigin href="([^"]+)">/g,
          '<link rel="stylesheet" href="$1">'
        );
    }
  };
}

export default defineConfig(({ mode }) => {
  const isStatic = mode === 'static';
  return {
    base: isStatic ? './' : '/',
    plugins: isStatic ? [react(), staticFileFriendlyHtml()] : [react()],
    define: isStatic
      ? { 'import.meta.env.VITE_STATIC_MODE': JSON.stringify('true') }
      : undefined,
    build: isStatic
      ? {
          outDir: '../docs/3_Prototype',
          emptyOutDir: true,
          rollupOptions: {
            output: {
              format: 'iife',
              inlineDynamicImports: true,
              entryFileNames: 'assets/app.js',
              assetFileNames: 'assets/[name][extname]'
            }
          }
        }
      : undefined,
    server: {
      port: 5173,
      strictPort: true
    }
  };
});

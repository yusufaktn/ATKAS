import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    build: { copyPublicDir: false },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'firebase-localhost',
        apply: 'serve',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.headers.host !== '127.0.0.1:5173' || req.method !== 'GET' ||
                !req.headers.accept?.includes('text/html') || !req.url?.startsWith('/')) {
              return next();
            }
            res.writeHead(302, {Location: 'http://localhost:5173' + req.url});
            res.end();
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          for (const dosya of ['atkas-bilgi-bankasi.json', 'ak7/logo.webp', 'takvim-sw.js']) {
            fs.cpSync(path.resolve(import.meta.dirname, 'public', dosya), path.resolve(distDir, dosya));
          }
          const logo = 'assets/aistudio/WhatsApp_Image_2026-11-29_at_21.11.21_247e7942.jpeg';
          const kaynakLogo = path.resolve(import.meta.dirname, 'public', logo);
          if (fs.existsSync(kaynakLogo)) {
            const hedefLogo = path.resolve(distDir, logo);
            fs.mkdirSync(path.dirname(hedefLogo), {recursive: true});
            fs.copyFileSync(kaynakLogo, hedefLogo);
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': import.meta.dirname,
      },
    },
    server: {
      proxy: {
        '/api': process.env.ATKAS_API_PROXY || 'http://localhost:5080',
      },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// BASE_PATH يُضبط تلقائيًا في GitHub Actions إلى "/<اسم-المستودع>/"
// وفي نسخة Android (--mode android) نستخدم "./" لأن Capacitor يقدّم الملفات من الجذر المحلي.
export default defineConfig(({ mode }) => {
  const base = mode === 'android' ? './' : (process.env.BASE_PATH ?? '/');
  const isAndroid = mode === 'android';

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        // لا حاجة إلى Service Worker داخل تطبيق Android (الملفات محلية أصلًا)
        disable: isAndroid,
        registerType: 'autoUpdate',
        injectRegister: false,
        includeAssets: ['favicon.png', 'icons/apple-touch-icon.png', 'sounds/*.wav'],
        manifest: {
          id: base,
          name: 'نُور – أذكار ورقية ومواقيت الصلاة',
          short_name: 'نُور',
          description: 'أذكار الصباح والمساء، الرقية الشرعية، مواقيت الصلاة والتنبيهات',
          lang: 'ar',
          dir: 'rtl',
          start_url: base,
          scope: base,
          display: 'standalone',
          orientation: 'portrait',
          background_color: '#0A1220',
          theme_color: '#0A1220',
          categories: ['lifestyle', 'education'],
          icons: [
            { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,woff2,wav,json}'],
          navigateFallback: 'index.html',
          cleanupOutdatedCaches: true,
          importScripts: ['sw-notify.js'],
          // مواقيت الصلاة تُحفظ داخل التطبيق نفسه (localStorage) مع وقت آخر تحديث،
          // لذا لا نخزّن استجابات الـ API في الـ Service Worker حتى لا تُعرض بيانات قديمة كأنها جديدة.
        },
      }),
    ],
    build: {
      target: 'es2022',
      chunkSizeWarningLimit: 900,
    },
  };
});

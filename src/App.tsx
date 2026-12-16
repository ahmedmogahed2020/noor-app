import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router';
import { AudioBar } from './components/AudioBar';
import { BottomNav } from './components/BottomNav';
import { Splash } from './components/Splash';
import { ToastHost } from './components/Toast';
import { localDateKey } from './lib/arabic';
import Home from './pages/Home';
import { listenForNotificationTaps, scheduleSync } from './services/notifications';
import { isNative } from './services/platform';
import { refreshPrayerTimes } from './services/prayerApi';
import { usePrayer } from './store/prayer';
import { useProgress } from './store/progress';
import { useSettings } from './store/settings';

const AdhkarIndex = lazy(() => import('./pages/AdhkarIndex'));
const AdhkarSession = lazy(() => import('./pages/AdhkarSession'));
const Ruqyah = lazy(() => import('./pages/Ruqyah'));
const Prayer = lazy(() => import('./pages/Prayer'));
const Settings = lazy(() => import('./pages/Settings'));

function useTheme() {
  const theme = useSettings((s) => s.theme);
  const fontScale = useSettings((s) => s.fontScale);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.setProperty('--reading-scale', String(fontScale));
    root.style.setProperty('--font-scale', String(fontScale));
    const color = theme === 'dark' ? '#0A1220' : '#F7F4EC';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
    if (isNative()) {
      void StatusBar.setStyle({ style: theme === 'dark' ? Style.Dark : Style.Light }).catch(() => undefined);
      void StatusBar.setBackgroundColor({ color }).catch(() => undefined);
    }
  }, [theme, fontScale]);
}

/** التحديث التلقائي: عند البدء، عند العودة للتطبيق، ومع بداية يوم جديد */
function useLifecycle() {
  const navigate = useNavigate();
  useEffect(() => {
    const tick = () => {
      useProgress.getState().ensureToday();
      void refreshPrayerTimes();
    };
    tick();
    scheduleSync(1500);
    listenForNotificationTaps((route) => navigate(route));

    let day = localDateKey();
    const id = window.setInterval(() => {
      if (localDateKey() !== day) {
        day = localDateKey();
        tick();
        scheduleSync();
      }
    }, 60_000);
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        tick();
        scheduleSync();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    const onOnline = () => void refreshPrayerTimes();
    window.addEventListener('online', onOnline);
    if (isNative()) {
      void CapApp.addListener('resume', onVis);
      void CapApp.addListener('backButton', ({ canGoBack }) => {
        if (window.location.hash && window.location.hash !== '#/' && canGoBack) window.history.back();
        else void CapApp.minimizeApp();
      });
      void SplashScreen.hide().catch(() => undefined);
    }
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('online', onOnline);
    };
  }, [navigate]);

  // إعادة جدولة التنبيهات عند تغيّر الإعدادات أو المواقيت
  useEffect(() => {
    const a = useSettings.subscribe((s, p) => s.notifications !== p.notifications && scheduleSync());
    const b = usePrayer.subscribe((s, p) => s.days !== p.days && scheduleSync());
    return () => {
      a();
      b();
    };
  }, []);
}

function Fallback() {
  return (
    <div className="flex min-h-[60dvh] items-center justify-center text-sm text-muted" role="status">
      جارٍ التحميل…
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const [splash, setSplash] = useState(() => !sessionStorage.getItem('noor.splash'));
  useTheme();
  useLifecycle();

  useEffect(() => {
    if (!splash) return;
    const t = window.setTimeout(() => {
      setSplash(false);
      sessionStorage.setItem('noor.splash', '1');
    }, 1700);
    return () => window.clearTimeout(t);
  }, [splash]);

  const routeKey = location.pathname;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [routeKey]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-backdrop" />
      <Suspense fallback={<Fallback />}>
        <AnimatePresence mode="wait" initial={false}>
          <Routes location={location} key={routeKey}>
            <Route path="/" element={<Home />} />
            <Route path="/adhkar" element={<AdhkarIndex />} />
            <Route path="/adhkar/:id" element={<AdhkarSession />} />
            <Route path="/ruqyah" element={<Ruqyah />} />
            <Route path="/prayer" element={<Prayer />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </AnimatePresence>
      </Suspense>
      <AudioBar />
      <BottomNav />
      <ToastHost />
      <AnimatePresence>{splash && <Splash key="splash" />}</AnimatePresence>
    </MotionConfig>
  );
}

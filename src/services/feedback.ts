import { useSettings } from '../store/settings';
import { asset } from './platform';

let tapAudio: HTMLAudioElement | null = null;

/** اهتزاز خفيف وصوت نقرة اختياري عند الضغط على العداد */
export function tapFeedback(strong = false) {
  const { vibrate, tapSound } = useSettings.getState();
  if (vibrate && 'vibrate' in navigator) {
    try {
      navigator.vibrate(strong ? [30, 60, 30] : 12);
    } catch {
      /* غير مدعوم */
    }
  }
  if (tapSound) {
    tapAudio ??= new Audio(asset('sounds/noor_tap.wav'));
    tapAudio.currentTime = 0;
    tapAudio.volume = 0.5;
    void tapAudio.play().catch(() => undefined);
  }
}

let preview: HTMLAudioElement | null = null;
export function playSoundPreview(file?: string) {
  preview?.pause();
  if (!file) {
    if ('vibrate' in navigator) navigator.vibrate?.([80, 60, 80]);
    return;
  }
  preview = new Audio(asset(`sounds/${file}`));
  void preview.play().catch(() => undefined);
}

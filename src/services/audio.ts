/**
 * مشغّل التلاوة: يبث الآيات من خوادم islamic.network (alquran.cloud)
 * https://cdn.islamic.network/quran/audio/{bitrate}/{edition}/{ayah}.mp3
 */
import { create } from 'zustand';
import { useSettings } from '../store/settings';

const BITRATES = [128, 64, 192];

export const ayahAudioUrl = (edition: string, globalAyah: number, bitrate = 128) =>
  `https://cdn.islamic.network/quran/audio/${bitrate}/${edition}/${globalAyah}.mp3`;

interface QueueItem {
  key: string;
  global: number;
}

interface PlayerState {
  queue: QueueItem[];
  index: number;
  playing: boolean;
  loading: boolean;
  error?: string;
  groupId?: string;
  currentKey?: string;
}

export const usePlayer = create<PlayerState>(() => ({ queue: [], index: 0, playing: false, loading: false }));

let audio: HTMLAudioElement | null = null;
let bitrateIdx = 0;

function el(): HTMLAudioElement {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = 'auto';
  audio.addEventListener('playing', () => usePlayer.setState({ playing: true, loading: false, error: undefined }));
  audio.addEventListener('waiting', () => usePlayer.setState({ loading: true }));
  audio.addEventListener('pause', () => usePlayer.setState({ playing: false }));
  audio.addEventListener('ended', () => {
    const s = usePlayer.getState();
    if (s.index + 1 < s.queue.length) loadAt(s.index + 1);
    else usePlayer.setState({ playing: false, currentKey: undefined, groupId: undefined });
  });
  audio.addEventListener('error', () => {
    // جرّب جودة أخرى قبل إظهار الخطأ
    if (bitrateIdx + 1 < BITRATES.length) {
      bitrateIdx++;
      loadAt(usePlayer.getState().index, true);
      return;
    }
    usePlayer.setState({
      playing: false,
      loading: false,
      error: navigator.onLine ? 'تعذّر تشغيل التلاوة حاليًا، حاول لاحقًا.' : 'التلاوة تحتاج اتصالًا بالإنترنت.',
    });
  });
  return audio;
}

function loadAt(i: number, keepBitrate = false) {
  const s = usePlayer.getState();
  const item = s.queue[i];
  if (!item) return;
  if (!keepBitrate) bitrateIdx = 0;
  const a = el();
  a.src = ayahAudioUrl(useSettings.getState().reciter, item.global, BITRATES[bitrateIdx]);
  usePlayer.setState({ index: i, currentKey: item.key, loading: true, error: undefined });
  void a.play().catch(() => {
    /* يُعالج في حدث error */
  });
}

export function playQueue(groupId: string, items: QueueItem[], start = 0) {
  if (!navigator.onLine) {
    usePlayer.setState({ error: 'التلاوة تحتاج اتصالًا بالإنترنت.', playing: false });
    return;
  }
  usePlayer.setState({ queue: items, groupId });
  loadAt(start);
}

export function togglePause() {
  const a = el();
  if (a.paused) void a.play().catch(() => undefined);
  else a.pause();
}

export function stopPlayer() {
  audio?.pause();
  usePlayer.setState({ queue: [], index: 0, playing: false, loading: false, currentKey: undefined, groupId: undefined });
}

export function clearPlayerError() {
  usePlayer.setState({ error: undefined });
}

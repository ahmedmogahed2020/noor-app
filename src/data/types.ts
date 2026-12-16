import type { Verse } from './quran';

export interface Dhikr {
  id: string;
  /** النص (للأذكار غير القرآنية) */
  text?: string;
  /** آيات قرآنية (تُعرض بالرسم العثماني) */
  verses?: Verse[];
  /** هل تُقرأ البسملة قبل الآيات (عند قراءة سورة كاملة) */
  basmala?: boolean;
  /** تعليمات الأداء (مثل: النفث في الكفين) */
  instruction?: string;
  /** عنوان قصير اختياري مثل: آية الكرسي */
  title?: string;
  count: number;
  /** التخريج */
  source: string;
  /** الحكم على الحديث */
  grade?: string;
  /** الفضل أو التنبيه الوارد */
  virtue?: string;
}

export interface AdhkarCategory {
  id: CategoryId;
  title: string;
  subtitle: string;
  icon: 'sunrise' | 'sunset' | 'prayer' | 'moon' | 'sun';
  items: Dhikr[];
}

export type CategoryId = 'morning' | 'evening' | 'after-prayer' | 'sleep' | 'waking';

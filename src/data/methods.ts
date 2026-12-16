/** طرق حساب مواقيت الصلاة كما يدعمها AlAdhan API */
export interface CalcMethod {
  id: number;
  name: string;
}

export const CALC_METHODS: CalcMethod[] = [
  { id: 5, name: 'الهيئة المصرية العامة للمساحة' },
  { id: 4, name: 'أم القرى – مكة المكرمة' },
  { id: 3, name: 'رابطة العالم الإسلامي' },
  { id: 8, name: 'منطقة الخليج' },
  { id: 16, name: 'دبي' },
  { id: 9, name: 'الكويت' },
  { id: 10, name: 'قطر' },
  { id: 23, name: 'وزارة الأوقاف الأردنية' },
  { id: 21, name: 'المغرب' },
  { id: 19, name: 'الجزائر' },
  { id: 18, name: 'تونس' },
  { id: 13, name: 'رئاسة الشؤون الدينية التركية' },
  { id: 1, name: 'جامعة العلوم الإسلامية – كراتشي' },
  { id: 2, name: 'الجمعية الإسلامية لأمريكا الشمالية' },
  { id: 12, name: 'اتحاد المنظمات الإسلامية في فرنسا' },
  { id: 15, name: 'لجنة رؤية الهلال العالمية' },
  { id: 17, name: 'ماليزيا (جاكيم)' },
  { id: 20, name: 'إندونيسيا (وزارة الشؤون الدينية)' },
  { id: 11, name: 'سنغافورة' },
  { id: 14, name: 'الإدارة الدينية لمسلمي روسيا' },
  { id: 22, name: 'الجالية الإسلامية في لشبونة' },
  { id: 7, name: 'معهد الجيوفيزياء – طهران' },
];

export const ASR_SCHOOLS = [
  { id: 0, name: 'الجمهور (الشافعي والمالكي والحنبلي)' },
  { id: 1, name: 'الحنفي' },
] as const;

export const methodName = (id: number) => CALC_METHODS.find((m) => m.id === id)?.name ?? '';

export interface PlayerStats {
  vis: number; // الرؤية الملعبية — Vision
  dec: number; // اتخاذ القرار — Decision Making
  tou: number; // الملامسة الأولى — First Touch
  pos: number; // الذكاء الموضعي — Positional Awareness
  mnt: number; // الجودة الذهنية وقابلية التعلم — Mentality
  phy: number; // البدنية والسرعة الإدراكية — Physical & Cognitive
}

export type PreferredFoot = 'يمنى' | 'يسرى' | 'كلتا القدمين';
export type InjuryStatus = 'سليم' | 'مصاب' | 'في التعافي' | 'معلق';

/**
 * لقطة إحصائية في تاريخ معين — لتتبع تطور اللاعب
 */
export interface StatSnapshot {
  date: string;            // ISO date string
  stats: PlayerStats;
  ovr: number;
  matches: number;
  goals: number;
  assists: number;
  note?: string;           // ملاحظة المدرب عند التسجيل
}

export interface PlayerProfile {
  id: string;
  name: string;
  age: number;
  position: string;
  preferredFoot: PreferredFoot;
  stats: PlayerStats;
  imageUrl?: string;            // رابط أو base64 لصورة اللاعب
  instagram?: string;
  facebook?: string;

  // ── إحصائيات الأداء ──────────────────────────
  matches: number;              // إجمالي المباريات
  goals: number;                // الأهداف
  assists: number;              // التمريرات الحاسمة
  yellowCards: number;          // البطاقات الصفراء
  redCards: number;             // البطاقات الحمراء
  minutesPlayed: number;        // إجمالي دقائق اللعب
  cleanSheets?: number;         // الشباك النظيفة (للحراس)

  // ── بيانات اللاعب الإضافية ───────────────────
  jerseyNumber?: number;        // رقم القميص
  height?: number;              // الطول بالسنتيمتر
  weight?: number;              // الوزن بالكيلوغرام
  nationality?: string;         // الجنسية

  // ── إدارة الحالة ─────────────────────────────
  injuryStatus?: 'سليم' | 'مصاب' | 'في التعافي';   // حالة اللاعب الصحية
  playerNotes?: string;         // ملاحظات المدرب الخاصة

  // ── التاريخ والتطور ──────────────────────────
  statsHistory: StatSnapshot[]; // سجل لقطات التطور عبر الزمن
  createdAt: string;            // تاريخ إضافة اللاعب
}

/**
 * حساب المعدل الإجمالي (OVR) بناءً على متوسط المؤشرات الحيوية الست
 */
export const calculateOvr = (stats: PlayerStats): number => {
  const { vis, dec, tou, pos, mnt, phy } = stats;
  return Math.round((vis + dec + tou + pos + mnt + phy) / 6);
};

/**
 * إنشاء لاعب جديد بالقيم الافتراضية
 */
export const createDefaultPlayer = (): Omit<PlayerProfile, 'id' | 'name'> => ({
  age: 20,
  position: 'ST',
  preferredFoot: 'يمنى',
  stats: { vis: 50, dec: 50, tou: 50, pos: 50, mnt: 50, phy: 50 },
  matches: 0,
  goals: 0,
  assists: 0,
  yellowCards: 0,
  redCards: 0,
  minutesPlayed: 0,
  injuryStatus: 'سليم',
  statsHistory: [],
  createdAt: new Date().toISOString(),
});

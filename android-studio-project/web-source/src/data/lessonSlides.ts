import { BuildSubTab, PlanSubTab, TabId } from '../types/protocol';

export interface LessonSlide {
  id: string;
  stepNumber: number;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  imageUrl: string;
  targetTab: TabId;
  targetSubTab?: BuildSubTab | PlanSubTab;
  actionLabel: string;
  actionLabelEn: string;
  points: string[];
  pointsEn: string[];
}

export const LESSON_SLIDES: LessonSlide[] = [
  {
    id: 'cover',
    stepNumber: 0,
    title: 'كيف تصلح نفسك',
    titleEn: 'How to Fix Yourself',
    subtitle: 'درس حقيقي — خطة عملية للـ 90 يوماً القادمة',
    subtitleEn: 'A Real Lesson — Practical 90-Day Blueprint',
    imageUrl: '/assets/aistudio/20f26e080466d8fec9638a2ff27b1aa1_9c9bece8.webp',
    targetTab: 'today',
    actionLabel: 'ابدأ التنفيذ اليومي',
    actionLabelEn: 'Start Daily Execution',
    points: [
      'التغيير الحقيقي لا يعتمد على الحافز المؤقت بل على نظام يومي واضح.',
      'خمس ركائز مترابطة: الصراحة مع الذات، الانضباط، الجسد، التركيز، والبيئة.',
    ],
    pointsEn: [
      'Real change relies on a daily system, never fleeting motivation.',
      'Five connected pillars: radical honesty, discipline, body, deep focus, and environment.',
    ],
  },
  {
    id: 'step-1',
    stepNumber: 1,
    title: '1. ألقِ نظرة صادقة على حياتك',
    titleEn: '1. Take an Honest Look at Your Life',
    subtitle: 'التشخيص الدقيق هو نقطة البداية',
    subtitleEn: 'Brutal Honesty Is the Starting Line',
    imageUrl: '/assets/aistudio/3e665dc0b98c11a426a15ecdad7361a4_f5be795b.webp',
    targetTab: 'plan',
    targetSubTab: 'goals',
    actionLabel: 'افتح قسم المراجعة والـ 90 يوماً',
    actionLabelEn: 'Open 90-Day Audit & Plan',
    points: [
      'اكتب ما يجعلك غير سعيد',
      'حدد العادات التي تبقيك عالقاً',
      'اختر المجالات الـ 3 الأكثر احتياجاً للانتباه',
      'ضع أهدافاً واضحة للـ 90 يوماً القادمة',
    ],
    pointsEn: [
      'Write down what makes you unhappy',
      'Identify the habits keeping you stuck',
      'Pick the 3 areas needing attention most',
      'Set clear goals for the next 90 days',
    ],
  },
  {
    id: 'step-2',
    stepNumber: 2,
    title: '2. أعد بناء انضباطك اليومي',
    titleEn: '2. Rebuild Your Daily Discipline',
    subtitle: 'الالتزام بالروتين قبل أن يشتتك العالم',
    subtitleEn: 'Execute Before the World Distracts You',
    imageUrl: '/assets/aistudio/1269eb5e025c1d8f3b1c8f73a1682768_a6ebcd76.webp',
    targetTab: 'today',
    actionLabel: 'افتح سجل الانضباط اليومي',
    actionLabelEn: 'Open Daily Discipline Log',
    points: [
      'اضبط ساعات نومك واستيقاظك',
      'خطط ليومك في الليلة السابقة',
      'أنجز أصعب مهامك قبل فتح وسائل التواصل الاجتماعي',
      'توقف عن الاعتماد على الحافز لإنجاز الأمور',
    ],
    pointsEn: [
      'Fix your sleep and wake times',
      'Plan your day the night before',
      'Complete your hardest task before opening social media',
      'Stop relying on motivation to get things done',
    ],
  },
  {
    id: 'step-3',
    stepNumber: 3,
    title: '3. سيطر على جسدك',
    titleEn: '3. Master Your Body',
    subtitle: 'الجسد القوي يحمل عقلاً منضبطاً',
    subtitleEn: 'A Strong Body Carries a Disciplined Mind',
    imageUrl: '/assets/aistudio/51448d41d82b39a2d9d6e5a570729fb6_754fc232.webp',
    targetTab: 'build',
    targetSubTab: 'body',
    actionLabel: 'افتح متتبع الجسد والتدريب',
    actionLabelEn: 'Open Body & Training Tracker',
    points: [
      'اتبع خطة تدريبية منظمة',
      'تناول طعامك وفقاً لأهدافك البدنية',
      'حقق أهدافك اليومية من البروتين والخطوات',
      'اعتبر النوم والاستشفاء جزءاً من تقدمك',
    ],
    pointsEn: [
      'Follow a structured training split',
      'Eat aligned with your physical goals',
      'Hit your daily protein and step targets',
      'Treat sleep and recovery as part of progress',
    ],
  },
  {
    id: 'step-4',
    stepNumber: 4,
    title: '4. ابنِ مستقبلاً يتجاوز التصفح',
    titleEn: '4. Build a Future Beyond Scrolling',
    subtitle: 'استبدل الاستهلاك السلبي بالبناء الحقيقي',
    subtitleEn: 'Replace Passive Consumption with Creation',
    imageUrl: '/assets/aistudio/89bb0fd095388e2d7c5a2f7087acad3e_3380f944.webp',
    targetTab: 'build',
    targetSubTab: 'focus',
    actionLabel: 'افتح مؤقت التركيز والمشاريع',
    actionLabelEn: 'Open Focus Timer & Projects',
    points: [
      'احذف التطبيقات التي تستهلك معظم وقتك',
      'اختر مهارة واحدة قيمة لتطويرها',
      'مارسها لمدة 60-90 دقيقة من التركيز يومياً',
      'أنشئ مشاريع حقيقية بدلاً من مشاهدة الدروس بلا نهاية',
    ],
    pointsEn: [
      'Delete the apps wasting most of your time',
      'Pick one valuable skill to sharpen',
      'Practice 60–90 minutes of deep focus daily',
      'Build real projects instead of endless tutorials',
    ],
  },
  {
    id: 'step-5',
    stepNumber: 5,
    title: '5. غيّر بيئتك ومعاييرك',
    titleEn: '5. Upgrade Your Environment & Standards',
    subtitle: 'بيئتك تشكل سلوكك كل يوم',
    subtitleEn: 'Your Environment Shapes Every Habit',
    imageUrl: '/assets/aistudio/b581ff603f529ff498d7fe94ca8fb9c2_5cf8bad0.webp',
    targetTab: 'plan',
    targetSubTab: 'goals',
    actionLabel: 'افتح البيئة ومراجعة الأحد',
    actionLabelEn: 'Open Environment & Sunday Review',
    points: [
      'حافظ على تنظيم غرفتك ومساحة عملك',
      'اقضِ وقتاً أقل مع الأشخاص الذين يعيقون تقدمك',
      'توقف عن تقديم وعود لا تفي بها',
      'راجع تقدمك كل يوم أحد وقم بالتعديل',
    ],
    pointsEn: [
      'Keep your room and workspace organized',
      'Spend less time with people holding you back',
      'Stop making promises you do not keep',
      'Review your progress every Sunday and adjust',
    ],
  },
];

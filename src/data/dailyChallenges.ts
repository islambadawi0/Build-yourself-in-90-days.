export interface DailyChallengeItem {
  id: string;
  number: number;
  category: 'neuroplasticity' | 'focus' | 'calm' | 'energy';
  titleAr: string;
  titleEn: string;
  scienceAr: string;
  scienceEn: string;
  durationSec?: number;
  targetReps?: number;
  fromUserDeck: boolean;
}

export const SCIENCE_DAILY_CHALLENGES: DailyChallengeItem[] = [
  {
    id: 'ch-1',
    number: 1,
    category: 'neuroplasticity',
    titleAr: 'فرّش أسنانك بيدك غير المسيطرة',
    titleEn: 'Brush Your Teeth With Your Non-Dominant Hand',
    scienceAr:
      'يُجبر هذا الفعل كلاً من القشرة الحركية وقشرة الفص الجبهي على العمل بدلاً من الاعتماد على نظام الطيار الآلي، مما يعزز المرونة العصبية.',
    scienceEn:
      'Forces both the motor cortex and prefrontal cortex out of autopilot, strengthening new neural pathways.',
    fromUserDeck: true,
  },
  {
    id: 'ch-2',
    number: 2,
    category: 'energy',
    titleAr: 'انهِ كل شاور بـ 30 ثانية من الماء البارد',
    titleEn: 'End Every Shower With 30 Seconds of Cold Water',
    scienceAr:
      'التعرض للبرد يحفّز ارتفاعاً قابلاً للقياس في النورإبينفرين، أحياناً عدة أضعاف المستوى الأساسي، لرفع اليقظة والصلابة الذهنية.',
    scienceEn:
      'Cold exposure triggers a measurable surge in norepinephrine, sharply boosting alertness and stress tolerance.',
    durationSec: 30,
    fromUserDeck: true,
  },
  {
    id: 'ch-3',
    number: 3,
    category: 'energy',
    titleAr: 'أجبر نفسك على التثاؤب 10 مرات متتالية',
    titleEn: 'Force Yourself to Yawn 10 Times in a Row',
    scienceAr:
      'حتى التثاؤب المصطنع يفي بالغرض؛ إذ يبرّد درجة حرارة الدماغ ويعيد ضبط حالة اليقظة كآلية حقيقية للتنظيم الحراري.',
    scienceEn:
      'Even simulated yawning cools brain temperature and resets alertness via natural thermoregulation.',
    targetReps: 10,
    fromUserDeck: true,
  },
  {
    id: 'ch-4',
    number: 4,
    category: 'focus',
    titleAr: 'استخدم نفس الرائحة المحددة دائماً عند العمل',
    titleEn: 'Use the Exact Same Specific Scent Whenever You Work',
    scienceAr:
      'يبني عقلك رابطة ذاكرة تعتمد على السياق بين تلك الرائحة والتركيز؛ وبمرور الوقت تصبح الرائحة وحدها مفتاح الدخول للعمل العميق.',
    scienceEn:
      'Builds a context-dependent olfactory cue so the scent alone primes your brain for deep focus.',
    fromUserDeck: true,
  },
  {
    id: 'ch-5',
    number: 5,
    category: 'calm',
    titleAr: 'اجلس في صمت تام 3 دقائق، عيناك مفتوحتان، بدون هاتف',
    titleEn: 'Sit in Complete Silence for 3 Minutes, Eyes Open, No Phone',
    scienceAr:
      'طريقة موثقة لقطع اجترار الأفكار عبر تهدئة شبكة الوضع الافتراضي (DMN) المسؤولة عن تشتت الذهن وقلقه.',
    scienceEn:
      'Interrupts mental rumination by quieting the Default Mode Network (DMN) without digital stimulation.',
    durationSec: 180,
    fromUserDeck: true,
  },
  {
    id: 'ch-6',
    number: 6,
    category: 'focus',
    titleAr: 'تمرّن بوضعية البلانك 30 ثانية قبل مهمة تتجنبها',
    titleEn: 'Hold a 30-Second Plank Before a Task You Are Avoiding',
    scienceAr:
      'التمرين القصير والمكثف يرفع مستويات الكاتيكولامين مؤقتاً، ويحسّن بشكل ملحوظ القدرة على بدء المهام وكسر التسويف.',
    scienceEn:
      'Short intense isometric effort elevates catecholamines, breaking procrastination and priming task initiation.',
    durationSec: 30,
    fromUserDeck: true,
  },
  {
    id: 'ch-7',
    number: 7,
    category: 'calm',
    titleAr: 'رش الماء البارد على وجهك واحبس نفسك 15 ثانية',
    titleEn: 'Splash Cold Water on Your Face & Hold Breath for 15s',
    scienceAr:
      'يحفّز منعكس الغوص لدى الثدييات؛ وهي آلية سريعة تخفض معدل ضربات القلب وتقطع موجة التوتر في أقل من دقيقة.',
    scienceEn:
      'Activates the mammalian dive reflex, rapidly dropping heart rate and cutting an acute anxiety wave.',
    durationSec: 15,
    fromUserDeck: true,
  },
  {
    id: 'ch-8',
    number: 8,
    category: 'focus',
    titleAr: 'ثبّت نظرك على نقطة واحدة لمدة 60 ثانية قبل التركيز',
    titleEn: 'Fix Visual Gaze on One Spot for 60s Before Deep Work',
    scienceAr:
      'إضافة علمية: التركيز البصري الضيق ينشّط إفراز الأسيتيل كولين في قشرة الدماغ ويهيئ الجهاز العصبي للانتباه العميق.',
    scienceEn:
      'Neuroscience bonus: Narrowing visual focus releases acetylcholine and primes neural circuits for deep attention.',
    durationSec: 60,
    fromUserDeck: false,
  },
  {
    id: 'ch-9',
    number: 9,
    category: 'energy',
    titleAr: 'تعرّض لضوء الصباح المباشر 10 دقائق قبل السوشيال ميديا',
    titleEn: 'Get 10 Minutes of Morning Sunlight Before Social Media',
    scienceAr:
      'إضافة علمية: يضبط الساعة البيولوجية ويرفع الكورتيزول الصباحي الصحي، ويؤقّت إفراز الميلاتونين لنوم أعمق ليلاً.',
    scienceEn:
      'Neuroscience bonus: Anchors your circadian clock, triggers a healthy cortisol pulse, and locks in night sleep.',
    fromUserDeck: false,
  },
  {
    id: 'ch-10',
    number: 10,
    category: 'calm',
    titleAr: 'نفّذ 5 جولات من التنفس الفسيولوجي المزدوج',
    titleEn: 'Perform 5 Cycles of the Physiological Sigh',
    scienceAr:
      'إضافة علمية: شهيقان متتاليان من الأنف ثم زفير طويل بطيء من الفم يفرغ الحويصلات الهوائية ويخفض التوتر فورياً.',
    scienceEn:
      'Neuroscience bonus: Two quick nasal inhales followed by a long mouth exhale offloads CO2 and calms the nervous system.',
    targetReps: 5,
    fromUserDeck: false,
  },
];

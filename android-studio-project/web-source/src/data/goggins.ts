export interface GogginsBook {
  id: string;
  titleEn: string;
  titleAr: string;
  year: number;
  taglineAr: string;
  taglineEn: string;
  keyLessonsAr: string[];
  keyLessonsEn: string[];
}

export interface GogginsPrinciple {
  id: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
}

export interface GogginsQuote {
  id: string;
  quoteEn: string;
  quoteAr: string;
  sourceBook: string;
}

export const GOGGINS_BOOKS: GogginsBook[] = [
  {
    id: 'cant-hurt-me',
    titleEn: "Can't Hurt Me: Master Your Mind and Defy the Odds",
    titleAr: 'لن تستطيع إيذائي: أتقن عقلك وتحدَّ المستحيل',
    year: 2018,
    taglineAr: 'القصة الواقعية لتحوّل ديفيد غوغينز من شاب مثقل بالمعاناة إلى أحد أقوى رياضيي التحمل وعناصر SEAL.',
    taglineEn: 'The raw blueprint of turning pain into mental armor through self-discipline and radical accountability.',
    keyLessonsAr: [
      'قاعدة الـ 40%: عندما يخبرك عقلك أنك استُنزفت تماماً، فأنت لم تستهلك سوى 40% من طاقتك الحقيقية.',
      'مرآة المساءلة: واجه نفسك في المرآة دون أعذار، واكتب عيوبك بصراحة لتبدأ بتغييرها.',
      'تصلّب العقل: كل مهمة صعبة تنفذها وأنت تكرهها تبني طبقة حماية ذهنية ضد الاستسلام.',
    ],
    keyLessonsEn: [
      'The 40% Rule: When your brain begs you to quit, you are usually only at 40% of true capacity.',
      'The Accountability Mirror: Drop external excuses and confront unfiltered truth daily.',
      'Callousing the Mind: Repeatedly doing what you dread builds lasting psychological resilience.',
    ],
  },
  {
    id: 'never-finished',
    titleEn: 'Never Finished: Unshackle Your Mind and Win the War Within',
    titleAr: 'لم أنتهِ بعد: حرّر عقلك وانتصر في الحرب الداخلية',
    year: 2022,
    taglineAr: 'الصلابة الذهنية ليست لقباً تحصل عليه مرة واحدة، بل معركة يومية تتراجع إذا توقفت عن خوضها.',
    taglineEn: 'Mental toughness fades without daily friction—staying relentless requires fighting comfort every day.',
    keyLessonsAr: [
      'لا أحد يهتم بإنجاز الأمس: ما الذي تفعله اليوم لتصبح نسخة أقوى وأكثر انضباطاً؟',
      'اقتل عقلية الاستحقاق: ركّز على ما تستطيع انتزاعه بالعمل والانضباط لا ما تظن أنك تستحقه.',
      'المختبر الداخلي: راقب حوارك الداخلي عندما تنهار الظروف وحوّل الألم إلى بيانات للتطوير.',
    ],
    keyLessonsEn: [
      "Nobody cares what you did yesterday—every day resets the standard you must earn.",
      'Kill the entitled mind: focus exclusively on what you are willing to earn through effort.',
      'Audit your inner dialogue under stress and extract the lesson from every setback.',
    ],
  },
];

export const GOGGINS_PRINCIPLES: GogginsPrinciple[] = [
  {
    id: 'rule-40',
    titleAr: 'قاعدة الـ 40%',
    titleEn: 'The 40% Rule',
    summaryAr: 'العقل يضع «مُحدِّداً» لحمايتك من الألم؛ عندما تظن أنك وصلت لنهايتك، لا يزال أمامك 60% من القدرة الكامنة.',
    summaryEn: 'Your mind installs a safety governor; when you feel spent, 60% of your reserve still remains.',
  },
  {
    id: 'mirror',
    titleAr: 'مرآة المساءلة',
    titleEn: 'Accountability Mirror',
    summaryAr: 'توقف عن لوم الظروف أو الآخرين؛ علّق أهدافك الصادقة أمامك وواجه تقصيرك وجهاً لوجه.',
    summaryEn: 'Stop blaming circumstances; confront your own shortcomings with brutal daily honesty.',
  },
  {
    id: 'cookie-jar',
    titleAr: 'جَرّة الانتصارات (Cookie Jar)',
    titleEn: 'The Cookie Jar',
    summaryAr: 'اجمع مواقفك الصعبة التي تجاوزتها سابقاً لتستمد منها الوقود حين يضعف عزيمك في التحدي الحالي.',
    summaryEn: 'Store past hardships you survived and pull from them whenever current adversity hits.',
  },
  {
    id: 'callous',
    titleAr: 'تصلّب العقل',
    titleEn: 'Callousing the Mind',
    summaryAr: 'الراحة المفرطة تضعف النفس؛ تعمّد خوض مهام يومية غير مريحة لتدريب أعصابك على الصمود.',
    summaryEn: 'Excess comfort softens willpower; expose yourself daily to deliberate, constructive friction.',
  },
];

export const GOGGINS_QUOTES: GogginsQuote[] = [
  {
    id: 'q1',
    quoteEn: 'Motivation is crap. Discipline is what matters.',
    quoteAr: 'الحافز مجرد وهم عابر؛ الانضباط هو ما يصنع الفارق الحقيقي.',
    sourceBook: "Can't Hurt Me",
  },
  {
    id: 'q2',
    quoteEn: "I don't stop when I'm tired. I stop when I'm done.",
    quoteAr: 'لا أتوقف عندما أشعر بالتعب؛ أتوقف فقط عندما أُنهي المهمة.',
    sourceBook: "Can't Hurt Me",
  },
  {
    id: 'q3',
    quoteEn: 'Nobody cares what you did yesterday. What have you done today to better yourself?',
    quoteAr: 'لا أحد يهتم بما حققته بالأمس؛ ماذا فعلت اليوم لتصبح أفضل؟',
    sourceBook: 'Never Finished',
  },
  {
    id: 'q4',
    quoteEn: 'You are in danger of living a life so comfortable and soft, that you will die without ever realizing your true potential.',
    quoteAr: 'أكبر خطر يهددك هو حياة مريحة تجعلك ترحل دون أن تكتشف قدراتك الحقيقية.',
    sourceBook: "Can't Hurt Me",
  },
  {
    id: 'q5',
    quoteEn: "The most important conversations you'll ever have are the ones you have with yourself.",
    quoteAr: 'أهم الحوارات في حياتك كلها هي تلك التي تخوضها مع نفسك في لحظات الضعف.',
    sourceBook: "Can't Hurt Me",
  },
  {
    id: 'q6',
    quoteEn: "Mental toughness fades if it isn't used consistently. You are either getting better, or getting worse.",
    quoteAr: 'الصلابة الذهنية تذبل إن لم تُستخدم يومياً؛ أنت إما تتقدم أو تتراجع، لا يوجد ثبات.',
    sourceBook: 'Never Finished',
  },
];

import { PrayerName } from '../types/protocol';

export interface PrayerMeta {
  id: PrayerName;
  nameAr: string;
  nameEn: string;
  rakaatAr: string;
  rakaatEn: string;
}

export const PRAYER_LIST: PrayerMeta[] = [
  { id: 'fajr', nameAr: 'الفجر', nameEn: 'Fajr', rakaatAr: 'ركعتان', rakaatEn: '2 Rakaat' },
  { id: 'dhuhr', nameAr: 'الظهر', nameEn: 'Dhuhr', rakaatAr: '4 ركعات', rakaatEn: '4 Rakaat' },
  { id: 'asr', nameAr: 'العصر', nameEn: 'Asr', rakaatAr: '4 ركعات', rakaatEn: '4 Rakaat' },
  { id: 'maghrib', nameAr: 'المغرب', nameEn: 'Maghrib', rakaatAr: '3 ركعات', rakaatEn: '3 Rakaat' },
  { id: 'isha', nameAr: 'العشاء', nameEn: 'Isha', rakaatAr: '4 ركعات', rakaatEn: '4 Rakaat' },
];

export interface DhikrItem {
  id: string;
  category: 'morning' | 'evening' | 'tasbeeh';
  textAr: string;
  meaningEn: string;
  virtueAr: string;
  virtueEn: string;
  targetCount: number;
}

export const AUTHENTIC_ADHKAR: DhikrItem[] = [
  {
    id: 'dh-1',
    category: 'morning',
    textAr:
      'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.',
    meaningEn:
      'Sayyid al-Istighfar: O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant...',
    virtueAr: 'سيد الاستغفار — صباحاً ومساءً (مرة واحدة)',
    virtueEn: 'Master Supplication for Forgiveness — Morning & Evening (1x)',
    targetCount: 1,
  },
  {
    id: 'dh-2',
    category: 'morning',
    textAr: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.',
    meaningEn:
      'Allah is sufficient for me; there is none worthy of worship but Him. In Him I put my trust, and He is the Lord of the Mighty Throne.',
    virtueAr: 'من قالها 7 مرات صباحاً ومساءً كفاه الله ما أهمّه',
    virtueEn: 'Recite 7x morning & evening for sufficiency from worry',
    targetCount: 7,
  },
  {
    id: 'dh-3',
    category: 'morning',
    textAr:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.',
    meaningEn:
      'In the Name of Allah, with Whose Name nothing on earth or in heaven can cause harm, and He is the All-Hearing, All-Knowing.',
    virtueAr: '3 مرات صباحاً ومساءً للحفظ والسكينة',
    virtueEn: '3x morning & evening for protection and peace',
    targetCount: 3,
  },
  {
    id: 'dh-4',
    category: 'evening',
    textAr: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.',
    meaningEn: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
    virtueAr: '3 مرات مساءً وفي كل منزل',
    virtueEn: '3x in the evening for protection',
    targetCount: 3,
  },
  {
    id: 'dh-5',
    category: 'tasbeeh',
    textAr: 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَاللَّهُ أَكْبَرُ.',
    meaningEn: 'Glory be to Allah, Praise be to Allah, and Allah is the Greatest.',
    virtueAr: 'دُبُر كل صلاة (33 مرة لكل منها)',
    virtueEn: 'After every prayer (33x each)',
    targetCount: 33,
  },
  {
    id: 'dh-6',
    category: 'tasbeeh',
    textAr: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ.',
    meaningEn: 'Glory and praise be to Allah; Glory be to Allah the Supreme.',
    virtueAr: 'كلمتان خفيفتان على اللسان ثقيلتان في الميزان (10 مرات أو أكثر)',
    virtueEn: 'Light on the tongue, heavy on the scale (10x+)',
    targetCount: 10,
  },
  {
    id: 'dh-7',
    category: 'tasbeeh',
    textAr: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ.',
    meaningEn: 'I seek the forgiveness of Allah the Almighty and repent to Him.',
    virtueAr: 'الاستغفار اليومي (100 مرة أو ما تيسّر)',
    virtueEn: 'Daily Istighfar (target 100x)',
    targetCount: 100,
  },
];

export interface HadithItem {
  id: string;
  textAr: string;
  textEn: string;
  narratorAr: string;
  narratorEn: string;
  source: string;
  lessonAr: string;
  lessonEn: string;
}

export const AUTHENTIC_HADITHS: HadithItem[] = [
  {
    id: 'had-1',
    textAr: '«إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى».',
    textEn: '“Actions are judged by intentions, and every person will get what they intended.”',
    narratorAr: 'عمر بن الخطاب رضي الله عنه',
    narratorEn: 'Umar ibn al-Khattab (RA)',
    source: 'متفق عليه (البخاري ومسلم)',
    lessonAr: 'جدد نيتك قبل كل عمل أو تدريب أو دراسة لتتحول عاداتك اليومية إلى عبادة.',
    lessonEn: 'Renew your intention before work or training so daily habits become worship.',
  },
  {
    id: 'had-2',
    textAr: '«أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ».',
    textEn: '“The most beloved deeds to Allah are those done consistently, even if they are small.”',
    narratorAr: 'عائشة رضي الله عنها',
    narratorEn: 'Aisha (RA)',
    source: 'صحيح البخاري ومسلم',
    lessonAr: 'الاستمرارية على ورد يومي ثابت ولو قليل خير من حماسة يوم ثم انقطاع.',
    lessonEn: 'Daily consistency with small deeds beats brief bursts of motivation.',
  },
  {
    id: 'had-3',
    textAr: '«مِنْ حُسْنِ إِسْلاَمِ الْمَرْءِ تَرْكُهُ مَا لاَ يَعْنِيهِ».',
    textEn: '“Part of the perfection of a person’s Islam is leaving alone that which does not concern them.”',
    narratorAr: 'أبو هريرة رضي الله عنه',
    narratorEn: 'Abu Hurairah (RA)',
    source: 'سنن الترمذي (حديث حسن)',
    lessonAr: 'ترك التصفح الفارغ والجدال يحفظ وقتك وتركيزك لما ينفعك في دينك ودنياك.',
    lessonEn: 'Dropping mindless scrolling and idle talk protects your focus for what matters.',
  },
  {
    id: 'had-4',
    textAr: '«الْمُؤْمِنُ الْقَوِيُّ خَيْرٌ وَأَحَبُّ إِلَى اللَّهِ مِنَ الْمُؤْمِنِ الضَّعِيفِ، وَفِي كُلٍّ خَيْرٌ، احْرِصْ عَلَى مَا يَنْفَعُكَ، وَاسْتَعِنْ بِاللَّهِ وَلاَ تَعْجِزْ».',
    textEn:
      '“The strong believer is better and more beloved to Allah than the weak believer, while there is good in both. Strive for what benefits you, seek help from Allah, and do not give up.”',
    narratorAr: 'أبو هريرة رضي الله عنه',
    narratorEn: 'Abu Hurairah (RA)',
    source: 'صحيح مسلم',
    lessonAr: 'يجمع بين قوة الجسد والروح والأخذ بالأسباب والتوكل على الله بدون عجز أو كسل.',
    lessonEn: 'Combines spiritual & physical strength, disciplined effort, and reliance on Allah.',
  },
  {
    id: 'had-5',
    textAr: '«اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ، وَأَتْبِعِ السَّيِّئَةَ الْحَسَنَةَ تَمْحُهَا، وَخَالِقِ النَّاسَ بِخُلُقٍ حَسَنٍ».',
    textEn:
      '“Be mindful of Allah wherever you are, follow a bad deed with a good deed to erase it, and treat people with good character.”',
    narratorAr: 'أبو ذر الغفاري رضي الله عنه',
    narratorEn: 'Abu Dharr al-Ghifari (RA)',
    source: 'سنن الترمذي',
    lessonAr: 'لا تيأس عند التقصير؛ بادر فوراً بحسنة واستغفار وصلاة لتصحيح المسار.',
    lessonEn: 'Never spiral after a slip—immediately follow it with a good deed and reset.',
  },
  {
    id: 'had-6',
    textAr: '«بَشِّرِ الْمَشَّائِينَ فِي الظُّلَمِ إِلَى الْمَسَاجِدِ بِالنُّورِ التَّامِّ يَوْمَ الْقِيَامَةِ».',
    textEn:
      '“Give glad tidings to those who walk to the mosques in darkness of a complete light on the Day of Resurrection.”',
    narratorAr: 'بريدة الأسلمي رضي الله عنه',
    narratorEn: 'Buraydah al-Aslami (RA)',
    source: 'سنن أبي داود والترمذي',
    lessonAr: 'المشي لصلاة الفجر والعشاء في المسجد يبني انضباطاً لا مثيل له.',
    lessonEn: 'Walking to Fajr and Isha in the mosque builds unmatched spiritual discipline.',
  },
  {
    id: 'had-7',
    textAr: '«نِعْمَتَانِ مَغْبُونٌ فِيهِمَا كَثِيرٌ مِنَ النَّاسِ: الصِّحَّةُ وَالْفَرَاغُ».',
    textEn: '“There are two blessings which many people lose: health and free time.”',
    narratorAr: 'عبد الله بن عباس رضي الله عنهما',
    narratorEn: 'Ibn Abbas (RA)',
    source: 'صحيح البخاري',
    lessonAr: 'استثمر صحتك ووقتك اليوم في العبادة والبناء قبل أن ينفد الوقت.',
    lessonEn: 'Invest your health and free hours today before time slips away.',
  },
  {
    id: 'had-8',
    textAr: '«اقْرَءُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لِأَصْحَابِهِ».',
    textEn: '“Recite the Quran, for it will come as an intercessor for its companions on the Day of Resurrection.”',
    narratorAr: 'أبو أمامة الباهلي رضي الله عنه',
    narratorEn: 'Abu Umamah (RA)',
    source: 'صحيح مسلم',
    lessonAr: 'حافظ على وردك اليومي مهما انشغلت؛ القرآن رفيق دائم وبركة في يومك.',
    lessonEn: 'Guard your daily Quran portion regardless of how busy your day gets.',
  },
  {
    id: 'had-9',
    textAr: '«مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا، سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ».',
    textEn: '“Whoever travels a path in search of knowledge, Allah makes easy for them a path to Paradise.”',
    narratorAr: 'أبو هريرة رضي الله عنه',
    narratorEn: 'Abu Hurairah (RA)',
    source: 'صحيح مسلم',
    lessonAr: 'طلب العلم النافع وتطوير مهاراتك بنية صالحة طريق للبركة والرفعة.',
    lessonEn: 'Seeking beneficial knowledge with sincere intent brings clarity and barakah.',
  },
  {
    id: 'had-10',
    textAr: '«مَنْ لَزِمَ الِاسْتِغْفَارَ جَعَلَ اللَّهُ لَهُ مِنْ كُلِّ هَمٍّ فَرَجًا، وَمِنْ كُلِّ ضِيقٍ مَخْرَجًا».',
    textEn:
      '“Whoever persists in seeking forgiveness, Allah grants them relief from every worry and a way out from every hardship.”',
    narratorAr: 'عبد الله بن عباس رضي الله عنهما',
    narratorEn: 'Ibn Abbas (RA)',
    source: 'سنن أبي داود',
    lessonAr: 'الاستغفار المتكرر يهدئ القلب ويزيل الضغط النفسي أثناء التحديات.',
    lessonEn: 'Consistent Istighfar calms the heart and relieves pressure during tough days.',
  },
];

export const QURAN_SURAH_SUGGESTIONS: string[] = [
  'سورة البقرة',
  'سورة آل عمران',
  'سورة النساء',
  'سورة المائدة',
  'سورة الأنعام',
  'سورة الأعراف',
  'سورة التوبة',
  'سورة يوسف',
  'سورة الكهف',
  'سورة مريم',
  'سورة طه',
  'سورة يس',
  'سورة الرحمن',
  'سورة الملك',
  'جزء عمّ',
];

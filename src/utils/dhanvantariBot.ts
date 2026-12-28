import { DOCTORS, TREATMENTS, pickText } from '../data/clinicData';
import type { ClinicConfig, Lang, TreatmentGuide } from '../types';
import { format12Hour } from './clinicHelpers';

export interface QuickPrompt {
  id: string;
  label: Record<Lang, string>;
}

export interface BotReply {
  title?: string;
  text: string;
  bullets?: string[];
  prefer?: string[];
  avoid?: string[];
  note?: string;
  isEmergency?: boolean;
  bookTopic?: string;
  whatsappText?: string;
  showMap?: boolean;
  showCall?: boolean;
  followUps?: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  reply?: BotReply;
  createdAt: number;
}

export const PRIMARY_QUICK_PROMPTS: QuickPrompt[] = [
  { id: 'acidity', label: { gu: 'એસિડિટી / ગેસ', en: 'Acidity & Gas', hi: 'एसिडिटी / गैस' } },
  { id: 'constipation', label: { gu: 'કબજિયાત', en: 'Constipation', hi: 'कब्ज' } },
  { id: 'piles', label: { gu: 'હરસ અને મસા', en: 'Piles & Fissure', hi: 'बवासीर / मस्से' } },
  { id: 'joint-pain', label: { gu: 'સાંધાનો દુખાવો', en: 'Joint Pain', hi: 'जोड़ों का दर्द' } },
  { id: 'skin-hair', label: { gu: 'ત્વચા અને વાળ', en: 'Skin & Hair', hi: 'त्वचा व बाल' } },
  { id: 'pcod', label: { gu: 'PCOD / PCOS', en: 'PCOD / PCOS', hi: 'PCOD / PCOS' } },
  { id: 'weight', label: { gu: 'વજન નિયંત્રણ', en: 'Weight Care', hi: 'वजन नियंत्रण' } },
  { id: 'timing-fee', label: { gu: 'ટાઈમિંગ અને ફી', en: 'Timings & Fee', hi: 'समय व फीस' } },
];

export const ALL_PROMPT_LABELS: Record<string, Record<Lang, string>> = {
  piles: { gu: 'હરસ અને મસા', en: 'Piles & Fissure', hi: 'बवासीर और मस्से' },
  constipation: { gu: 'કબજિયાત', en: 'Constipation', hi: 'कब्ज' },
  pcod: { gu: 'PCOD / PCOS', en: 'PCOD / PCOS', hi: 'PCOD / PCOS' },
  'joint-pain': { gu: 'સાંધાનો દુખાવો', en: 'Joint Pain', hi: 'जोड़ों का दर्द' },
  'skin-hair': { gu: 'ત્વચા અને વાળ', en: 'Skin & Hair', hi: 'त्वचा व बाल' },
  weight: { gu: 'વજન નિયંત્રણ', en: 'Weight Care', hi: 'वजन नियंत्रण' },
  diabetes: { gu: 'ડાયાબિટીસ', en: 'Diabetes', hi: 'डायबिटीज़' },
  acidity: { gu: 'એસિડિટી / ગેસ', en: 'Acidity & Gas', hi: 'एसिडिटी / गैस' },
  'other-problems': { gu: 'માઈગ્રેન / પેટની સમસ્યા', en: 'Migraine & Stomach', hi: 'माइग्रेन / पेट समस्या' },
  'timing-fee': { gu: 'ટાઈમિંગ અને ફી', en: 'Timings & Fee', hi: 'समय व फीस' },
  doctors: { gu: 'ડૉક્ટર માહિતી', en: 'Our Doctors', hi: 'डॉक्टर जानकारी' },
  address: { gu: 'એડ્રેસ અને લોકેશન', en: 'Clinic Address', hi: 'पता व लोकेशन' },
  nadi: { gu: 'નાડી પરીક્ષણ', en: 'Nadi Parikshan', hi: 'नाड़ी परीक्षण' },
  booking: { gu: 'એપોઇન્ટમેન્ટ બુકિંગ', en: 'Book Appointment', hi: 'अपॉइंटमेंट बुकिंग' },
  contact: { gu: 'ફોન / WhatsApp', en: 'Call / WhatsApp', hi: 'फ़ोन / WhatsApp' },
};

const EMERGENCY_KEYWORDS = [
  'chest pain',
  'heart attack',
  'heart pain',
  'chhati ma dukhavo',
  'chhati dukhe',
  'छाती में दर्द',
  'છાતીમાં દુખાવો',
  'breathless',
  'cant breathe',
  "can't breathe",
  'difficulty breathing',
  'shvas',
  'શ્વાસ',
  'सांस',
  'unconscious',
  'fainted',
  'behosh',
  'બેભાન',
  'बेहोश',
  'heavy bleeding',
  'severe bleeding',
  'lohi vadhare',
  'emergency',
  'ઇમરજન્સી',
  'इमरजेंसी',
  'stroke',
  'paralysis',
  'lakvo',
  'લકવો',
  'लकवा',
  'poison',
  'suicide',
];

const TOPIC_KEYWORDS: Array<{ id: string; words: string[] }> = [
  {
    id: 'piles',
    words: [
      'piles',
      'fissure',
      'fistula',
      'hemorrhoid',
      'haemorrhoid',
      'haras',
      'masa',
      'bavasir',
      'bawasir',
      'bhagandar',
      'shilas',
      'lohi',
      'હરસ',
      'મસા',
      'ભગંદર',
      'ફિશર',
      'બવાસીર',
      'बवासीर',
      'मस्से',
      'फिशर',
      'भगंदर',
    ],
  },
  {
    id: 'acidity',
    words: [
      'acidity',
      'acid',
      'gas',
      'heartburn',
      'reflux',
      'gerd',
      'indigestion',
      'pitta',
      'balatara',
      'baltara',
      'odkar',
      'afero',
      'apacho',
      'pet baltara',
      'chhati baltara',
      'khata odkar',
      'ulti',
      'એસિડિટી',
      'ગેસ',
      'પિત્ત',
      'બળતરા',
      'ઓડકાર',
      'આફરો',
      'અપચો',
      'ઉલટી',
      'एसिडिटी',
      'गैस',
      'पित्त',
      'जलन',
      'खट्टी डकार',
      'अपच',
      'उल्टी',
    ],
  },
  {
    id: 'constipation',
    words: [
      'constipation',
      'constipated',
      'kabjiyat',
      'kabjiat',
      'kabj',
      'kabaj',
      'pet saaf',
      'pet saf',
      'pet dukh',
      'stomach',
      'bloating',
      'bowel',
      'digestion',
      'digestive',
      'pachan',
      'stool',
      'કબજિયાત',
      'કબજીયાત',
      'પેટ',
      'પાચન',
      'મળ',
      'कब्ज',
      'पेट',
      'पाचन',
      'अफारा',
    ],
  },
  {
    id: 'pcod',
    words: [
      'pcod',
      'pcos',
      'period',
      'periods',
      'menstrual',
      'irregular',
      'masik',
      'hormone',
      'hormonal',
      'ovary',
      'cyst',
      'women',
      'stri rog',
      'leucorrhea',
      'white discharge',
      'fertility',
      'pregnancy',
      'માસિક',
      'સ્ત્રી રોગ',
      'હોર્મોન',
      'मासिक',
      'पीरियड',
      'स्त्री रोग',
      'हार्मोन',
    ],
  },
  {
    id: 'joint-pain',
    words: [
      'joint',
      'knee',
      'back pain',
      'backache',
      'neck pain',
      'shoulder',
      'sciatica',
      'arthritis',
      'sandha',
      'sandhava',
      'ghutan',
      'gothan',
      'kamar',
      'gardan',
      'va',
      'vaat',
      'vata',
      'body pain',
      'leg pain',
      'hand pain',
      'nerve',
      'dukhavo',
      'dard',
      'stiffness',
      'સાંધા',
      'ઘૂંટણ',
      'કમર',
      'ગરદન',
      'સાયટિકા',
      'વા',
      'દુખાવો',
      'કળતર',
      'હાથ-પગ',
      'નસ',
      'जोड़ों',
      'घुटने',
      'कमर',
      'गर्दन',
      'साइटिका',
      'दर्द',
      'जकड़न',
      'गठिया',
    ],
  },
  {
    id: 'skin-hair',
    words: [
      'skin',
      'hair',
      'hairfall',
      'hair fall',
      'dandruff',
      'acne',
      'pimple',
      'pimples',
      'rash',
      'rashes',
      'itch',
      'itching',
      'allergy',
      'urticaria',
      'hives',
      'eczema',
      'psoriasis',
      'khajwal',
      'khanjwal',
      'kheel',
      'khil',
      'shilos',
      'shilosh',
      'sheetpitta',
      'vaal',
      'val',
      'khodo',
      'safed vaal',
      'chamdi',
      'tvacha',
      'ત્વચા',
      'ચામડી',
      'વાળ',
      'ખીલ',
      'ખોડો',
      'ખંજવાળ',
      'એલર્જી',
      'શીળોસ',
      'શીળસ',
      'દાદર',
      'त्वचा',
      'बाल',
      'मुंहासे',
      'रूसी',
      'खुजली',
      'एलर्जी',
      'शीतपित्त',
    ],
  },
  {
    id: 'weight',
    words: [
      'weight',
      'fat',
      'obesity',
      'motapa',
      'slim',
      'bmi',
      'belly',
      'charbi',
      'vajan',
      'wajan',
      'diet',
      'lose weight',
      'weight loss',
      'weight gain',
      'વજન',
      'ચરબી',
      'મેદસ્વિતા',
      'જાડાપણું',
      'वजन',
      'मोटापा',
      'चर्बी',
      'डाइट',
    ],
  },
  {
    id: 'diabetes',
    words: [
      'diabetes',
      'diabetic',
      'sugar',
      'blood sugar',
      'hba1c',
      'glucose',
      'madhuprameh',
      'prameh',
      'madhumeh',
      'insulin',
      'ડાયાબિટીસ',
      'શુગર',
      'મધુપ્રમેહ',
      'डायबिटीज',
      'डायबिटीज़',
      'शुगर',
      'मधुमेह',
    ],
  },
  {
    id: 'other-problems',
    words: [
      'migraine',
      'headache',
      'head pain',
      'matha',
      'mathano',
      'ardhshishi',
      'sleep',
      'insomnia',
      'sleepless',
      'ungh',
      'ungha',
      'neend',
      'nind',
      'stress',
      'anxiety',
      'tanav',
      'tension',
      'anidra',
      'માઈગ્રેન',
      'માથાનો',
      'માથું',
      'ઊંઘ',
      'અનિદ્રા',
      'તણાવ',
      'माइग्रेन',
      'सिरदर्द',
      'नींद',
      'अनिद्रा',
      'तनाव',
    ],
  },
  {
    id: 'timing-fee',
    words: [
      'fee',
      'fees',
      'price',
      'cost',
      'charge',
      'charges',
      'rate',
      'rupee',
      'rupees',
      'rupiya',
      'paisa',
      'ketla',
      'ketli',
      'time',
      'timing',
      'timings',
      'hours',
      'open',
      'close',
      'opd',
      'samay',
      'sunday',
      'holiday',
      'kyare',
      'ફી',
      'ફીસ',
      'ચાર્જ',
      'પૈસા',
      'સમય',
      'ટાઈમ',
      'ટાઇમ',
      'ટાઈમિંગ',
      'ખુલ્લું',
      'રવિવાર',
      'फीस',
      'चार्ज',
      'समय',
      'टाइमिंग',
      'कब खुला',
      'रविवार',
    ],
  },
  {
    id: 'doctors',
    words: [
      'doctor',
      'doctors',
      'dr',
      'vaidya',
      'chandrika',
      'feni',
      'ladumor',
      'mavani',
      'lady doctor',
      'female doctor',
      'mahila doctor',
      'bams',
      'qualification',
      'who is',
      'ડૉક્ટર',
      'ડોક્ટર',
      'વૈદ્ય',
      'ચંદ્રિકા',
      'ફેની',
      'મહિલા ડોક્ટર',
      'डॉक्टर',
      'वैद्य',
      'चंद्रिका',
      'फेनी',
    ],
  },
  {
    id: 'address',
    words: [
      'address',
      'location',
      'map',
      'maps',
      'direction',
      'directions',
      'where',
      'kya',
      'kaha',
      'surat',
      'sarthana',
      'jakatnaka',
      'prime shoppers',
      'rajpat',
      'infinity',
      'clinic kaha',
      'clinic kya',
      'એડ્રેસ',
      'સરનામું',
      'લોકેશન',
      'ક્યાં',
      'સરથાણા',
      'સુરત',
      'નકશો',
      'पता',
      'एड्रेस',
      'लोकेशन',
      'कहां',
      'सरथाणा',
      'सूरत',
    ],
  },
  {
    id: 'nadi',
    words: [
      'nadi',
      'pulse',
      'parikshan',
      'pariksha',
      'prakriti',
      'dosha',
      'vata',
      'kapha',
      'free nadi',
      'નાડી',
      'પરીક્ષણ',
      'પ્રકૃતિ',
      'દોષ',
      'नाड़ी',
      'परीक्षण',
      'प्रकृति',
    ],
  },
  {
    id: 'booking',
    words: [
      'book',
      'booking',
      'appointment',
      'slot',
      'visit',
      'consult',
      'consultation',
      'online consult',
      'video call',
      'register',
      'token',
      'એપોઇન્ટમેન્ટ',
      'બુક',
      'બુકિંગ',
      'મુલાકાત',
      'अपॉइंटमेंट',
      'बुक',
      'बुकिंग',
      'परामर्श',
    ],
  },
  {
    id: 'contact',
    words: [
      'contact',
      'phone',
      'mobile',
      'call',
      'number',
      'whatsapp',
      'wa',
      'sampark',
      'helpline',
      'ફોન',
      'નંબર',
      'કૉલ',
      'સંપર્ક',
      'વોટ્સએપ',
      'फ़ोन',
      'नंबर',
      'कॉल',
      'संपर्क',
    ],
  },
];

const GREETING_WORDS = [
  'hi',
  'hii',
  'hello',
  'hey',
  'namaste',
  'namaskar',
  'kem cho',
  'kem chho',
  'good morning',
  'good evening',
  'good afternoon',
  'jay shri krishna',
  'jsk',
  'ram ram',
  'નમસ્તે',
  'કેમ છો',
  'હેલો',
  'नमस्ते',
  'हेलो',
];

const THANKS_WORDS = [
  'thank',
  'thanks',
  'thank you',
  'thankyou',
  'aabhar',
  'abhar',
  'dhanyavad',
  'dhanyawad',
  'shukriya',
  'bye',
  'goodbye',
  'આભાર',
  'ધન્યવાદ',
  'धन्यवाद',
  'शुक्रिया',
];

function containsKeyword(input: string, keyword: string): boolean {
  const normalized = keyword.toLowerCase().trim();
  if (!normalized) return false;
  // Use word-boundary matching for short pure-ASCII words to prevent false hits
  if (/^[a-z0-9]+$/.test(normalized) && normalized.length <= 4) {
    const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(input);
  }
  return input.includes(normalized);
}

function getTreatmentById(id: string): TreatmentGuide | undefined {
  return TREATMENTS.find((item) => item.id === id);
}

function getDisclaimer(lang: Lang): string {
  if (lang === 'en') {
    return 'Note: This is general Ayurvedic guidance, not a medical diagnosis. Please consult our doctor for a personalized plan.';
  }
  if (lang === 'hi') {
    return 'नोट: यह सामान्य आयुर्वेदिक मार्गदर्शन है, अंतिम चिकित्सा निदान नहीं। व्यक्तिगत उपचार के लिए डॉक्टर से परामर्श लें।';
  }
  return 'નોંધ: આ સામાન્ય આયુર્વેદિક માર્ગદર્શન છે, અંતિમ નિદાન નથી. વ્યક્તિગત દવા અને પ્લાન માટે ડૉક્ટરની સલાહ લો.';
}

function buildTreatmentReply(treatment: TreatmentGuide, lang: Lang): BotReply {
  const title = pickText(treatment.title, lang);
  const bullets = [
    pickText(treatment.doshaNote, lang),
    ...treatment.careApproach.slice(0, 2).map((c) => pickText(c, lang)),
  ];
  const prefer = treatment.dietTips.prefer.map((d) => pickText(d, lang));
  const avoid = treatment.dietTips.avoid.map((d) => pickText(d, lang));
  const duration = pickText(treatment.durationNote, lang);

  const waText =
    lang === 'en'
      ? `Namaste, I would like Ayurvedic consultation for ${title} at Sunshine Ayurveda Clinic.`
      : lang === 'hi'
        ? `नमस्ते, मुझे ${title} के लिए सनशाइन आयुर्वेदा क्लिनिक में परामर्श चाहिए।`
        : `નમસ્તે, મને ${title} ની તકલીફ માટે સનશાઇન આયુર્વેદા ક્લિનિકમાં સલાહ જોઈએ છે.`;

  const relatedMap: Record<string, string[]> = {
    acidity: ['constipation', 'piles', 'timing-fee'],
    constipation: ['acidity', 'piles', 'timing-fee'],
    piles: ['constipation', 'acidity', 'booking'],
    'joint-pain': ['nadi', 'timing-fee', 'doctors'],
    'skin-hair': ['acidity', 'pcod', 'booking'],
    pcod: ['weight', 'other-problems', 'doctors'],
    weight: ['diabetes', 'pcod', 'booking'],
    diabetes: ['weight', 'nadi', 'timing-fee'],
    'other-problems': ['pcod', 'nadi', 'booking'],
  };

  return {
    title,
    text: `${pickText(treatment.shortDesc, lang)} ${duration}`,
    bullets,
    prefer,
    avoid,
    note: getDisclaimer(lang),
    bookTopic: title,
    whatsappText: waText,
    followUps: relatedMap[treatment.id] || ['timing-fee', 'booking'],
  };
}

export function getWelcomeMessage(lang: Lang): ChatMessage {
  const text =
    lang === 'en'
      ? 'Namaste! I am Sunshine, your Ayurvedic guide at Sunshine Ayurveda Clinic. Tell me your health concern or tap a topic below.'
      : lang === 'hi'
        ? 'नमस्ते! मैं Sunshine हूँ, सनशाइन आयुर्वेदा क्लिनिक का आपका आयुर्वेदिक मार्गदर्शक। अपनी समस्या लिखें या नीचे दिए विकल्प चुनें।'
        : 'નમસ્તે! હું Sunshine છું, સનશાઇન આયુર્વેદા ક્લિનિકનો તમારો આયુર્વેદિક માર્ગદર્શક. તમારી તકલીફ લખો અથવા નીચેથી વિષય પસંદ કરો.';

  return {
    id: 'welcome',
    sender: 'bot',
    text,
    reply: {
      text,
      followUps: PRIMARY_QUICK_PROMPTS.map((p) => p.id),
    },
    createdAt: Date.now(),
  };
}

export function getTopicReply(topicId: string, config: ClinicConfig, lang: Lang): BotReply {
  const treatment = getTreatmentById(topicId);
  if (treatment) return buildTreatmentReply(treatment, lang);

  const morning = `${format12Hour(config.morningStart)} – ${format12Hour(config.morningEnd)}`;
  const evening = `${format12Hour(config.eveningStart)} – ${format12Hour(config.eveningEnd)}`;

  switch (topicId) {
    case 'timing-fee':
      return {
        title: lang === 'en' ? 'OPD Timings & Consultation Fee' : lang === 'hi' ? 'OPD समय व परामर्श फीस' : 'OPD સમય અને ફી',
        text:
          lang === 'en'
            ? `Our clinic consultation fee is ₹${config.fee}. Please call before visiting on Sundays or public holidays.`
            : lang === 'hi'
              ? `क्लिनिक की परामर्श फीस ₹${config.fee} है। रविवार या सार्वजनिक अवकाश पर आने से पहले फ़ोन करके पुष्टि कर लें।`
              : `ક્લિનિકની કન્સલ્ટેશન ફી ₹${config.fee} છે. રવિવાર કે જાહેર રજાના દિવસે આવતા પહેલા ફોન કરીને સમય જાણી લેવો.`,
        bullets: [
          lang === 'en' ? `Morning OPD: ${morning}` : lang === 'hi' ? `सुबह OPD: ${morning}` : `સવારે OPD: ${morning}`,
          lang === 'en' ? `Evening OPD: ${evening}` : lang === 'hi' ? `शाम OPD: ${evening}` : `સાંજે OPD: ${evening}`,
          lang === 'en' ? `Phone: ${config.primaryPhone} / ${config.secondaryPhone}` : lang === 'hi' ? `फ़ोन: ${config.primaryPhone} / ${config.secondaryPhone}` : `ફોન: ${config.primaryPhone} / ${config.secondaryPhone}`,
        ],
        bookTopic: '',
        showCall: true,
        whatsappText:
          lang === 'en'
            ? 'Namaste, I want to confirm OPD timing for visiting Sunshine Ayurveda Clinic.'
            : 'નમસ્તે, મને સનશાઇન આયુર્વેદા ક્લિનિકના OPD સમયની માહિતી જોઈએ છે.',
        followUps: ['address', 'doctors', 'booking'],
      };

    case 'doctors':
      return {
        title: lang === 'en' ? 'Our Ayurvedic Physicians' : lang === 'hi' ? 'हमारे आयुर्वेद चिकित्सक' : 'અમારા આયુર્વેદ ચિકિત્સકો',
        text:
          lang === 'en'
            ? 'Consult experienced BAMS (GAU) physicians in Gujarati, Hindi, and English.'
            : lang === 'hi'
              ? 'गुजराती, हिन्दी और अंग्रेज़ी में अनुभवी BAMS (GAU) चिकित्सकों से परामर्श लें।'
              : 'ગુજરાતી, હિન્દી અને અંગ્રેજીમાં અનુભવી BAMS (GAU) ડૉક્ટરોની સલાહ ઉપલબ્ધ છે.',
        bullets: DOCTORS.map(
          (doc) => `${pickText(doc.name, lang)} (${doc.degree}, ${doc.registration}) — ${pickText(doc.specialty, lang)}`
        ),
        bookTopic: '',
        whatsappText: 'નમસ્તે, મારે ડૉક્ટર સાથે કન્સલ્ટેશન માટે સમય જોઈએ છે.',
        followUps: ['nadi', 'timing-fee', 'booking'],
      };

    case 'address':
      return {
        title: lang === 'en' ? 'Clinic Address & Directions' : lang === 'hi' ? 'क्लिनिक का पता और नक्शा' : 'ક્લિનિકનું સરનામું અને લોકેશન',
        text: config.addressEn,
        bullets: [
          lang === 'en' ? `Morning: ${morning} · Evening: ${evening}` : `સવારે: ${morning} · સાંજે: ${evening}`,
          lang === 'en' ? `Call: ${config.primaryPhone}` : `ફોન: ${config.primaryPhone}`,
        ],
        showMap: true,
        showCall: true,
        whatsappText: 'નમસ્તે, મને સનશાઇન આયુર્વેદા ક્લિનિકનું લોકેશન મોકલશો?',
        followUps: ['timing-fee', 'booking'],
      };

    case 'nadi':
      return {
        title: lang === 'en' ? 'Nadi Parikshan (Pulse Analysis)' : lang === 'hi' ? 'नाड़ी परीक्षण' : 'નાડી પરીક્ષણ',
        text:
          lang === 'en'
            ? 'Traditional Ayurvedic pulse analysis helps understand your body constitution (Vata, Pitta, Kapha) and identify the root imbalance behind recurring concerns.'
            : lang === 'hi'
              ? 'पारंपरिक नाड़ी परीक्षण से आपकी प्रकृति (वात, पित्त, कफ) और बार-बार होने वाली समस्याओं के मूल कारण को समझने में मदद मिलती है।'
              : 'પરંપરાગત નાડી પરીક્ષણ દ્વારા તમારા શરીરની પ્રકૃતિ (વાત, પિત્ત, કફ) અને તકલીફના મૂળ કારણને સમજવામાં મદદ મળે છે.',
        bullets: [
          lang === 'en' ? 'Helps tailor diet, daily routine, and herbal guidance' : lang === 'hi' ? 'आहार, दिनचर्या और औषधि चयन में सहायक' : 'આહાર, દિનચર્યા અને યોગ્ય ઔષધ નક્કી કરવામાં મદદરૂપ',
          lang === 'en' ? `OPD Consultation Fee: ₹${config.fee}` : lang === 'hi' ? `परामर्श फीस: ₹${config.fee}` : `કન્સલ્ટેશન ફી: ₹${config.fee}`,
        ],
        bookTopic: lang === 'en' ? 'Nadi Parikshan' : lang === 'hi' ? 'नाड़ी परीक्षण' : 'નાડી પરીક્ષણ',
        whatsappText: 'નમસ્તે, મારે નાડી પરીક્ષણ માટે એપોઇન્ટમેન્ટ જોઈએ છે.',
        followUps: ['timing-fee', 'doctors', 'booking'],
      };

    case 'booking':
      return {
        title: lang === 'en' ? 'Book Your Appointment' : lang === 'hi' ? 'अपॉइंटमेंट बुक करें' : 'એપોઇન્ટમેન્ટ બુક કરો',
        text:
          lang === 'en'
            ? 'You can choose your preferred doctor and date right on this website in under a minute, or message us on WhatsApp. Our clinic team will confirm your exact time.'
            : lang === 'hi'
              ? 'आप इसी वेबसाइट पर अपना पसंदीदा डॉक्टर और तारीख चुनकर तुरंत बुकिंग कर सकते हैं, या WhatsApp पर संदेश भेज सकते हैं। क्लिनिक टीम आपका सटीक समय कन्फर्म करेगी।'
              : 'તમે આ વેબસાઇટ પરથી જ તમારા પસંદગીના ડૉક્ટર અને તારીખ પસંદ કરીને તરત બુક કરી શકો છો, અથવા WhatsApp કરી શકો છો. ક્લિનિક ટીમ તમારો ચોક્કસ સમય કન્ફર્મ કરશે.',
        bookTopic: '',
        showCall: true,
        whatsappText: 'નમસ્તે, મારે સનશાઇન આયુર્વેદા ક્લિનિકમાં એપોઇન્ટમેન્ટ બુક કરવી છે.',
        followUps: ['timing-fee', 'address', 'doctors'],
      };

    case 'contact':
      return {
        title: lang === 'en' ? 'Contact Sunshine Ayurveda' : lang === 'hi' ? 'संपर्क जानकारी' : 'સંપર્ક માહિતી',
        text:
          lang === 'en'
            ? `Call us on ${config.primaryPhone} or ${config.secondaryPhone}, or chat directly on WhatsApp.`
            : lang === 'hi'
              ? `हमें ${config.primaryPhone} या ${config.secondaryPhone} पर कॉल करें या सीधे WhatsApp करें।`
              : `અમને ${config.primaryPhone} અથવા ${config.secondaryPhone} પર કૉલ કરો અથવા સીધું WhatsApp કરો.`,
        showCall: true,
        showMap: true,
        whatsappText: 'નમસ્તે, સનશાઇન આયુર્વેદા ક્લિનિકમાં મુલાકાત માટે માહિતી જોઈએ છે.',
        followUps: ['timing-fee', 'booking', 'address'],
      };

    default:
      return buildFallbackReply(lang);
  }
}

function buildFallbackReply(lang: Lang): BotReply {
  return {
    text:
      lang === 'en'
        ? 'I can share Ayurvedic guidance on common concerns like acidity, constipation, piles, joint pain, skin & hair, PCOD/PCOS, weight care, diabetes, and migraine/stomach concerns — plus clinic timings, fee, and booking. Tap a topic below or chat with us on WhatsApp.'
        : lang === 'hi'
          ? 'मैं एसिडिटी, कब्ज, बवासीर, जोड़ों का दर्द, त्वचा-बाल, PCOD/PCOS, वजन, डायबिटीज़ और माइग्रेन/पेट की समस्याओं के साथ-साथ समय, फीस व बुकिंग की जानकारी दे सकता हूँ। नीचे से विकल्प चुनें या WhatsApp पर बात करें।'
          : 'હું એસિડિટી, કબજિયાત, હરસ-મસા, સાંધાનો દુખાવો, ત્વચા-વાળ, PCOD/PCOS, વજન, ડાયાબિટીસ અને માઈગ્રેન/પેટની સમસ્યાઓ વિશે આયુર્વેદિક માર્ગદર્શન તેમજ સમય, ફી અને બુકિંગની માહિતી આપી શકું છું. નીચેથી વિષય પસંદ કરો અથવા WhatsApp કરો.',
    whatsappText: 'નમસ્તે, મારી તકલીફ વિશે સનશાઇન આયુર્વેદામાં માર્ગદર્શન જોઈએ છે.',
    followUps: PRIMARY_QUICK_PROMPTS.slice(0, 6).map((p) => p.id),
  };
}

export function getReplyForUserMessage(rawInput: string, config: ClinicConfig, lang: Lang): BotReply {
  const input = rawInput.toLowerCase().trim();
  if (!input) return buildFallbackReply(lang);

  // 1. Urgent safety / red-flag symptoms check FIRST
  if (EMERGENCY_KEYWORDS.some((kw) => containsKeyword(input, kw))) {
    return {
      title: lang === 'en' ? 'Please Seek Urgent Medical Care' : lang === 'hi' ? 'तुरंत चिकित्सा सहायता लें' : 'તાત્કાલિક ડૉક્ટરની સલાહ લો',
      isEmergency: true,
      text:
        lang === 'en'
          ? 'These symptoms may need immediate medical evaluation. Please visit the nearest emergency hospital right away instead of relying on home tips.'
          : lang === 'hi'
            ? 'इन लक्षणों के लिए तुरंत चिकित्सा जांच आवश्यक हो सकती है। कृपया घरेलू उपायों पर निर्भर रहने के बजाय नज़दीकी अस्पताल में संपर्क करें।'
            : 'આ લક્ષણો માટે તાત્કાલિક તબીબી તપાસ જરૂરી હોઈ શકે છે. કૃપા કરીને ઘરેલુ ઉપાય કરવાને બદલે તરત નજીકની હોસ્પિટલમાં બતાવો.',
      showCall: true,
      whatsappText: 'નમસ્તે, મને તાત્કાલિક આરોગ્ય માર્ગદર્શન જોઈએ છે.',
    };
  }

  // 2. Score all knowledge topics so the most specific match wins
  let bestId = '';
  let bestScore = 0;
  for (const topic of TOPIC_KEYWORDS) {
    let score = 0;
    for (const kw of topic.words) {
      if (containsKeyword(input, kw)) {
        // Multi-word or longer exact phrases score slightly higher
        score += kw.includes(' ') ? 3 : kw.length >= 6 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = topic.id;
    }
  }

  if (bestId && bestScore > 0) {
    return getTopicReply(bestId, config, lang);
  }

  // 3. Greetings
  if (GREETING_WORDS.some((w) => containsKeyword(input, w))) {
    return {
      text:
        lang === 'en'
          ? 'Namaste! Welcome to Sunshine Ayurveda Clinic. How can Sunshine help you today? Tell me your symptom or pick a topic below.'
          : lang === 'hi'
            ? 'नमस्ते! सनशाइन आयुर्वेदा क्लिनिक में आपका स्वागत है। Sunshine आपकी क्या मदद कर सकता है? अपनी समस्या लिखें या नीचे से चुनें।'
            : 'નમસ્તે! સનશાઇન આયુર્વેદા ક્લિનિકમાં આપનું સ્વાગત છે. Sunshine આપને કેવી રીતે મદદ કરી શકે? તમારી તકલીફ લખો અથવા નીચેથી વિષય પસંદ કરો.',
      followUps: PRIMARY_QUICK_PROMPTS.map((p) => p.id),
    };
  }

  // 4. Thanks / goodbye
  if (THANKS_WORDS.some((w) => containsKeyword(input, w))) {
    return {
      text:
        lang === 'en'
          ? 'You are most welcome! Wishing you good health. Feel free to ask anytime or book a consultation with our doctors.'
          : lang === 'hi'
            ? 'आपका बहुत-बहुत धन्यवाद! आपके उत्तम स्वास्थ्य की कामना करते हैं। कभी भी पूछें या डॉक्टर से अपॉइंटमेंट बुक करें।'
            : 'આપનો ખૂબ ખૂબ આભાર! આપનું સ્વાસ્થ્ય ઉત્તમ રહે તેવી શુભેચ્છા. જ્યારે પણ જરૂર હોય ત્યારે પૂછો અથવા એપોઇન્ટમેન્ટ બુક કરો.',
      bookTopic: '',
      followUps: ['timing-fee', 'address'],
    };
  }

  // 5. Fallback
  return buildFallbackReply(lang);
}

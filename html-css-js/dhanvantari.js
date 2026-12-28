/* Dhanvantari — Rule-Based Ayurvedic Assistant for Sunshine Ayurveda Clinic (GitHub Pages Edition) */
(() => {
  'use strict';

  const TREATMENTS_LIST = typeof TREATMENTS !== 'undefined' ? TREATMENTS : [];
  const DOCTORS_LIST = typeof DOCTORS !== 'undefined' ? DOCTORS : [];
  const BASE_CONFIG = typeof DEFAULT_CLINIC_CONFIG !== 'undefined' ? DEFAULT_CLINIC_CONFIG : {};
  if (!TREATMENTS_LIST.length && !DOCTORS_LIST.length) return;

  const BOT_NAME = { gu: 'Sunshine', en: 'Sunshine', hi: 'Sunshine' };
  const BOT_SUBTITLE = { gu: 'આયુર્વેદિક માર્ગદર્શક', en: 'Ayurvedic Guide', hi: 'आयुर्वेदिक मार्गदर्शक' };

  const PRIMARY_PROMPTS = ['acidity', 'constipation', 'piles', 'joint-pain', 'skin-hair', 'pcod', 'weight', 'timing-fee'];

  const PROMPT_LABELS = {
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
    'chest pain', 'heart attack', 'heart pain', 'chhati ma dukhavo', 'chhati dukhe',
    'छाती में दर्द', 'છાતીમાં દુખાવો', 'breathless', 'cant breathe', "can't breathe",
    'difficulty breathing', 'shvas', 'શ્વાસ', 'सांस', 'unconscious', 'fainted', 'behosh',
    'બેભાન', 'बेहोश', 'heavy bleeding', 'severe bleeding', 'lohi vadhare', 'emergency',
    'ઇમરજન્સી', 'इमरजेंसी', 'stroke', 'paralysis', 'lakvo', 'લકવો', 'लकवा', 'poison', 'suicide',
  ];

  const TOPIC_KEYWORDS = [
    { id: 'piles', words: ['piles', 'fissure', 'fistula', 'hemorrhoid', 'haemorrhoid', 'haras', 'masa', 'bavasir', 'bawasir', 'bhagandar', 'shilas', 'lohi', 'હરસ', 'મસા', 'ભગંદર', 'ફિશર', 'બવાસીર', 'बवासीर', 'मस्से', 'फिशर', 'भगंदर'] },
    { id: 'acidity', words: ['acidity', 'acid', 'gas', 'heartburn', 'reflux', 'gerd', 'indigestion', 'pitta', 'balatara', 'baltara', 'odkar', 'afero', 'apacho', 'pet baltara', 'chhati baltara', 'khata odkar', 'ulti', 'એસિડિટી', 'ગેસ', 'પિત્ત', 'બળતરા', 'ઓડકાર', 'આફરો', 'અપચો', 'ઉલટી', 'एसिडिटी', 'गैस', 'पित्त', 'जलन', 'खट्टी डकार', 'अपच', 'उल्टी'] },
    { id: 'constipation', words: ['constipation', 'constipated', 'kabjiyat', 'kabjiat', 'kabj', 'kabaj', 'pet saaf', 'pet saf', 'pet dukh', 'stomach', 'bloating', 'bowel', 'digestion', 'digestive', 'pachan', 'stool', 'કબજિયાત', 'કબજીયાત', 'પેટ', 'પાચન', 'મળ', 'कब्ज', 'पेट', 'पाचन', 'अफारा'] },
    { id: 'pcod', words: ['pcod', 'pcos', 'period', 'periods', 'menstrual', 'irregular', 'masik', 'hormone', 'hormonal', 'ovary', 'cyst', 'women', 'stri rog', 'leucorrhea', 'white discharge', 'fertility', 'pregnancy', 'માસિક', 'સ્ત્રી રોગ', 'હોર્મોન', 'मासिक', 'पीरियड', 'स्त्री रोग', 'हार्मोन'] },
    { id: 'joint-pain', words: ['joint', 'knee', 'back pain', 'backache', 'neck pain', 'shoulder', 'sciatica', 'arthritis', 'sandha', 'sandhava', 'ghutan', 'gothan', 'kamar', 'gardan', 'va', 'vaat', 'vata', 'body pain', 'leg pain', 'hand pain', 'nerve', 'dukhavo', 'dard', 'stiffness', 'સાંધા', 'ઘૂંટણ', 'કમર', 'ગરદન', 'સાયટિકા', 'વા', 'દુખાવો', 'કળતર', 'હાથ-પગ', 'નસ', 'जोड़ों', 'घुटने', 'कमर', 'गर्दन', 'साइटिका', 'दर्द', 'जकड़न', 'गठिया'] },
    { id: 'skin-hair', words: ['skin', 'hair', 'hairfall', 'hair fall', 'dandruff', 'acne', 'pimple', 'pimples', 'rash', 'rashes', 'itch', 'itching', 'allergy', 'urticaria', 'hives', 'eczema', 'psoriasis', 'khajwal', 'khanjwal', 'kheel', 'khil', 'shilos', 'shilosh', 'sheetpitta', 'vaal', 'val', 'khodo', 'safed vaal', 'chamdi', 'tvacha', 'ત્વચા', 'ચામડી', 'વાળ', 'ખીલ', 'ખોડો', 'ખંજવાળ', 'એલર્જી', 'શીળોસ', 'શીળસ', 'દાદર', 'त्वचा', 'बाल', 'मुंहासे', 'रूसी', 'खुजली', 'एलर्जी', 'शीतपित्त'] },
    { id: 'weight', words: ['weight', 'fat', 'obesity', 'motapa', 'slim', 'bmi', 'belly', 'charbi', 'vajan', 'wajan', 'diet', 'lose weight', 'weight loss', 'weight gain', 'વજન', 'ચરબી', 'મેદસ્વિતા', 'જાડાપણું', 'वजन', 'मोटापा', 'चर्बी', 'डाइट'] },
    { id: 'diabetes', words: ['diabetes', 'diabetic', 'sugar', 'blood sugar', 'hba1c', 'glucose', 'madhuprameh', 'prameh', 'madhumeh', 'insulin', 'ડાયાબિટીસ', 'શુગર', 'મધુપ્રમેહ', 'डायबिटीज', 'डायबिटीज़', 'शुगर', 'मधुमेह'] },
    { id: 'other-problems', words: ['migraine', 'headache', 'head pain', 'matha', 'mathano', 'ardhshishi', 'sleep', 'insomnia', 'sleepless', 'ungh', 'ungha', 'neend', 'nind', 'stress', 'anxiety', 'tanav', 'tension', 'anidra', 'માઈગ્રેન', 'માથાનો', 'માથું', 'ઊંઘ', 'અનિદ્રા', 'તણાવ', 'माइग्रेन', 'सिरदर्द', 'नींद', 'अनिद्रा', 'तनाव'] },
    { id: 'timing-fee', words: ['fee', 'fees', 'price', 'cost', 'charge', 'charges', 'rate', 'rupee', 'rupees', 'rupiya', 'paisa', 'ketla', 'ketli', 'time', 'timing', 'timings', 'hours', 'open', 'close', 'opd', 'samay', 'sunday', 'holiday', 'kyare', 'ફી', 'ફીસ', 'ચાર્જ', 'પૈસા', 'સમય', 'ટાઈમ', 'ટાઇમ', 'ટાઈમિંગ', 'ખુલ્લું', 'રવિવાર', 'फीस', 'चार्ज', 'समय', 'टाइमिंग', 'कब खुला', 'रविवार'] },
    { id: 'doctors', words: ['doctor', 'doctors', 'dr', 'vaidya', 'chandrika', 'feni', 'ladumor', 'mavani', 'lady doctor', 'female doctor', 'mahila doctor', 'bams', 'qualification', 'who is', 'ડૉક્ટર', 'ડોક્ટર', 'વૈદ્ય', 'ચંદ્રિકા', 'ફેની', 'મહિલા ડોક્ટર', 'डॉक्टर', 'वैद्य', 'चंद्रिका', 'फेनी'] },
    { id: 'address', words: ['address', 'location', 'map', 'maps', 'direction', 'directions', 'where', 'kya', 'kaha', 'surat', 'sarthana', 'jakatnaka', 'prime shoppers', 'rajpat', 'infinity', 'clinic kaha', 'clinic kya', 'એડ્રેસ', 'સરનામું', 'લોકેશન', 'ક્યાં', 'સરથાણા', 'સુરત', 'નકશો', 'पता', 'एड्रेस', 'लोकेशन', 'कहां', 'सरथाणा', 'सूरत'] },
    { id: 'nadi', words: ['nadi', 'pulse', 'parikshan', 'pariksha', 'prakriti', 'dosha', 'vata', 'kapha', 'free nadi', 'નાડી', 'પરીક્ષણ', 'પ્રકૃતિ', 'દોષ', 'नाड़ी', 'परीक्षण', 'प्रकृति'] },
    { id: 'booking', words: ['book', 'booking', 'appointment', 'slot', 'visit', 'consult', 'consultation', 'online consult', 'video call', 'register', 'token', 'એપોઇન્ટમેન્ટ', 'બુક', 'બુકિંગ', 'મુલાકાત', 'अपॉइंटमेंट', 'बुक', 'बुकिंग', 'परामर्श'] },
    { id: 'contact', words: ['contact', 'phone', 'mobile', 'call', 'number', 'whatsapp', 'wa', 'sampark', 'helpline', 'ફોન', 'નંબર', 'કૉલ', 'સંપર્ક', 'વોટ્સએપ', 'फ़ोन', 'नंबर', 'कॉल', 'संपर्क'] },
  ];

  const GREETINGS = ['hi', 'hii', 'hello', 'hey', 'namaste', 'namaskar', 'kem cho', 'kem chho', 'good morning', 'good evening', 'good afternoon', 'jay shri krishna', 'jsk', 'ram ram', 'નમસ્તે', 'કેમ છો', 'હેલો', 'नमस्ते', 'हेलो'];
  const THANKS = ['thank', 'thanks', 'thank you', 'thankyou', 'aabhar', 'abhar', 'dhanyavad', 'dhanyawad', 'shukriya', 'bye', 'goodbye', 'આભાર', 'ધન્યવાદ', 'धन्यवाद', 'शुक्रिया'];

  const SVG = {
    leaf: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/></svg>',
    leafLg: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/></svg>',
    close: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    reset: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    send: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>',
    cal: '<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>',
    wa: '<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
    phone: '<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    pin: '<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
    alert: '<svg class="h-4 w-4 shrink-0 text-[#9c2a10]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
    ext: '<svg class="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
  };

  let botOpen = false;
  let botLang = document.documentElement.lang || 'gu';
  let botConfig = { ...DEFAULT_CLINIC_CONFIG };
  let messages = [];
  let rootEl = null;
  let botHistoryToken = null;
  let botInitialHash = '';
  let botClosedByPop = false;

  const readModalToken = (st) =>
    st && typeof st === 'object' && typeof st.__sunshineModal === 'string'
      ? st.__sunshineModal
      : undefined;

  function setBotOpen(nextOpen) {
    const next = Boolean(nextOpen);
    if (next === botOpen) return;
    botOpen = next;
    if (botOpen && !botHistoryToken) {
      const token = `sunshine-bot-${Date.now()}`;
      const base =
        window.history.state && typeof window.history.state === 'object'
          ? window.history.state
          : {};
      botHistoryToken = token;
      botInitialHash = window.location.hash;
      botClosedByPop = false;
      window.history.pushState({ ...base, __sunshineModal: token }, '');
    } else if (!botOpen && botHistoryToken) {
      const prevToken = botHistoryToken;
      const prevHash = botInitialHash;
      const wasPop = botClosedByPop;
      botHistoryToken = null;
      botClosedByPop = false;
      if (!wasPop) {
        window.setTimeout(() => {
          if (
            window.location.hash === prevHash &&
            readModalToken(window.history.state) === prevToken
          ) {
            window.history.back();
          }
        }, 0);
      }
    }
    renderBot();
  }

  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const pick = (obj, l) => (obj ? obj[l] || obj.gu || obj.en || '' : '');

  const fmt12 = (hhmm) => {
    const [hStr, mStr] = String(hhmm || '00:00').split(':');
    const h = Number(hStr);
    const suffix = h >= 12 ? 'PM' : 'AM';
    return `${h % 12 || 12}:${mStr || '00'} ${suffix}`;
  };

  function isAdminRoute() {
    const h = (window.location.hash || '').replace(/\/+$/, '').toLowerCase();
    const p = (window.location.pathname || '').replace(/\/+$/, '').toLowerCase();
    return h === '#/admin' || h === '#admin' || p.endsWith('/admin');
  }

  function hasKw(input, kw) {
    const n = kw.toLowerCase().trim();
    if (!n) return false;
    if (/^[a-z0-9]+$/.test(n) && n.length <= 4) {
      const e = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(?:^|[^a-z0-9])${e}(?:$|[^a-z0-9])`, 'i').test(input);
    }
    return input.includes(n);
  }

  function welcomeMsg(l) {
    const text =
      l === 'en'
        ? 'Namaste! I am Sunshine, your Ayurvedic guide at Sunshine Ayurveda Clinic. Tell me your health concern or tap a topic below.'
        : l === 'hi'
          ? 'नमस्ते! मैं Sunshine हूँ, सनशाइन आयुर्वेदा क्लिनिक का आपका आयुर्वेदिक मार्गदर्शक। अपनी समस्या लिखें या नीचे दिए विकल्प चुनें।'
          : 'નમસ્તે! હું Sunshine છું, સનશાઇન આયુર્વેદા ક્લિનિકનો તમારો આયુર્વેદિક માર્ગદર્શક. તમારી તકલીફ લખો અથવા નીચેથી વિષય પસંદ કરો.';
    return { id: 'welcome', sender: 'bot', reply: { text, followUps: PRIMARY_PROMPTS } };
  }

  function disclaimer(l) {
    if (l === 'en') return 'Note: This is general Ayurvedic guidance, not a medical diagnosis. Please consult our doctor for a personalized plan.';
    if (l === 'hi') return 'नोट: यह सामान्य आयुर्वेदिक मार्गदर्शन है, अंतिम चिकित्सा निदान नहीं। व्यक्तिगत उपचार के लिए डॉक्टर से परामर्श लें।';
    return 'નોંધ: આ સામાન્ય આયુર્વેદિક માર્ગદર્શન છે, અંતિમ નિદાન નથી. વ્યક્તિગત દવા અને પ્લાન માટે ડૉક્ટરની સલાહ લો.';
  }

  function fallbackReply(l) {
    return {
      text:
        l === 'en'
          ? 'I can share Ayurvedic guidance on acidity, constipation, piles, joint pain, skin & hair, PCOD/PCOS, weight care, diabetes, and migraine/stomach concerns — plus clinic timings, fee, and booking. Tap a topic below or chat on WhatsApp.'
          : l === 'hi'
            ? 'मैं एसिडिटी, कब्ज, बवासीर, जोड़ों का दर्द, त्वचा-बाल, PCOD/PCOS, वजन, डायबिटीज़ और माइग्रेन/पेट की समस्याओं के साथ-साथ समय, फीस व बुकिंग की जानकारी दे सकता हूँ। नीचे से विकल्प चुनें या WhatsApp करें।'
            : 'હું એસિડિટી, કબજિયાત, હરસ-મસા, સાંધાનો દુખાવો, ત્વચા-વાળ, PCOD/PCOS, વજન, ડાયાબિટીસ અને માઈગ્રેન/પેટની સમસ્યાઓ વિશે આયુર્વેદિક માર્ગદર્શન તેમજ સમય, ફી અને બુકિંગની માહિતી આપી શકું છું. નીચેથી વિષય પસંદ કરો અથવા WhatsApp કરો.',
      whatsappText: 'નમસ્તે, મારી તકલીફ વિશે સનશાઇન આયુર્વેદામાં માર્ગદર્શન જોઈએ છે.',
      followUps: PRIMARY_PROMPTS.slice(0, 6),
    };
  }

  function topicReply(id) {
    const l = botLang;
    const tr = TREATMENTS.find((item) => item.id === id);
    if (tr) {
      const title = pick(tr.title, l);
      const relatedMap = {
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
        text: `${pick(tr.shortDesc, l)} ${pick(tr.durationNote, l)}`,
        bullets: [pick(tr.doshaNote, l), ...(tr.careApproach || []).slice(0, 2).map((c) => pick(c, l))],
        prefer: (tr.dietTips?.prefer || []).map((d) => pick(d, l)),
        avoid: (tr.dietTips?.avoid || []).map((d) => pick(d, l)),
        note: disclaimer(l),
        bookTopic: title,
        whatsappText:
          l === 'en'
            ? `Namaste, I would like Ayurvedic consultation for ${title} at Sunshine Ayurveda Clinic.`
            : l === 'hi'
              ? `नमस्ते, मुझे ${title} के लिए सनशाइन आयुर्वेदा क्लिनिक में परामर्श चाहिए।`
              : `નમસ્તે, મને ${title} ની તકલીફ માટે સનશાઇન આયુર્વેદા ક્લિનિકમાં સલાહ જોઈએ છે.`,
        followUps: relatedMap[tr.id] || ['timing-fee', 'booking'],
      };
    }

    const c = botConfig;
    const morning = `${fmt12(c.morningStart)} – ${fmt12(c.morningEnd)}`;
    const evening = `${fmt12(c.eveningStart)} – ${fmt12(c.eveningEnd)}`;

    if (id === 'timing-fee') {
      return {
        title: l === 'en' ? 'OPD Timings & Consultation Fee' : l === 'hi' ? 'OPD समय व परामर्श फीस' : 'OPD સમય અને ફી',
        text:
          l === 'en'
            ? `Our clinic consultation fee is ₹${c.fee}. Please call before visiting on Sundays or public holidays.`
            : l === 'hi'
              ? `क्लिनिक की परामर्श फीस ₹${c.fee} है। रविवार या सार्वजनिक अवकाश पर आने से पहले फ़ोन करके पुष्टि कर लें।`
              : `ક્લિનિકની કન્સલ્ટેશન ફી ₹${c.fee} છે. રવિવાર કે જાહેર રજાના દિવસે આવતા પહેલા ફોન કરીને સમય જાણી લેવો.`,
        bullets: [
          l === 'en' ? `Morning OPD: ${morning}` : l === 'hi' ? `सुबह OPD: ${morning}` : `સવારે OPD: ${morning}`,
          l === 'en' ? `Evening OPD: ${evening}` : l === 'hi' ? `शाम OPD: ${evening}` : `સાંજે OPD: ${evening}`,
          l === 'en' ? `Phone: ${c.primaryPhone} / ${c.secondaryPhone}` : `ફોન: ${c.primaryPhone} / ${c.secondaryPhone}`,
        ],
        bookTopic: '',
        showCall: true,
        whatsappText: 'નમસ્તે, મને સનશાઇન આયુર્વેદા ક્લિનિકના OPD સમયની માહિતી જોઈએ છે.',
        followUps: ['address', 'doctors', 'booking'],
      };
    }
    if (id === 'doctors') {
      return {
        title: l === 'en' ? 'Our Ayurvedic Physicians' : l === 'hi' ? 'हमारे आयुर्वेद चिकित्सक' : 'અમારા આયુર્વેદ ચિકિત્સકો',
        text:
          l === 'en'
            ? 'Consult experienced BAMS (GAU) physicians in Gujarati, Hindi, and English.'
            : l === 'hi'
              ? 'गुजराती, हिन्दी और अंग्रेज़ी में अनुभवी BAMS (GAU) चिकित्सकों से परामर्श लें।'
              : 'ગુજરાતી, હિન્દી અને અંગ્રેજીમાં અનુભવી BAMS (GAU) ડૉક્ટરોની સલાહ ઉપલબ્ધ છે.',
        bullets: DOCTORS.map((d) => `${pick(d.name, l)} (${d.degree}, ${d.registration}) — ${pick(d.specialty, l)}`),
        bookTopic: '',
        whatsappText: 'નમસ્તે, મારે ડૉક્ટર સાથે કન્સલ્ટેશન માટે સમય જોઈએ છે.',
        followUps: ['nadi', 'timing-fee', 'booking'],
      };
    }
    if (id === 'address') {
      return {
        title: l === 'en' ? 'Clinic Address & Directions' : l === 'hi' ? 'क्लिनिक का पता और नक्शा' : 'ક્લિનિકનું સરનામું અને લોકેશન',
        text: c.addressEn,
        bullets: [`${l === 'en' ? 'Morning' : 'સવારે'}: ${morning} · ${l === 'en' ? 'Evening' : 'સાંજે'}: ${evening}`, `${l === 'en' ? 'Call' : 'ફોન'}: ${c.primaryPhone}`],
        showMap: true,
        showCall: true,
        whatsappText: 'નમસ્તે, મને સનશાઇન આયુર્વેદા ક્લિનિકનું લોકેશન મોકલશો?',
        followUps: ['timing-fee', 'booking'],
      };
    }
    if (id === 'nadi') {
      return {
        title: l === 'en' ? 'Nadi Parikshan (Pulse Analysis)' : l === 'hi' ? 'नाड़ी परीक्षण' : 'નાડી પરીક્ષણ',
        text:
          l === 'en'
            ? 'Traditional Ayurvedic pulse analysis helps understand your constitution (Vata, Pitta, Kapha) and identify root imbalances.'
            : l === 'hi'
              ? 'पारंपरिक नाड़ी परीक्षण से आपकी प्रकृति (वात, पित्त, कफ) और समस्या के मूल कारण को समझने में मदद मिलती है।'
              : 'પરંપરાગત નાડી પરીક્ષણ દ્વારા તમારા શરીરની પ્રકૃતિ (વાત, પિત્ત, કફ) અને તકલીફના મૂળ કારણને સમજવામાં મદદ મળે છે.',
        bullets: [
          l === 'en' ? 'Helps tailor diet, daily routine, and herbal guidance' : 'આહાર, દિનચર્યા અને યોગ્ય ઔષધ નક્કી કરવામાં મદદરૂપ',
          l === 'en' ? `OPD Consultation Fee: ₹${c.fee}` : `કન્સલ્ટેશન ફી: ₹${c.fee}`,
        ],
        bookTopic: l === 'en' ? 'Nadi Parikshan' : l === 'hi' ? 'नाड़ी परीक्षण' : 'નાડી પરીક્ષણ',
        whatsappText: 'નમસ્તે, મારે નાડી પરીક્ષણ માટે એપોઇન્ટમેન્ટ જોઈએ છે.',
        followUps: ['timing-fee', 'doctors', 'booking'],
      };
    }
    if (id === 'booking') {
      return {
        title: l === 'en' ? 'Book Your Appointment' : l === 'hi' ? 'अपॉइंटमेंट बुक करें' : 'એપોઇન્ટમેન્ટ બુક કરો',
        text:
          l === 'en'
            ? 'Choose your preferred doctor and date right on this website, or message us on WhatsApp. Our clinic team will confirm your exact time.'
            : l === 'hi'
              ? 'इसी वेबसाइट पर अपना पसंदीदा डॉक्टर और तारीख चुनकर तुरंत बुकिंग करें, या WhatsApp करें। क्लिनिक टीम आपका सटीक समय कन्फर्म करेगी।'
              : 'આ વેબસાઇટ પરથી જ તમારા પસંદગીના ડૉક્ટર અને તારીખ પસંદ કરીને તરત બુક કરો, અથવા WhatsApp કરો. ક્લિનિક ટીમ તમારો ચોક્કસ સમય કન્ફર્મ કરશે.',
        bookTopic: '',
        showCall: true,
        whatsappText: 'નમસ્તે, મારે સનશાઇન આયુર્વેદા ક્લિનિકમાં એપોઇન્ટમેન્ટ બુક કરવી છે.',
        followUps: ['timing-fee', 'address', 'doctors'],
      };
    }
    if (id === 'contact') {
      return {
        title: l === 'en' ? 'Contact Sunshine Ayurveda' : l === 'hi' ? 'संपर्क जानकारी' : 'સંપર્ક માહિતી',
        text:
          l === 'en'
            ? `Call us on ${c.primaryPhone} or ${c.secondaryPhone}, or chat directly on WhatsApp.`
            : l === 'hi'
              ? `हमें ${c.primaryPhone} या ${c.secondaryPhone} पर कॉल करें या सीधे WhatsApp करें।`
              : `અમને ${c.primaryPhone} અથવા ${c.secondaryPhone} પર કૉલ કરો અથવા સીધું WhatsApp કરો.`,
        showCall: true,
        showMap: true,
        whatsappText: 'નમસ્તે, સનશાઇન આયુર્વેદા ક્લિનિકમાં મુલાકાત માટે માહિતી જોઈએ છે.',
        followUps: ['timing-fee', 'booking', 'address'],
      };
    }
    return fallbackReply(l);
  }

  function matchMessage(raw) {
    const l = botLang;
    const input = String(raw || '').toLowerCase().trim();
    if (!input) return fallbackReply(l);

    if (EMERGENCY_KEYWORDS.some((kw) => hasKw(input, kw))) {
      return {
        title: l === 'en' ? 'Please Seek Urgent Medical Care' : l === 'hi' ? 'तुरंत चिकित्सा सहायता लें' : 'તાત્કાલિક ડૉક્ટરની સલાહ લો',
        isEmergency: true,
        text:
          l === 'en'
            ? 'These symptoms may need immediate medical evaluation. Please visit the nearest emergency hospital right away instead of relying on home tips.'
            : l === 'hi'
              ? 'इन लक्षणों के लिए तुरंत चिकित्सा जांच आवश्यक हो सकती है। कृपया घरेलू उपायों पर निर्भर रहने के बजाय नज़दीकी अस्पताल में संपर्क करें।'
              : 'આ લક્ષણો માટે તાત્કાલિક તબીબી તપાસ જરૂરી હોઈ શકે છે. કૃપા કરીને ઘરેલુ ઉપાય કરવાને બદલે તરત નજીકની હોસ્પિટલમાં બતાવો.',
        showCall: true,
        whatsappText: 'નમસ્તે, મને તાત્કાલિક આરોગ્ય માર્ગદર્શન જોઈએ છે.',
      };
    }

    let bestId = '';
    let bestScore = 0;
    for (const topic of TOPIC_KEYWORDS) {
      let score = 0;
      for (const kw of topic.words) {
        if (hasKw(input, kw)) score += kw.includes(' ') ? 3 : kw.length >= 6 ? 2 : 1;
      }
      if (score > bestScore) {
        bestScore = score;
        bestId = topic.id;
      }
    }
    if (bestId && bestScore > 0) return topicReply(bestId);

    if (GREETINGS.some((w) => hasKw(input, w))) {
      return {
        text:
          l === 'en'
            ? 'Namaste! Welcome to Sunshine Ayurveda Clinic. How can Sunshine help you today?'
            : l === 'hi'
              ? 'नमस्ते! सनशाइन आयुर्वेदा क्लिनिक में आपका स्वागत है। Sunshine आपकी क्या मदद कर सकता है?'
              : 'નમસ્તે! સનશાઇન આયુર્વેદા ક્લિનિકમાં આપનું સ્વાગત છે. Sunshine આપને કેવી રીતે મદદ કરી શકે?',
        followUps: PRIMARY_PROMPTS,
      };
    }
    if (THANKS.some((w) => hasKw(input, w))) {
      return {
        text:
          l === 'en'
            ? 'You are most welcome! Wishing you good health. Feel free to ask anytime or book a visit.'
            : l === 'hi'
              ? 'आपका बहुत-बहुत धन्यवाद! आपके उत्तम स्वास्थ्य की कामना करते हैं।'
              : 'આપનો ખૂબ ખૂબ આભાર! આપનું સ્વાસ્થ્ય ઉત્તમ રહે તેવી શુભેચ્છા.',
        bookTopic: '',
        followUps: ['timing-fee', 'address'],
      };
    }
    return fallbackReply(l);
  }

  function waHref(text) {
    return `https://wa.me/91${botConfig.primaryPhone}?text=${encodeURIComponent(
      text || 'નમસ્તે, સનશાઇન આયુર્વેદા ક્લિનિકમાં મુલાકાત માટે માહિતી જોઈએ છે.'
    )}`;
  }

  function renderBot() {
    if (!rootEl) return;
    if (isAdminRoute()) {
      rootEl.innerHTML = '';
      return;
    }

    const l = botLang;
    if (!botOpen) {
      rootEl.innerHTML = `
        <button type="button" data-dhan="open" aria-label="${esc(l === 'en' ? 'Open Sunshine Ayurvedic Assistant' : l === 'hi' ? 'Sunshine आयुर्वेदिक सहायक खोलें' : 'Sunshine આયુર્વેદિક માર્ગદર્શક ખોલો')}" class="dhan-launcher gap-2 rounded-2xl border border-[#e3d2ab] bg-[#103e32] px-3.5 py-2.5 text-sm font-semibold text-white shadow-lg transition-transform duration-150 hover:scale-[1.03] hover:bg-[#155340] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a95512] md:px-4">
          <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#e5cfa0] text-[#103e32]">${SVG.leaf}</span>
          <span class="whitespace-nowrap leading-[1.45]">${esc(BOT_NAME[l] || BOT_NAME.gu)}</span>
        </button>
      `;
      return;
    }

    const msgHtml = messages
      .map((m) => {
        if (m.sender === 'user') {
          return `<div class="flex justify-end"><div class="max-w-[82%] rounded-2xl rounded-br-sm bg-[#155340] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-white">${esc(m.text)}</div></div>`;
        }
        const r = m.reply || {};
        const bullets = r.bullets?.length
          ? `<ul class="mt-2 space-y-1 border-t border-[#efe7d5] pt-2 text-[12.5px] text-[#355246]">${r.bullets.map((b) => `<li class="flex gap-1.5"><span class="mt-[2px] text-[#8c440e]" aria-hidden="true">•</span><span>${esc(b)}</span></li>`).join('')}</ul>`
          : '';
        const diet = r.prefer?.length
          ? `<div class="mt-2.5 space-y-1 border-t border-[#efe7d5] pt-2 text-[12.5px]"><p class="font-semibold text-[#155340]">${l === 'en' ? 'Helpful foods:' : l === 'hi' ? 'लाभदायक आहार:' : 'શું લેવું:'} <span class="font-normal text-[#355246]">${esc(r.prefer.join(', '))}</span></p>${r.avoid?.length ? `<p class="font-semibold text-[#8c440e]">${l === 'en' ? 'Try to avoid:' : l === 'hi' ? 'परहेज करें:' : 'શું ટાળવું:'} <span class="font-normal text-[#4f3b2e]">${esc(r.avoid.join(', '))}</span></p>` : ''}</div>`
          : '';
        const note = r.note
          ? `<p class="mt-2.5 border-t border-[#efe7d5] pt-2 text-[11px] leading-snug text-[#5a7165]">${esc(r.note)}</p>`
          : '';
        const actions =
          r.bookTopic !== undefined || r.whatsappText || r.showCall || r.showMap
            ? `<div class="mt-3 flex flex-wrap gap-1.5">
                ${r.bookTopic !== undefined ? `<button type="button" data-dhan="book" data-topic="${esc(r.bookTopic)}" class="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#155340] px-2.5 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#103e32] whitespace-nowrap">${SVG.cal} ${l === 'en' ? 'Book Visit' : l === 'hi' ? 'बुक करें' : 'બુક કરો'}</button>` : ''}
                ${r.whatsappText ? `<a href="${waHref(r.whatsappText)}" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#c8dacb] bg-[#eef5ef] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#155340] transition-colors hover:bg-[#e1efe3] whitespace-nowrap">${SVG.wa} WhatsApp</a>` : ''}
                ${r.showCall ? `<a href="tel:+91${esc(botConfig.primaryPhone)}" class="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#d6ccb4] bg-[#fffcf6] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#143f34] transition-colors hover:bg-[#f4efe2] whitespace-nowrap">${SVG.phone} ${l === 'en' ? 'Call' : l === 'hi' ? 'कॉल' : 'કૉલ'}</a>` : ''}
                ${r.showMap ? `<a href="${esc(botConfig.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#d6ccb4] bg-[#fffcf6] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#8c440e] transition-colors hover:bg-[#f8efe0] whitespace-nowrap">${SVG.pin} ${l === 'en' ? 'Maps' : l === 'hi' ? 'नक्शा' : 'નકશો'} ${SVG.ext}</a>` : ''}
              </div>`
            : '';
        const chips = r.followUps?.length
          ? `<div class="flex flex-wrap gap-1.5">${r.followUps
              .map((fid) => {
                const lbl = PROMPT_LABELS[fid]?.[l];
                return lbl ? `<button type="button" data-dhan="topic" data-id="${esc(fid)}" class="min-h-[34px] max-w-full rounded-lg border border-[#d9ceb5] bg-white px-2.5 py-1.5 text-left text-[12px] font-medium leading-[1.4] text-[#155340] transition-colors hover:border-[#155340] hover:bg-[#eef4eb]">${esc(lbl)}</button>` : '';
              })
              .join('')}</div>`
          : '';
        return `
          <div class="flex flex-col items-start gap-2">
            <div class="w-full max-w-[94%] rounded-2xl rounded-bl-sm border px-3.5 py-3 text-[13.5px] leading-relaxed ${r.isEmergency ? 'border-[#e5b3a7] bg-[#fdf0ec] text-[#6d200d]' : 'border-[#e3d9c3] bg-white text-[#143f34]'}">
              ${r.title ? `<p class="mb-1 flex items-center gap-1.5 font-display text-[14.5px] font-bold">${r.isEmergency ? SVG.alert : ''}<span>${esc(r.title)}</span></p>` : ''}
              <p>${esc(r.text || '')}</p>
              ${bullets}${diet}${note}${actions}
            </div>
            ${chips}
          </div>
        `;
      })
      .join('');

    rootEl.innerHTML = `
      <section role="dialog" aria-modal="false" aria-label="${esc(BOT_NAME[l] || BOT_NAME.gu)}" class="dhan-window modal-enter flex flex-col overflow-hidden rounded-2xl border border-[#d6ccb4] bg-[#fffcf6] text-[#143f34] shadow-2xl">
        <div class="flex shrink-0 items-center justify-between gap-2 border-b border-[#0d3329] bg-[#103e32] px-4 py-3 text-white">
          <div class="flex min-w-0 flex-1 items-center gap-2.5">
            <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e5cfa0] text-[#103e32]">${SVG.leafLg}</div>
            <div class="min-w-0 flex-1">
              <h2 class="dhan-title font-display text-base font-bold">${esc(BOT_NAME[l] || BOT_NAME.gu)}</h2>
              <p class="text-[11.5px] leading-[1.45] text-[#e5cfa0]">${esc(BOT_SUBTITLE[l] || BOT_SUBTITLE.gu)}</p>
            </div>
          </div>
          <div class="flex shrink-0 items-center gap-1">
            <button type="button" data-dhan="reset" title="${l === 'en' ? 'New chat' : 'નવી ચેટ'}" aria-label="Restart chat" class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white">${SVG.reset}</button>
            <button type="button" data-dhan="close" aria-label="Close Sunshine" class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white">${SVG.close}</button>
          </div>
        </div>
        <div id="dhan-messages" aria-live="polite" class="flex-1 space-y-3 overflow-y-auto bg-[#faf6ec] px-3.5 py-3.5">${msgHtml}</div>
        <form id="dhan-form" class="flex shrink-0 items-center gap-2 border-t border-[#e3d9c3] bg-white px-3 py-2.5">
          <input id="dhan-input" type="text" placeholder="${esc(l === 'en' ? 'Type your problem (e.g. acidity, knee pain)...' : l === 'hi' ? 'अपनी समस्या लिखें (जैसे एसिडिटी, घुटने दर्द)...' : 'તમારી તકલીફ લખો (દા.ત. એસિડિટી, સાંધાનો દુખાવો)...')}" aria-label="Ask Sunshine" class="min-h-[42px] min-w-0 flex-1 rounded-xl border border-[#d6ccb4] bg-[#fbfaf6] px-3.5 text-[13.5px] text-[#143f34] placeholder:text-[#7a8f84] focus:border-[#155340] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#155340]/20" />
          <button type="submit" aria-label="Send message" class="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-[#155340] text-white transition-colors hover:bg-[#103e32]">${SVG.send}</button>
        </form>
      </section>
    `;

    const msgBox = document.getElementById('dhan-messages');
    if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;
    const form = document.getElementById('dhan-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = document.getElementById('dhan-input');
        const val = (inp?.value || '').trim();
        if (!val) return;
        messages.push({ id: `u-${Date.now()}`, sender: 'user', text: val });
        messages.push({ id: `b-${Date.now() + 1}`, sender: 'bot', reply: matchMessage(val) });
        renderBot();
        document.getElementById('dhan-input')?.focus();
      });
    }
  }

  function init() {
    rootEl = document.createElement('div');
    rootEl.id = 'dhanvantari-root';
    document.body.appendChild(rootEl);
    messages = [welcomeMsg(botLang)];

    rootEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-dhan]');
      if (!btn) return;
      const act = btn.getAttribute('data-dhan');
      if (act === 'open') {
        setBotOpen(true);
        setTimeout(() => document.getElementById('dhan-input')?.focus(), 120);
      } else if (act === 'close') {
        setBotOpen(false);
      } else if (act === 'reset') {
        messages = [welcomeMsg(botLang)];
        renderBot();
      } else if (act === 'topic') {
        const id = btn.getAttribute('data-id');
        const lbl = PROMPT_LABELS[id]?.[botLang] || id;
        messages.push({ id: `u-${Date.now()}`, sender: 'user', text: lbl });
        messages.push({ id: `b-${Date.now() + 1}`, sender: 'bot', reply: topicReply(id) });
        renderBot();
      } else if (act === 'book') {
        const topic = btn.getAttribute('data-topic') || '';
        setBotOpen(false);
        window.dispatchEvent(new CustomEvent('dhanvantari-book-topic', { detail: { topic } }));
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && botOpen) {
        setBotOpen(false);
      }
    });
    window.addEventListener('hashchange', renderBot);
    window.addEventListener('popstate', (e) => {
      if (botHistoryToken && readModalToken(e.state) !== botHistoryToken) {
        botClosedByPop = true;
        setBotOpen(false);
        return;
      }
      renderBot();
    });
    renderBot();
  }

  window.DhanvantariBot = {
    syncContext(nextLang, nextConfig) {
      let changed = false;
      if (nextLang && nextLang !== botLang) {
        botLang = nextLang;
        changed = true;
        if (messages.length === 1 && messages[0].id === 'welcome') {
          messages = [welcomeMsg(botLang)];
        }
      }
      if (nextConfig) {
        const keyFields = ['fee', 'morningStart', 'morningEnd', 'eveningStart', 'eveningEnd', 'primaryPhone', 'secondaryPhone', 'addressEn', 'mapsUrl'];
        for (const k of keyFields) {
          if (nextConfig[k] !== undefined && nextConfig[k] !== botConfig[k]) {
            changed = true;
            break;
          }
        }
        botConfig = { ...botConfig, ...nextConfig };
      }
      if (changed) renderBot();
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

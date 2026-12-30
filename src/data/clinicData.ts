import type {
  ClinicConfig,
  CustomFestivalTheme,
  DoctorProfile,
  DoshaKey,
  DoshaQuestion,
  FaqItem,
  FestivalThemeId,
  FestivalThemeMeta,
  GalleryPhoto,
  GuideVideo,
  Lang,
  LocalizedText,
  PatientReview,
  TreatmentGuide,
} from '../types';
import { sanitizeCustomTheme } from '../utils/customThemeHelper';

const publicAsset = (relativePath: string): string => {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${relativePath.replace(/^\/+/, '')}`;
};

import logoLight from '../assets/clinic/logo-light.webp';
import herbsHero from '../assets/clinic/herbs.webp';
import pulseImg from '../assets/clinic/pulse.webp';
import careSprite from '../assets/clinic/care.webp';
import diabetesCare from '../assets/clinic/diabetes-care.webp';
import acidityCare from '../assets/clinic/acidity-care.webp';
import chandrikaTeam from '../assets/clinic/chandrika-team.webp';
import feniTeam from '../assets/clinic/feni-team.webp';
import chandrikaCard from '../assets/clinic/chandrika-card.webp';
import feniCard from '../assets/clinic/feni-mavani-card.webp';
import festDiwaliHero from '../assets/images/fest_diwali_hero_1798459179701.jpg';
import festUttarayanHero from '../assets/images/fest_uttarayan_hero_1798459177136.jpg';
import festHoliHero from '../assets/images/fest_holi_hero_1798459178662.jpg';
import festNavratriHero from '../assets/images/fest_navratri_hero_1798459180397.jpg';
import festChristmasHero from '../assets/images/fest_christmas_hero_1798459181064.jpg';
import festJanmashtamiHero from '../assets/images/fest_janmashtami_hero_1798459182997.jpg';
import festNewYearHero from '../assets/images/fest_new_year_hero_1798456911575.jpg';
import festRakshabandhanHero from '../assets/images/fest_rakshabandhan_hero_1798456911512.jpg';

export const CLINIC_ASSETS = {
  logoLight,
  herbsHero,
  pulseImg,
  careSprite,
  diabetesCare,
  acidityCare,
  chandrikaTeam,
  feniTeam,
  chandrikaCard,
  feniCard,
};

export const FOUNDERS = ['Jayesh B. Dobariya', 'Vijay B. Dobariya'] as const;

export const DEFAULT_CLINIC_CONFIG: ClinicConfig = {
  clinicName: 'Sunshine Ayurveda Clinic',
  fee: 100,
  morningStart: '10:00',
  morningEnd: '12:30',
  eveningStart: '15:30',
  eveningEnd: '19:00',
  primaryPhone: '9537531791',
  secondaryPhone: '9429621753',
  addressEn:
    '3rd Floor, Prime Shoppers, Near Rajpat Party Plot, Opp. Infinity Baug, Sarthana Jakatnaka, Surat - 395013',
  mapsUrl: 'https://maps.app.goo.gl/mN8NNS1zcH54LvQd7',
  announcementEnabled: false,
  festivalTheme: 'default',
  festivalElements: true,
  metaPixelId: String(import.meta.env.VITE_META_PIXEL_ID || '1879683183730826')
    .replace(/\D/g, '')
    .slice(0, 22),
  metaDomainVerification: String(import.meta.env.VITE_META_DOMAIN_VERIFICATION || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 100),
  onesignalAppId: String(
    import.meta.env.VITE_ONESIGNAL_APP_ID || '9a40e950-a739-4312-a828-4ef440887bd3'
  ).trim(),
  pushPromptEnabled: true,
  pushRelayUrl: String(import.meta.env.VITE_PUSH_RELAY_URL || '').trim(),
  announcement: {
    gu: 'રવિવાર અને જાહેર રજાના દિવસે ક્લિનિકમાં આવતા પહેલા ફોન કરીને સમય જાણી લેવો.',
    en: 'Please call before visiting on Sundays or public holidays to confirm OPD timings.',
    hi: 'रविवार या सार्वजनिक अवकाश पर आने से पहले कृपया फ़ोन करके समय की पुष्टि कर लें।',
  },
};

export const DOCTORS: DoctorProfile[] = [
  {
    id: 'chandrika',
    displayName: 'Dr. Chandrika Ladumor',
    firstName: 'Dr. Chandrika',
    lastName: 'Ladumor',
    name: {
      gu: 'ડૉ. ચંદ્રિકા લાડુમોર',
      en: 'Dr. Chandrika Ladumor',
      hi: 'डॉ. चंद्रिका लाडुमोर',
    },
    degree: 'BAMS (GAU)',
    registration: 'Reg. GB I 21835',
    specialty: {
      gu: 'નાડી પરીક્ષણ, પાચન રોગ અને જીવનશૈલી માર્ગદર્શન',
      en: 'Nadi Parikshan, Digestive Disorders & Lifestyle Care',
      hi: 'नाड़ी परीक्षण, पाचन रोग एवं जीवनशैली मार्गदर्शन',
    },
    experience: {
      gu: 'અનુભવી આયુર્વેદ ચિકિત્સક',
      en: 'Experienced Ayurvedic Physician',
      hi: 'अनुभवी आयुर्वेद चिकित्सक',
    },
    languages: {
      gu: 'ગુજરાતી · હિન્દી · અંગ્રેજી',
      en: 'Gujarati · Hindi · English',
      hi: 'गुजराती · हिन्दी · अंग्रेज़ी',
    },
    teamPhoto: chandrikaTeam,
    cardPhoto: chandrikaCard,
    bio: {
      gu: 'દર્દીની પ્રકૃતિ, ઊંઘ, આહાર અને નાડી પરીક્ષણના આધારે મૂળ કારણ સમજીને વ્યક્તિગત આયુર્વેદિક સારવાર અને દિનચર્યા માર્ગદર્શન આપે છે.',
      en: 'Provides personalized Ayurvedic consultation and daily-routine guidance by identifying the root cause through Nadi Parikshan, sleep, diet, and constitution analysis.',
      hi: 'नाड़ी परीक्षण, नींद, आहार और प्रकृति विश्लेषण के माध्यम से रोग के मूल कारण को समझकर व्यक्तिगत आयुर्वेदिक उपचार और दिनचर्या मार्गदर्शन प्रदान करती हैं।',
    },
    focusAreas: [
      { gu: 'હરસ અને મસા', en: 'Piles & Fissure', hi: 'बवासीर एवं फिशर' },
      { gu: 'કબજિયાત અને એસિડિટી', en: 'Constipation & Acidity', hi: 'कब्ज एवं एसिडिटी' },
      { gu: 'વજન નિયંત્રણ', en: 'Weight Management', hi: 'वजन नियंत्रण' },
    ],
  },
  {
    id: 'feni',
    displayName: 'Dr. Feni Mavani',
    firstName: 'Dr. Feni',
    lastName: 'Mavani',
    name: {
      gu: 'ડૉ. ફેની માવાણી',
      en: 'Dr. Feni Mavani',
      hi: 'डॉ. फेनी मावाणी',
    },
    degree: 'BAMS (GAU)',
    registration: 'Reg. GB I 26026',
    specialty: {
      gu: 'સ્ત્રી રોગ (PCOD/PCOS), ત્વચા, વાળ અને સાંધાનો દુખાવો',
      en: "Women's Health (PCOD/PCOS), Skin, Hair & Joint Care",
      hi: 'स्त्री रोग (PCOD/PCOS), त्वचा, बाल एवं जोड़ों का दर्द',
    },
    experience: {
      gu: 'અનુભવી આયુર્વેદ ચિકિત્સક',
      en: 'Experienced Ayurvedic Physician',
      hi: 'अनुभवी आयुर्वेद चिकित्सक',
    },
    languages: {
      gu: 'ગુજરાતી · હિન્દી · અંગ્રેજી',
      en: 'Gujarati · Hindi · English',
      hi: 'गुजराती · हिन्दी · अंग्रेज़ी',
    },
    teamPhoto: feniTeam,
    cardPhoto: feniCard,
    bio: {
      gu: 'હોર્મોનલ સંતુલન, ત્વચા અને વાળની લાંબા ગાળાની તકલીફો તેમજ સાંધાના દુખાવા માટે સચોટ આહાર અને કુદરતી ઔષધિય સારવારમાં વિશેષ માર્ગદર્શન આપે છે.',
      en: 'Focuses on holistic herbal therapies and tailored nutrition for hormonal balance, persistent skin and hair concerns, and natural joint comfort.',
      hi: 'हार्मोनल संतुलन, त्वचा और बालों की दीर्घकालिक समस्याओं तथा जोड़ों के दर्द के लिए प्राकृतिक औषधियों और आहार द्वारा समग्र उपचार करती हैं।',
    },
    focusAreas: [
      { gu: 'PCOD / PCOS', en: 'PCOD / PCOS', hi: 'PCOD / PCOS' },
      { gu: 'ત્વચા અને વાળ', en: 'Skin & Hair Care', hi: 'त्वचा एवं बाल' },
      { gu: 'સાંધાનો દુખાવો', en: 'Joint Pain Care', hi: 'जोड़ों का दर्द' },
    ],
  },
];

export const TREATMENTS: TreatmentGuide[] = [
  {
    id: 'piles',
    title: {
      gu: 'હરસ અને મસા',
      en: 'Piles & Fissure',
      hi: 'बवासीर एवं मस्से',
    },
    shortDesc: {
      gu: 'પાચન સુધારીને મૂળમાંથી રાહત માટે સૌમ્ય આયુર્વેદિક ઉપચાર.',
      en: 'Gentle, root-cause Ayurvedic care focused on soothing relief and healthy digestion.',
      hi: 'पाचन को सुधारकर जड़ से राहत के लिए सौम्य आयुर्वेदिक उपचार।',
    },
    category: 'digestive',
    spriteIndex: 0,
    isCoreCard: true,
    doshaNote: {
      gu: 'સામાન્ય રીતે પિત્ત અને વાત દોષની અસંતુલન તેમજ કબજિયાત સાથે જોડાયેલ.',
      en: 'Often linked with Pitta–Vata imbalance and prolonged constipation.',
      hi: 'सामान्यतः पित्त एवं वात दोष के असंतुलन तथा कब्ज से संबंधित।',
    },
    symptoms: [
      { gu: 'બળતરા, દુખાવો કે ખંજવાળની ફરિયાદ', en: 'Burning, discomfort, or itching', hi: 'जलन, दर्द या खुजली की शिकायत' },
      { gu: 'મળત્યાગ સમયે કઠિનતા અથવા રક્તસ્ત્રાવ', en: 'Straining or occasional bleeding', hi: 'मलत्याग के समय कठिनाई या रक्तस्राव' },
      { gu: 'લાંબા સમયથી રહેતી કબજિયાત', en: 'Chronic constipation and heaviness', hi: 'लंबे समय से रहने वाली कब्ज' },
    ],
    careApproach: [
      { gu: 'પાચન અગ્નિને મજબૂત કરવા યોગ્ય ઔષધિય સલાહ', en: 'Digestive-fire balancing herbal recommendations', hi: 'पाचन अग्नि को संतुलित करने हेतु औषधीय मार्गदर्शन' },
      { gu: 'ઓપરેશન વગર શક્ય આરામદાયક માર્ગદર્શન (સ્થિતિ મુજબ)', en: 'Non-surgical conservative care plan assessed during visit', hi: 'स्थिति के अनुसार बिना सर्जरी सौम्य देखभाल योजना' },
      { gu: 'રોજિંદી બેઠક અને પાણી પીવાની આદતોમાં સુધારો', en: 'Daily posture, hydration, and bowel-habit coaching', hi: 'दैनिक बैठक, जल सेवन एवं आदतों में सुधार' },
    ],
    dietTips: {
      prefer: [
        { gu: 'તાજી છાશ, પપૈયું, દૂધી અને લીલા શાકભાજી', en: 'Fresh buttermilk, papaya, bottle gourd & greens', hi: 'ताज़ा छाछ, पपीता, लौकी एवं हरी सब्ज़ियाँ' },
        { gu: 'હૂંફાળું પાણી અને રેસાવાળો ખોરાક', en: 'Warm water and fiber-rich home meals', hi: 'गुनगुना पानी एवं फाइबर युक्त घर का भोजन' },
      ],
      avoid: [
        { gu: 'વધારે તીખું, તળેલું અને મેંદાવાળો ખોરાક', en: 'Excess spicy, deep-fried & refined flour foods', hi: 'अधिक तीखा, तला हुआ एवं मैदा युक्त भोजन' },
        { gu: 'રાત્રે મોડે સુધી જાગવું અને લાંબો સમય બેસવું', en: 'Late nights and prolonged uninterrupted sitting', hi: 'देर रात तक जागना एवं लगातार बैठना' },
      ],
    },
    durationNote: {
      gu: 'પ્રથમ તપાસ પછી સ્થિતિ મુજબ 3 થી 8 અઠવાડિયાની આહાર-ઔષધ યોજના નક્કી થાય છે.',
      en: 'Following consultation, a 3 to 8 week care plan is tailored to symptom stage.',
      hi: 'प्रथम जांच के बाद स्थिति अनुसार 3 से 8 सप्ताह की योजना बनाई जाती है।',
    },
  },
  {
    id: 'constipation',
    title: {
      gu: 'કબજિયાત',
      en: 'Constipation',
      hi: 'कब्ज एवं गैस',
    },
    shortDesc: {
      gu: 'ગેસ, એસિડિટી અને અનિયમિત પેટ સાફ થવાની સમસ્યામાં કુદરતી સુધારો.',
      en: 'Natural digestive correction for bloating, gas, acidity, and irregular bowel habits.',
      hi: 'गैस, एसिडिटी और अनियमित पेट साफ होने की समस्या में प्राकृतिक सुधार।',
    },
    category: 'digestive',
    spriteIndex: 1,
    isCoreCard: true,
    doshaNote: {
      gu: 'મુખ્યત્વે વાત દોષની વૃદ્ધિ અને અનિયમિત દિનચર્યાને કારણે થાય છે.',
      en: 'Primarily caused by aggravated Vata dosha and irregular meal timings.',
      hi: 'मुख्यतः वात दोष की वृद्धि एवं अनियमित दिनचर्या से होती है।',
    },
    symptoms: [
      { gu: 'પેટમાં ભારેપણું, ગેસ અને આફરો', en: 'Abdominal heaviness, gas, and bloating', hi: 'पेट में भारीपन, गैस और अफारा' },
      { gu: 'સવારે પેટ પૂર્ણપણે સાફ ન થવું', en: 'Incomplete morning bowel movement', hi: 'सुबह पेट पूरी तरह साफ न होना' },
      { gu: 'થાક, માથાનો દુખાવો અને ભૂખ ન લાગવી', en: 'Fatigue, dull headache, and poor appetite', hi: 'थकान, सिरदर्द एवं भूख कम लगना' },
    ],
    careApproach: [
      { gu: 'આદત ન પડે તેવી કુદરતી આયુર્વેદિક દવાઓ', en: 'Gentle, non-habit-forming Ayurvedic herbal support', hi: 'आदत न डालने वाली सौम्य आयुर्वेदिक औषधियाँ' },
      { gu: 'અગ્નિ અને કોષ્ઠ પરીક્ષણ મુજબ આહાર સમયપત્રક', en: 'Meal-timing schedule aligned to your digestive type', hi: 'पाचन प्रकार के अनुसार आहार समय-सारणी' },
      { gu: 'સવારની હળવી કસરત અને ઊંઘનું નિયમન', en: 'Simple morning movement and sleep-cycle guidance', hi: 'सुबह के हल्के व्यायाम एवं नींद का संतुलन' },
    ],
    dietTips: {
      prefer: [
        { gu: 'પલાળેલી કાળી દ્રાક્ષ, અંજીર અને ગરમ ગાયનું ઘી', en: 'Soaked black raisins, figs & warm A2 ghee', hi: 'भीगी काली किशमिश, अंजीर एवं गुनगुना घी' },
        { gu: 'નિયમિત સમયે સાદો ગરમ તાજો ખોરાક', en: 'Warm freshly cooked meals at fixed times', hi: 'नियत समय पर गरम, ताज़ा एवं सादा भोजन' },
      ],
      avoid: [
        { gu: 'ઠંડા પીણાં, વાસી ખોરાક અને વધારે ચા-કોફી', en: 'Cold drinks, stale leftovers & excess tea/coffee', hi: 'ठंडे पेय, बासी भोजन एवं अधिक चाय-कॉफ़ी' },
        { gu: 'સૂકા નાસ્તા અને રાત્રે ભારે ભોજન', en: 'Dry packaged snacks and heavy late dinners', hi: 'सूखे पैकेट स्नैक्स और देर रात भारी भोजन' },
      ],
    },
    durationNote: {
      gu: 'સામાન્ય રીતે 2 થી 6 અઠવાડિયામાં પાચન લયમાં સ્પષ્ટ સુધારો અનુભવાય છે.',
      en: 'Most patients notice steadier digestion within 2 to 6 weeks of routine care.',
      hi: 'सामान्यतः 2 से 6 सप्ताह में पाचन में स्पष्ट सुधार अनुभव होता है।',
    },
  },
  {
    id: 'pcod',
    title: {
      gu: 'PCOD / PCOS',
      en: 'PCOD / PCOS',
      hi: 'PCOD / PCOS',
    },
    shortDesc: {
      gu: 'માસિક અનિયમિતતા અને હોર્મોનલ સંતુલન માટે વ્યક્તિગત માર્ગદર્શન.',
      en: 'Personalized Ayurvedic support for cycle regularity and natural hormonal balance.',
      hi: 'अनियमित मासिक धर्म और हार्मोनल संतुलन के लिए व्यक्तिगत मार्गदर्शन।',
    },
    category: 'women',
    spriteIndex: 2,
    isCoreCard: true,
    doshaNote: {
      gu: 'કફ અને વાત દોષની અસંતુલન તેમજ મેટાબોલિક ધીમાપણા સાથે સંકળાયેલ.',
      en: 'Associated with Kapha–Vata imbalance and sluggish metabolic rhythm.',
      hi: 'कफ एवं वात दोष के असंतुलन तथा धीमे मेटाबोलिज़्म से जुड़ा होता है।',
    },
    symptoms: [
      { gu: 'અનિયમિત માસિક અથવા અતિશય દુખાવો', en: 'Delayed, irregular, or painful cycles', hi: 'अनियमित मासिक धर्म या अत्यधिक दर्द' },
      { gu: 'વજન વધવું, થાક અને મૂડમાં બદલાવ', en: 'Sudden weight gain, fatigue, and mood shifts', hi: 'वजन बढ़ना, थकान एवं मूड में बदलाव' },
      { gu: 'ચહેરા પર ખીલ અથવા વાળ ખરવાની તકલીફ', en: 'Acne breakouts or hair thinning', hi: 'चेहरे पर मुंहासे या बालों का झड़ना' },
    ],
    careApproach: [
      { gu: 'પ્રકૃતિ મુજબ હોર્મોન સંતુલન માટે ઔષધિય સારવાર', en: 'Constitution-based herbal care for endocrine balance', hi: 'प्रकृति अनुसार हार्मोनल संतुलन हेतु औषधीय उपचार' },
      { gu: 'માસિક ચક્રના તબક્કા મુજબ આહાર અને યોગ સલાહ', en: 'Cycle-aware nutrition, stress, and yoga guidance', hi: 'मासिक चक्र के अनुसार आहार, तनाव प्रबंधन एवं योग सलाह' },
      { gu: 'અગાઉના સોનોગ્રાફી/હોર્મોન રિપોર્ટનું વિગતવાર મૂલ્યાંકન', en: 'Detailed review of prior ultrasound and hormone reports', hi: 'पूर्व रिपोर्ट और सोनोग्राफी का विस्तृत मूल्यांकन' },
    ],
    dietTips: {
      prefer: [
        { gu: 'મગ, મેથી, તલ, તાજા ફળો અને હૂંફાળું પાણી', en: 'Moong lentils, fenugreek, sesame & seasonal fruits', hi: 'मूंग, मेथी, तिल, मौसमी फल एवं गुनगुना पानी' },
        { gu: 'રોજ 30–40 મિનિટ ચાલવું અને પ્રાણાયામ', en: 'Daily 30–40 min brisk walk and pranayama', hi: 'रोज़ 30–40 मिनट टहलना और प्राणायाम' },
      ],
      avoid: [
        { gu: 'ખાંડ, બેકરી પ્રોડક્ટ્સ અને વધારે દૂધની મીઠાઈઓ', en: 'Refined sugar, bakery goods & heavy sweets', hi: 'चीनी, बेकरी उत्पाद एवं भारी मिठाइयाँ' },
        { gu: 'દિવસે ઊંઘવું અને અનિયમિત સૂવાનો સમય', en: 'Daytime napping and erratic sleep hours', hi: 'दिन में सोना एवं अनियमित नींद' },
      ],
    },
    durationNote: {
      gu: 'સ્થાયી સંતુલન માટે સામાન્ય રીતે 3 થી 6 મહિનાના નિયમિત ફોલો-અપની સલાહ અપાય છે.',
      en: 'A 3 to 6 month guided follow-up schedule is usually recommended for steady balance.',
      hi: 'स्थायी संतुलन के लिए सामान्यतः 3 से 6 माह के नियमित फॉलो-अप की सलाह दी जाती है।',
    },
  },
  {
    id: 'joint-pain',
    title: {
      gu: 'સાંધા/સ્નાયુ ના દુખાવા',
      en: 'Joint Pain',
      hi: 'जोड़ों का दर्द',
    },
    shortDesc: {
      gu: 'ઘૂંટણ, કમર, ગરદન અને સાયટિકાના દુખાવામાં કુદરતી રાહત.',
      en: 'Targeted Ayurvedic care for knee, back, neck stiffness, and sciatic discomfort.',
      hi: 'घुटने, कमर, गर्दन और साइटिका के दर्द में प्राकृतिक राहत।',
    },
    category: 'pain',
    spriteIndex: 3,
    isCoreCard: true,
    doshaNote: {
      gu: 'વાત દોષ અને શરીરમાં જમા થયેલા આમ (ટોક્સિન્સ)ને કારણે જકડાહટ વધે છે.',
      en: 'Aggravated Vata and accumulated Ama (metabolic waste) contribute to stiffness.',
      hi: 'वात दोष और शरीर में जमा आम (टॉक्सिन्स) से जकड़न व दर्द बढ़ता है।',
    },
    symptoms: [
      { gu: 'સવારે ઉઠતી વખતે સાંધામાં જકડાહટ', en: 'Morning stiffness in knees, fingers, or back', hi: 'सुबह उठने पर जोड़ों में जकड़न' },
      { gu: 'દાદર ચડવા કે લાંબુ ચાલવામાં દુખાવો', en: 'Pain while climbing stairs or walking far', hi: 'सीढ़ियाँ चढ़ने या चलने में तकलीफ' },
      { gu: 'કમરથી પગ સુધી જતી કળતર કે ખાલી ચડવી', en: 'Radiating ache or numbness down the leg', hi: 'कमर से पैर तक जाने वाला दर्द या सुन्नपन' },
    ],
    careApproach: [
      { gu: 'આંતરિક શોથ (સોજો) ઘટાડતી આયુર્વેદિક સલાહ', en: 'Herbal support to calm inflammation and nourish tissues', hi: 'आंतरिक सूजन कम करने एवं पोषण हेतु आयुर्वेदिक सलाह' },
      { gu: 'હૂંફાળા ઔષધિય તેલથી માલિશ અને શેકનું માર્ગદર્શન', en: 'Home warm-oil abhyanga and gentle fomentation guide', hi: 'गुनगुने औषधीय तेल से मालिश एवं सिकाई मार्गदर्शन' },
      { gu: 'વજન અને દૈનિક હલનચલનનું સંતુલન', en: 'Joint-friendly mobility and weight-balance plan', hi: 'वजन संतुलन एवं हल्के व्यायाम की योजना' },
    ],
    dietTips: {
      prefer: [
        { gu: 'હળદર, સૂંઠ, લસણ, મેથી અને તલનું તેલ', en: 'Turmeric, dry ginger, garlic, fenugreek & sesame oil', hi: 'हल्दी, सोंठ, लहसुन, मेथी एवं तिल का तेल' },
        { gu: 'ગરમ સૂપ અને પચવામાં હળવો આહાર', en: 'Warm soups and easy-to-digest cooked food', hi: 'गर्म सूप एवं सुपाच्य पका हुआ भोजन' },
      ],
      avoid: [
        { gu: 'ઠંડો, વાસી, દહીં (રાત્રે) અને ખાટો ખોરાક', en: 'Cold leftovers, nighttime curd & very sour foods', hi: 'ठंडा, बासी, रात में दही एवं अधिक खट्टा भोजन' },
        { gu: 'વધુ સમય એસીમાં ઠંડી હવા સામે બેસવું', en: 'Direct cold AC draft on joints', hi: 'सीधी ठंडी हवा या एसी में देर तक बैठना' },
      ],
    },
    durationNote: {
      gu: 'દુખાવાની અવધિ મુજબ 4 થી 12 અઠવાડિયાની ક્રમશઃ સુધારણા યોજના.',
      en: 'Progressive 4 to 12 week care plan depending on chronicity.',
      hi: 'दर्द की अवधि के अनुसार 4 से 12 सप्ताह की क्रमिक सुधार योजना।',
    },
  },
  {
    id: 'skin-hair',
    title: {
      gu: 'ત્વચા અને વાળ',
      en: 'Skin & Hair',
      hi: 'त्वचा एवं बाल',
    },
    shortDesc: {
      gu: 'ખીલ, એલર્જી, વાળ ખરવા અને ખોડા માટે આંતરિક શુદ્ધિ આધારિત ઉપચાર.',
      en: 'Inside-out herbal balance for acne, allergies, hair fall, dandruff, and dull skin.',
      hi: 'मुंहासे, एलर्जी, बाल झड़ने और रूसी के लिए आंतरिक शुद्धि आधारित उपचार।',
    },
    category: 'lifestyle',
    spriteIndex: 4,
    isCoreCard: true,
    doshaNote: {
      gu: 'રક્ત અને પિત્ત દોષની અશુદ્ધિ, તણાવ અને અનિયમિત ઊંઘથી વધારે અસર થાય છે.',
      en: 'Influenced by Pitta imbalance, stress, digestion, and disturbed sleep.',
      hi: 'पित्त दोष, तनाव, पाचन और अनियमित नींद से त्वचा व बालों पर असर पड़ता है।',
    },
    symptoms: [
      { gu: 'વારંવાર થતા ખીલ, ડાઘ કે ત્વચાની ખંજવાળ', en: 'Recurring acne, blemishes, or itchy rashes', hi: 'बार-बार मुंहासे, दाग या त्वचा की खुजली' },
      { gu: 'વધુ પડતા વાળ ખરવા અને અકાળે સફેદ થવા', en: 'Excess hair fall and premature greying', hi: 'अधिक बाल झड़ना एवं असमय सफेद होना' },
      { gu: 'સૂકી ત્વચા અથવા ખોડાની સમસ્યા', en: 'Dryness, flaking, or stubborn dandruff', hi: 'रूखी त्वचा या जिद्दी रूसी' },
    ],
    careApproach: [
      { gu: 'રક્તશુદ્ધિ અને પાચન સુધારણા આધારિત દવાઓ', en: 'Internal blood-purifying and digestive-support regimen', hi: 'रक्तशुद्धि एवं पाचन सुधार आधारित औषधीय योजना' },
      { gu: 'પ્રકૃતિ અનુસાર હેર-ઓઇલ અને ફેસ-કેર રૂટીન', en: 'Prakriti-matched herbal oil and gentle care routine', hi: 'प्रकृति अनुसार हर्बल तेल एवं सौम्य देखभाल रूटीन' },
      { gu: 'તણાવ અને ઊંઘનું વ્યવસ્થાપન', en: 'Stress relief and restorative sleep rhythm', hi: 'तनाव प्रबंधन एवं गहरी नींद की दिनचर्या' },
    ],
    dietTips: {
      prefer: [
        { gu: 'આમળા, લીમડો, કાળી દ્રાક્ષ અને મોસમી ફળો', en: 'Amla, soaked raisins, cucumber & seasonal fruits', hi: 'आंवला, भीगी किशमिश, खीरा एवं मौसमी फल' },
        { gu: 'પૂરતું પાણી અને તાજી ઘરની રસોઈ', en: 'Adequate hydration and fresh home-cooked meals', hi: 'पर्याप्त पानी एवं ताज़ा घर का भोजन' },
      ],
      avoid: [
        { gu: 'દૂધ અને મીઠા વગરના ખારા ખોરાકનું મિશ્રણ', en: 'Incompatible food pairs like milk with salty snacks', hi: 'विरुद्ध आहार जैसे दूध के साथ नमकीन भोजन' },
        { gu: 'કેમિકલયુક્ત ભારે કોસ્મેટિક્સ અને તીખો ખોરાક', en: 'Harsh chemical products and excessive fried spice', hi: 'केमिकल युक्त उत्पाद एवं अधिक तीखा-तला भोजन' },
      ],
    },
    durationNote: {
      gu: 'ત્વચા અને વાળના કુદરતી ચક્ર મુજબ 6 થી 12 અઠવાડિયાની ધીરજપૂર્વક સારવાર.',
      en: 'Follows natural skin and hair renewal cycles over 6 to 12 weeks.',
      hi: 'त्वचा और बालों के प्राकृतिक चक्र के अनुसार 6 से 12 सप्ताह की देखभाल।',
    },
  },
  {
    id: 'weight',
    title: {
      gu: 'વજન નિયંત્રણ',
      en: 'Weight Management',
      hi: 'वजन नियंत्रण',
    },
    shortDesc: {
      gu: 'ક્રેશ ડાયેટ વગર સ્વસ્થ અને ટકાઉ રીતે વજન સંતુલિત કરવાની પદ્ધતિ.',
      en: 'Sustainable, healthy weight balance without harsh crash dieting or weakness.',
      hi: 'क्रैश डाइट के बिना स्वस्थ और स्थायी रूप से वजन संतुलित करने की पद्धति।',
    },
    category: 'lifestyle',
    spriteIndex: 5,
    isCoreCard: true,
    doshaNote: {
      gu: 'કફ દોષની વૃદ્ધિ અને ધીમા ચયાપચય (મંદાગ્નિ)ને સુધારવા પર ધ્યાન અપાય છે.',
      en: 'Focuses on improving sluggish metabolism (Mandagni) and Kapha balance.',
      hi: 'कफ दोष के संतुलन और धीमे मेटाबोलिज़्म (मंदाग्नि) को सुधारने पर ध्यान दिया जाता है।',
    },
    symptoms: [
      { gu: 'પેટ અને કમરની આસપાસ વધતી ચરબી', en: 'Stubborn abdominal or waist weight gain', hi: 'पेट एवं कमर के आसपास बढ़ती चर्बी' },
      { gu: 'હંમેશા સુસ્તી, આળસ અને ભારેપણું લાગવું', en: 'Daytime sluggishness, fatigue, and heaviness', hi: 'सुस्ती, आलस्य एवं शरीर में भारीपन' },
      { gu: 'વજન સાથે હોર્મોનલ કે PCOD ની તકલીફ', en: 'Weight shifts alongside hormonal or PCOD concerns', hi: 'वजन के साथ हार्मोनल या PCOD की शिकायत' },
    ],
    careApproach: [
      { gu: 'તમારી BMI અને પ્રકૃતિ મુજબ વ્યક્તિગત આહાર ચાર્ટ', en: 'BMI and Prakriti-aligned realistic meal chart', hi: 'BMI एवं प्रकृति अनुसार व्यावहारिक आहार चार्ट' },
      { gu: 'મેટાબોલિઝમ સુધારતી આયુર્વેદિક સલાહ', en: 'Herbal metabolic support without laxative dependency', hi: 'मेटाबोलिज़्म बढ़ाने हेतु सुरक्षित आयुर्वेदिक सलाह' },
      { gu: 'દર પખવાડિયે પ્રગતિ અને દિનચર્યાની સમીક્ષા', en: 'Bi-weekly progress check-ins and habit coaching', hi: 'पाक्षिक प्रगति समीक्षा एवं दिनचर्या मार्गदर्शन' },
    ],
    dietTips: {
      prefer: [
        { gu: 'સવારે હૂંફાળું પાણી, મગ, જવ અને લીલા શાકભાજી', en: 'Warm morning water, moong, barley & steamed greens', hi: 'सुबह गुनगुना पानी, मूंग, जौ एवं हरी सब्ज़ियाँ' },
        { gu: 'સાંજે સૂર્યાસ્ત આસપાસ હળવું ભોજન', en: 'Light early dinner before late evening', hi: 'शाम को हल्का और जल्दी भोजन' },
      ],
      avoid: [
        { gu: 'પેકેજ્ડ નાસ્તા, ઠંડા પીણાં અને વધારે ખાંડ', en: 'Packaged snacks, sugary drinks & refined desserts', hi: 'पैकेट स्नैक्स, मीठे पेय एवं अधिक चीनी' },
        { gu: 'જમ્યા પછી તરત જ સૂઈ જવું', en: 'Sleeping immediately after meals', hi: 'भोजन के तुरंत बाद सो जाना' },
      ],
    },
    durationNote: {
      gu: 'સુરક્ષિત અને ટકાઉ પરિણામ માટે માસિક લક્ષ્યાંક સાથે માર્ગદર્શન.',
      en: 'Monthly milestones focused on safe, steady, and lasting wellness.',
      hi: 'सुरक्षित और स्थायी परिणाम हेतु मासिक लक्ष्य के साथ मार्गदर्शन।',
    },
  },
  {
    id: 'diabetes',
    title: {
      gu: 'ડાયાબિટીસ માર્ગદર્શન',
      en: 'Diabetes Support',
      hi: 'मधुमेह (डायबिटीज़) सलाह',
    },
    shortDesc: {
      gu: 'શુગર નિયંત્રણ, આહાર અને દિનચર્યા માટે સહાયક આયુર્વેદિક સલાહ.',
      en: 'Complementary Ayurvedic lifestyle and diet guidance for healthy blood sugar.',
      hi: 'शुगर नियंत्रण, आहार एवं दिनचर्या के लिए सहायक आयुर्वेदिक मार्गदर्शन।',
    },
    category: 'lifestyle',
    image: diabetesCare,
    isCoreCard: true,
    doshaNote: {
      gu: 'પ્રમેહમાં કફ અને મેદ ધાતુના સંતુલન પર વિશેષ ભાર મુકાય છે.',
      en: 'Focuses on balancing Kapha and healthy metabolic utilization.',
      hi: 'प्रमेह में कफ और मेद धातु के संतुलन पर विशेष ध्यान दिया जाता है।',
    },
    symptoms: [
      { gu: 'વારંવાર તરસ લાગવી અથવા પેશાબ થવો', en: 'Frequent thirst or urination', hi: 'बार-बार प्यास लगना या पेशाब आना' },
      { gu: 'વગર કારણે થાક અને નબળાઈ અનુભવાવી', en: 'Unexplained fatigue or low stamina', hi: 'बिना कारण थकान और कमज़ोरी' },
    ],
    careApproach: [
      { gu: 'ચાલુ દવાઓ સાથે સુરક્ષિત સહાયક માર્ગદર્શન', en: 'Safe complementary guidance alongside prescribed care', hi: 'चल रही दवाओं के साथ सुरक्षित सहायक मार्गदर्शन' },
      { gu: 'HbA1c અને શુગર રિપોર્ટ આધારિત આહાર પ્લાન', en: 'Report-guided meal and exercise structuring', hi: 'रिपोर्ट आधारित आहार और व्यायाम योजना' },
    ],
    dietTips: {
      prefer: [
        { gu: 'કારેલા, મેથી, જાંબુ, જવ અને મગ', en: 'Bitter gourd, fenugreek, jamun, barley & moong', hi: 'करेला, मेथी, जामुन, जौ एवं मूंग' },
      ],
      avoid: [
        { gu: 'સફેદ ખાંડ, મેંદો અને વધુ પડતો ગળ્યો ખોરાક', en: 'Refined sugar, white flour & sweetened drinks', hi: 'सफेद चीनी, मैदा एवं मीठे पेय' },
      ],
    },
    durationNote: {
      gu: 'નિયમિત રિપોર્ટ ટ્રેકિંગ સાથે માસિક સમીક્ષા.',
      en: 'Monthly review alongside regular lab report tracking.',
      hi: 'नियमित रिपोर्ट ट्रैकिंग के साथ मासिक समीक्षा।',
    },
  },
  {
    id: 'acidity',
    title: {
      gu: 'ગેસ અને પેટની સમસ્યા',
      en: 'Acidity & Gas',
      hi: 'एसिडिटी एवं गैस',
    },
    shortDesc: {
      gu: 'છાતીમાં બળતરા, ખાટા ઓડકાર અને અપચાથી રાહત માટે સૌમ્ય ઉપાય.',
      en: 'Cooling Ayurvedic guidance for heartburn, sour belching, and indigestion.',
      hi: 'सीने में जलन, खट्टी डकार एवं अपच से राहत के लिए सौम्य उपाय।',
    },
    category: 'digestive',
    image: acidityCare,
    isCoreCard: false,
    doshaNote: {
      gu: 'પિત્ત દોષની વૃદ્ધિ અને તીખા-અનિયમિત આહારથી થાય છે.',
      en: 'Linked with excess Pitta and irregular, spicy eating habits.',
      hi: 'पित्त दोष की वृद्धि और अनियमित तीखे भोजन से उत्पन्न होती है।',
    },
    symptoms: [
      { gu: 'છાતી અને ગળામાં બળતરા થવી', en: 'Burning sensation in chest or throat', hi: 'सीने और गले में जलन होना' },
      { gu: 'ખાટા ઓડકાર અને ઊલટી જેવું લાગવું', en: 'Sour belching and queasiness after meals', hi: 'खट्टी डकार और मिचली जैसा लगना' },
    ],
    careApproach: [
      { gu: 'પિત્ત શાંત કરનાર સૌમ્ય ઔષધિય સલાહ', en: 'Cooling herbal support to soothe the stomach lining', hi: 'पित्त शांत करने हेतु सौम्य औषधीय सलाह' },
      { gu: 'લાંબો ઉપવાસ ટાળીને યોગ્ય ભોજન અંતર', en: 'Structured meal gaps to prevent acid spikes', hi: 'लम्बा उपवास टालकर सही भोजन अंतराल' },
    ],
    dietTips: {
      prefer: [
        { gu: 'મીઠાં ફળ, વરિયાળી, સાકર, દૂધી અને નાળિયેર પાણી', en: 'Fennel water, bottle gourd, sweet fruits & coconut water', hi: 'सौंफ, लौकी, मीठे फल एवं नारियल पानी' },
      ],
      avoid: [
        { gu: 'વધારે મરચું, આથાવાળો ખોરાક અને ખાલી પેટે ચા', en: 'Excess chili, fermented foods & empty-stomach tea', hi: 'अधिक मिर्च, खमीर युक्त भोजन एवं खाली पेट चाय' },
      ],
    },
    durationNote: {
      gu: 'સામાન્ય રીતે 2 થી 4 અઠવાડિયામાં બળતરામાં સારો ફેર પડે છે.',
      en: 'Heartburn and bloating generally calm within 2 to 4 weeks.',
      hi: 'सामान्यतः 2 से 4 सप्ताह में जलन में अच्छा लाभ मिलता है।',
    },
  },
  {
    id: 'other-problems',
    title: {
      gu: 'ઉપલબ્ધ સારવાર (અન્ય સમસ્યાઓ)',
      en: 'All Available Treatments',
      hi: 'उपलब्ध उपचार (अन्य समस्याएं)',
    },
    shortDesc: {
      gu: 'નિસંતાનપણું, માઈગ્રેન, ઊંઘની સમસ્યા, થાયરોઈડ, લિવર, કિડની, અસ્થમા, એલર્જી, BP, મુત્રની સમસ્યા સહિત કુલ 18 ઉપલબ્ધ સારવાર જુઓ.',
      en: 'View all 18 available Ayurvedic treatments including Infertility, Migraine, Sleep, Thyroid, Liver, Kidney, Asthma, Allergy, BP & Urinary care.',
      hi: 'निःसंतानता, माइग्रेन, नींद, थायराइड, लिवर, किडनी, अस्थमा, एलर्जी, BP एवं मूत्र समस्या सहित कुल 18 उपलब्ध उपचार देखें।',
    },
    category: 'core',
    isCoreCard: true,
    doshaNote: {
      gu: 'આયુર્વેદ અપનાવો, બીમારી હટાવો — પ્રકૃતિ અને મૂળ કારણ આધારિત વ્યક્તિગત આયુર્વેદિક સારવાર.',
      en: 'Embrace Ayurveda, Restore Wellness — personalized root-cause Ayurvedic care tailored to your Prakriti.',
      hi: 'आयुर्वेद अपनाएं, बीमारी हटाएं — प्रकृति और मूल कारण आधारित व्यक्तिगत आयुर्वेदिक उपचार।',
    },
    symptoms: [
      { gu: 'સાંધા-સ્નાયુની સમસ્યા, માઈગ્રેન અને માથાનો દુખાવો, ઊંઘની સમસ્યા', en: 'Joint & muscle problems, migraine & headache, sleep issues', hi: 'जोड़ों व मांसपेशियों की समस्या, माइग्रेन, सिरदर्द एवं नींद की समस्या' },
      { gu: 'ડાયાબિટીસ, થાયરોઈડ, રક્તચાપ (BP) અને વજન ઘટાડવું / વધારવું', en: 'Diabetes, thyroid, blood pressure (BP) & weight management', hi: 'डायबिटीज़, थायराइड, रक्तचाप (BP) एवं वजन घटाना / बढ़ाना' },
      { gu: 'સ્ત્રી રોગ અને નિસંતાનપણું', en: "Women's health disorders & infertility", hi: 'स्त्री रोग एवं निःसंतानता' },
      { gu: 'હરસ, મસા, કબજિયાત તથા એસિડિટી, ગેસ અને અપચો', en: 'Piles, fissure, constipation, acidity, gas & indigestion', hi: 'बवासीर, मस्से, कब्ज तथा एसिडिटी, गैस और अपच' },
      { gu: 'સ્કીન પ્રોબ્લેમ, હેર પ્રોબ્લેમ અને એલર્જી', en: 'Skin problems, hair problems & allergy', hi: 'स्किन प्रॉब्लम, हेयर प्रॉब्लम एवं एलर्जी' },
      { gu: 'લિવરની સમસ્યા, કિડનીની સમસ્યા, શ્વાસની તકલીફ (અસ્થમા) અને મુત્રની સમસ્યા', en: 'Liver, kidney, breathing/asthma & urinary problems', hi: 'लिवर, किडनी, श्वास (अस्थमा) एवं मूत्र की समस्या' },
    ],
    careApproach: [
      { gu: 'નાડી પરીક્ષણ અને પ્રકૃતિ મુજબ મૂળ કારણની તપાસ', en: 'Root-cause assessment via Nadi Parikshan and Prakriti analysis', hi: 'नाड़ी परीक्षण और प्रकृति अनुसार मूल कारण की जांच' },
      { gu: 'તમારી સમસ્યા અને રિપોર્ટ મુજબ સુરક્ષિત આયુર્વેદિક દવાઓ', en: 'Personalized, report-guided Ayurvedic care plans', hi: 'समस्या और रिपोर्ट अनुसार सुरक्षित आयुर्वेदिक उपचार योजना' },
      { gu: 'રોજિંદો આહાર (પથ્ય-અપથ્ય) અને દિનચર્યા માર્ગદર્શન', en: 'Practical Pathya–Apathya diet and daily routine guidance', hi: 'व्यावहारिक पथ्य-अपथ्य आहार एवं दिनचर्या मार्गदर्शन' },
    ],
    dietTips: {
      prefer: [
        { gu: 'ગરમ તાજો ઘરનો આહાર, મોસમી ફળ અને હૂંફાળું પાણી', en: 'Fresh warm home-cooked meals, seasonal fruits & warm water', hi: 'गरम ताज़ा घर का भोजन, मौसमी फल एवं गुनगुना पानी' },
      ],
      avoid: [
        { gu: 'અતિ તીખું-તળેલું, વાસી ખોરાક અને અનિયમિત ઊંઘ', en: 'Excess spicy/fried food, stale leftovers & irregular sleep', hi: 'अधिक तीखा-तला, बासी भोजन एवं अनियमित नींद' },
      ],
    },
    durationNote: {
      gu: 'સમસ્યાની સ્થિતિ મુજબ ડૉક્ટરની તપાસ પછી યોગ્ય સમયગાળો અને ફોલો-અપ નક્કી થાય છે.',
      en: 'Follow-up schedule and care duration are tailored after physician consultation.',
      hi: 'समस्या की स्थिति अनुसार चिकित्सक जांच के बाद उचित अवधि व फॉलो-अप तय होता है।',
    },
  },
];

export interface AvailableTreatmentItem {
  id: string;
  icon:
    | 'bone'
    | 'droplets'
    | 'scale'
    | 'flower2'
    | 'baby'
    | 'shieldCheck'
    | 'sparkles'
    | 'feather'
    | 'brain'
    | 'moon'
    | 'activity'
    | 'flaskConical'
    | 'pill'
    | 'wind'
    | 'flame'
    | 'alertCircle'
    | 'heartPulse'
    | 'waves';
  label: LocalizedText;
}

export const AVAILABLE_TREATMENTS_LIST: AvailableTreatmentItem[] = [
  {
    id: 'joint-muscle',
    icon: 'bone',
    label: {
      gu: 'સાંધા-સ્નાયુની સમસ્યા',
      en: 'Joint & Muscle Problems',
      hi: 'जोड़ों व मांसपेशियों की समस्या',
    },
  },
  {
    id: 'diabetes',
    icon: 'droplets',
    label: {
      gu: 'ડાયાબિટીસ',
      en: 'Diabetes',
      hi: 'डायबिटीज़ (मधुमेह)',
    },
  },
  {
    id: 'weight-balance',
    icon: 'scale',
    label: {
      gu: 'વજન ઘટાડવું / વધારવું',
      en: 'Weight Loss / Weight Gain',
      hi: 'वजन घटाना / बढ़ाना',
    },
  },
  {
    id: 'womens-health',
    icon: 'flower2',
    label: {
      gu: 'સ્ત્રી રોગ',
      en: "Women's Health",
      hi: 'स्त्री रोग',
    },
  },
  {
    id: 'infertility',
    icon: 'baby',
    label: {
      gu: 'નિસંતાનપણું',
      en: 'Infertility',
      hi: 'निःसंतानता',
    },
  },
  {
    id: 'piles-constipation',
    icon: 'shieldCheck',
    label: {
      gu: 'હરસ, મસા, કબજિયાત',
      en: 'Piles, Fissure & Constipation',
      hi: 'बवासीर, मस्से, कब्ज',
    },
  },
  {
    id: 'skin-problem',
    icon: 'sparkles',
    label: {
      gu: 'સ્કીન પ્રોબ્લેમ',
      en: 'Skin Problems',
      hi: 'स्किन प्रॉब्लम (त्वचा रोग)',
    },
  },
  {
    id: 'hair-problem',
    icon: 'feather',
    label: {
      gu: 'હેર પ્રોબ્લેમ',
      en: 'Hair Problems',
      hi: 'हेयर प्रॉब्लम (बालों की समस्या)',
    },
  },
  {
    id: 'migraine-headache',
    icon: 'brain',
    label: {
      gu: 'માઈગ્રેન અને માથાનો દુખાવો',
      en: 'Migraine & Headache',
      hi: 'माइग्रेन और सिरदर्द',
    },
  },
  {
    id: 'sleep-problem',
    icon: 'moon',
    label: {
      gu: 'ઊંઘની સમસ્યા',
      en: 'Sleep Problems',
      hi: 'नींद की समस्या',
    },
  },
  {
    id: 'thyroid',
    icon: 'activity',
    label: {
      gu: 'થાયરોઈડ',
      en: 'Thyroid',
      hi: 'थायराइड',
    },
  },
  {
    id: 'liver-problem',
    icon: 'flaskConical',
    label: {
      gu: 'લિવરની સમસ્યા',
      en: 'Liver Problems',
      hi: 'लिवर की समस्या',
    },
  },
  {
    id: 'kidney-problem',
    icon: 'pill',
    label: {
      gu: 'કિડનીની સમસ્યા',
      en: 'Kidney Problems',
      hi: 'किडनी की समस्या',
    },
  },
  {
    id: 'asthma-breathing',
    icon: 'wind',
    label: {
      gu: 'શ્વાસની તકલીફ (અસ્થમા)',
      en: 'Breathing Problems (Asthma)',
      hi: 'श्वास की तकलीफ़ (अस्थमा)',
    },
  },
  {
    id: 'acidity-gas-indigestion',
    icon: 'flame',
    label: {
      gu: 'એસિડિટી, ગેસ અને અપચો',
      en: 'Acidity, Gas & Indigestion',
      hi: 'एसिडिटी, गैस और अपच',
    },
  },
  {
    id: 'allergy',
    icon: 'alertCircle',
    label: {
      gu: 'એલર્જી',
      en: 'Allergy',
      hi: 'एलर्जी',
    },
  },
  {
    id: 'blood-pressure',
    icon: 'heartPulse',
    label: {
      gu: 'રક્તચાપ (BP)',
      en: 'Blood Pressure (BP)',
      hi: 'रक्तचाप (BP)',
    },
  },
  {
    id: 'urinary-problem',
    icon: 'waves',
    label: {
      gu: 'મુત્રની સમસ્યા',
      en: 'Urinary Problems',
      hi: 'मूत्र की समस्या',
    },
  },
];

export const GUIDE_VIDEOS: GuideVideo[] = [
  {
    id: 'g0',
    title: {
      gu: 'ગેસ, એસિડિટી, કબજિયાત અને ઊંઘમાં રાહત',
      en: 'Relief in Gas, Acidity & Sleeplessness',
      hi: 'गैस, एसिडिटी, कब्ज और नींद में सुधार',
    },
    summary: {
      gu: 'ડૉ. ચંદ્રિકાની સારવારના માત્ર 1 મહિનામાં ગેસ, કબજિયાત, એસિડિટી અને ઊંઘની તકલીફમાં ઘણો સુધારો.',
      en: 'Patient shares strong improvement in gas, acidity, constipation & sleep within 1 month with Dr. Chandrika.',
      hi: 'डॉ. चंद्रिका के उपचार से केवल 1 महीने में गैस, कब्ज और नींद की समस्या में बड़ा सुधार।',
    },
    duration: '0:15',
    poster: publicAsset('assets/aistudio/video-poster-1.webp'),
    videoUrl: publicAsset('assets/aistudio/WhatsApp_Video_2026-12-25_at_3.18.02_PM_6b1635ba.mp4'),
    relatedTopicId: 'constipation',
  },
  {
    id: 'g1',
    title: {
      gu: 'દુખાવો, ગેસ અને કફમાં આયુર્વેદિક રાહત',
      en: 'Pain, Bloating & Phlegm Relief',
      hi: 'दर्द, गैस और कफ में आयुर्वेदिक राहत',
    },
    summary: {
      gu: 'ડૉ. ફેનીની સલાહ અને દવાથી શરીરમાં હળવાશ તેમજ સાંધાના દુખાવા, ગેસ-કબજિયાત અને કફમાં રાહત.',
      en: 'Patient shares lighter body comfort and relief from body pain, gas, constipation & phlegm with Dr. Feni.',
      hi: 'डॉ. फेनी के मार्गदर्शन से शरीर में हल्कापन तथा दर्द, गैस, कब्ज और कफ में आराम।',
    },
    duration: '0:16',
    poster: publicAsset('assets/aistudio/video-poster-2.webp'),
    videoUrl: publicAsset('assets/aistudio/WhatsApp_Video_2026-12-25_at_3.18.07_PM_2b01a281.mp4'),
    relatedTopicId: 'joint-pain',
  },
  {
    id: 'g2',
    title: {
      gu: 'પિત્ત, એસિડિટી અને ઉલટીમાં 100% પરિણામ',
      en: 'Pitta, Acidity & Chronic Relief Story',
      hi: 'पित्त, एसिडिटी और उल्टी में बेहतरीन परिणाम',
    },
    summary: {
      gu: 'મનસાબેન વોરાએ અનેક હોસ્પિટલ પછી સનશાઇન આયુર્વેદામાંથી 1 મહિનામાં પિત્ત, ગેસ અને ઉલટીમાં શ્રેષ્ઠ રાહત મેળવી.',
      en: 'Mansaben Vora shares how 1 month of care relieved chronic acidity, chest burning & vomiting.',
      hi: 'मनसाबेन वोरा ने अनेक अस्पतालों के बाद 1 महीने में पित्त, गैस और उल्टी से पूर्ण राहत पाई।',
    },
    duration: '0:36',
    poster: publicAsset('assets/aistudio/video-poster-3.webp'),
    videoUrl: publicAsset('assets/aistudio/WhatsApp_Video_2026-12-25_at_3.18.08_PM_1b003c48.mp4'),
    relatedTopicId: 'constipation',
  },
  {
    id: 'g3',
    title: {
      gu: 'નિરાલીબેન — હરસ, એસિડિટી અને માથાનો દુખાવો',
      en: 'Niraliben — Piles, Acidity & Headache Care',
      hi: 'निरालीबेन — बवासीर, एसिडिटी और सिरदर्द',
    },
    summary: {
      gu: 'ફક્ત 1 મહિનાની આયુર્વેદિક દવાથી હરસ (શીલસ), એસિડિટી અને માથાના દુખાવામાં 60–70% રાહત.',
      en: 'Niraliben reports 60–70% improvement in piles, acidity, and recurring headaches within 1 month.',
      hi: 'केवल 1 महीने की दवा से बवासीर, एसिडिटी और सिरदर्द में 60–70% आराम।',
    },
    duration: '0:22',
    poster: publicAsset('assets/aistudio/video-poster-4.webp'),
    videoUrl: publicAsset('assets/aistudio/WhatsApp_Video_2026-12-25_at_3.18.15_PM_ac0b5379.mp4'),
    relatedTopicId: 'piles',
  },
  {
    id: 'g4',
    title: {
      gu: 'રમણિકભાઈ સાવલિયા — જૂની કબજિયાત અને વાંહો',
      en: 'Ramnikbhai — Chronic Constipation & Back Care',
      hi: 'रमणिकभाई — पुरानी कब्ज और कमर दर्द',
    },
    summary: {
      gu: 'વર્ષો જૂની કબજિયાત, કાનમાં રસી અને કમર પકડાવાની સમસ્યામાં સનશાઇન આયુર્વેદાથી નોંધપાત્ર રાહત.',
      en: 'Ramnikbhai Savaliya shares lasting relief from chronic constipation, ear discharge & back stiffness.',
      hi: 'रमणिकभाई सावलिया को पुरानी कब्ज, कान के मवाद और कमर जकड़न में काफी राहत मिली।',
    },
    duration: '0:18',
    poster: publicAsset('assets/aistudio/video-poster-5.webp'),
    videoUrl: publicAsset('assets/aistudio/WhatsApp_Video_2026-12-25_at_3.18.21_PM_17be4401.mp4'),
    relatedTopicId: 'constipation',
  },
  {
    id: 'g5',
    title: {
      gu: 'જસવંતીબેન — 2 વર્ષ જૂની પેટની તકલીફમાં રાહત',
      en: 'Jaswantiben — 2-Year Chronic Digestive Relief',
      hi: 'जसवंतीबेन — 2 साल पुरानी पेट की समस्या में आराम',
    },
    summary: {
      gu: '2 વર્ષ સુધી અનેક દવાઓ પછી સનશાઇન આયુર્વેદાની માત્ર 2 મહિનાની સારવારથી જસવંતીબેનને સંપૂર્ણ રાહત મળી.',
      en: 'After 2 years of trying multiple medicines without results, Jaswantiben recovered within 2 months of Ayurvedic care.',
      hi: '2 वर्षों तक कई दवाओं के बाद, सनशाइन आयुर्वेदा के 2 महीने के उपचार से जसवंतीबेन को बेहतरीन लाभ मिला।',
    },
    duration: '0:40',
    poster: publicAsset('assets/aistudio/video-poster-6.webp'),
    videoUrl: publicAsset('assets/aistudio/patient_review__4__72883dd3.mp4'),
    relatedTopicId: 'constipation',
    thumbPosition: 'center',
  },
  {
    id: 'g6',
    title: {
      gu: '3 મહિનાની સારવારથી 60% જેટલો ઝડપી સુધારો',
      en: '60% Recovery Within 3 Months of Treatment',
      hi: '3 महीने के उपचार से 60% तक बेहतरीन सुधार',
    },
    summary: {
      gu: 'દર્દી જણાવે છે કે સનશાઇન આયુર્વેદાની નિયમિત દવાથી 3 મહિનામાં 60% જેટલો અદ્ભુત ફાયદો થયો છે.',
      en: 'Patient shares steady 60% relief and comfort within 3 months of consistent Ayurvedic medicines at Sunshine Ayurveda.',
      hi: 'मरीज़ ने बताया कि सनशाइन आयुर्वेदा की 3 महीने की नियमित दवा से उन्हें लगभग 60% लाभ मिला है।',
    },
    duration: '0:10',
    poster: publicAsset('assets/aistudio/video-poster-7.webp'),
    videoUrl: publicAsset('assets/aistudio/patient_review__5__3454794e.mp4'),
    relatedTopicId: 'constipation',
    thumbPosition: 'center',
  },
  {
    id: 'g7',
    title: {
      gu: 'હાથ-પગનો દુખાવો, કમર, નસ દબાવી અને ઊંઘમાં રાહત',
      en: 'Joint Pain, Back Nerve Compression & Sleep Relief',
      hi: 'हाथ-पैर दर्द, कमर नस दबना और नींद में आराम',
    },
    summary: {
      gu: 'માત્ર 2 મહિનાની સારવારમાં હાથ-પગ અને કમરનો દુખાવો, નસ દબાવવી, પેટની બળતરા તથા ઊંઘમાં 50% થી વધુ રાહત.',
      en: 'Over 50% relief in hand/leg pain, lower back nerve compression, stomach burning, and sleep within 2 months of care.',
      hi: 'केवल 2 महीने के उपचार में कमर दर्द, नस दबना, पेट की जलन और नींद की समस्या में 50% से अधिक आराम।',
    },
    duration: '0:39',
    poster: publicAsset('assets/aistudio/video-poster-8.webp'),
    videoUrl: publicAsset('assets/aistudio/patient_review__8__e5690628.mp4'),
    relatedTopicId: 'joint-pain',
    thumbPosition: 'center',
  },
  {
    id: 'g8',
    title: {
      gu: 'તુષારભાઈ — 2 વર્ષ જૂના શીળોસ (એલર્જી) માં 100% રાહત',
      en: 'Tusharbhai — 100% Relief in 2-Year Chronic Urticaria',
      hi: 'तुषारभाई — 2 साल पुरानी शीतपित्त एलर्जी में 100% आराम',
    },
    summary: {
      gu: '2 વર્ષથી શીળોસની તકલીફ દવા બંધ કરતા ફરી થતી હતી; માત્ર 1 મહિનાની સારવારથી 100% સંપૂર્ણ રાહત મળી.',
      en: 'After 2 years of recurring hives whenever medicines stopped, Tusharbhai achieved 100% lasting relief in just 1 month.',
      hi: '2 वर्षों से दवा बंद करते ही लौट आने वाली एलर्जी में केवल 1 महीने के आयुर्वेदिक उपचार से 100% आराम मिला।',
    },
    duration: '0:36',
    poster: publicAsset('assets/aistudio/video-poster-9.webp'),
    videoUrl: publicAsset('assets/aistudio/patient_review__11__7f3ba7fe.mp4'),
    relatedTopicId: 'skin-allergy',
    thumbPosition: 'center',
  },
  {
    id: 'g9',
    title: {
      gu: 'જયશ્રીબેન — પેટની તકલીફ અને નબળાઈમાં 15 દિવસમાં સુધારો',
      en: 'Jayshreeben — Stomach & Weakness Relief in 15 Days',
      hi: 'जयश्रीबेन — पेट दर्द व कमजोरी में 15 दिनों में सुधार',
    },
    summary: {
      gu: 'અનેક ક્લિનિક અને રિપોર્ટ પછી સનશાઇન આયુર્વેદાની માત્ર 15 દિવસની દવાથી પેટની સમસ્યા અને ચક્કર-થાકમાં શ્રેષ્ઠ રાહત.',
      en: 'After multiple clinics and reports without relief, Jayshreeben experienced strong recovery in digestion & energy within 15 days.',
      hi: 'अनेक जांच और दवाओं के बाद, केवल 15 दिनों की आयुर्वेदिक दवा से पेट की समस्या और कमजोरी में बेहतरीन सुधार।',
    },
    duration: '1:14',
    poster: publicAsset('assets/aistudio/video-poster-10.webp'),
    videoUrl: publicAsset('assets/aistudio/patient_review__12__159f6aec.mp4'),
    relatedTopicId: 'constipation',
    thumbPosition: 'center',
  },
];

export const INITIAL_REVIEWS: PatientReview[] = [
  {
    id: 'seed-4',
    author: 'Ramesh Kakadiya',
    stars: 5,
    body: 'હરસ મસા કબજીયાત તકલીફ માં ખૂબ રાહત મળી હવે સારુ છે',
    topic: 'હરસ અને મસા',
    createdAt: 1797852420000,
    approved: true,
    verifiedByClinic: true,
    isSeeded: true,
  },
  {
    id: 'seed-2',
    author: 'Jayesh Patel',
    stars: 5,
    body: 'કબજીયાત માં ખૂબ સારું પરિણામ છે Thanks Sunshine Ayurveda',
    topic: 'કબજિયાત',
    createdAt: 1797760960000,
    approved: true,
    verifiedByClinic: true,
    isSeeded: true,
  },
  {
    id: 'seed-1',
    author: 'Rita Dobariya',
    stars: 5,
    body: 'વજન ઘટાડવા કન્સલ્ટ કરેલ ખૂબ સારું પરિણામ મળ્યું વજન ઘટવા સાથે બીજી તકલીફો પણ દૂર થઈ.',
    topic: 'વજન નિયંત્રણ',
    createdAt: 1797755941000,
    approved: true,
    verifiedByClinic: true,
    isSeeded: true,
  },
];

export const INITIAL_GALLERY: GalleryPhoto[] = [
  {
    id: 'gal-exhibition-team',
    title: 'Sunshine Ayurveda Exhibition Stall',
    caption: 'Community wellness & free health awareness camp · Stall 33',
    src: publicAsset('assets/aistudio/gallery-exhibition-team.webp'),
    addedAt: 1798200000000,
    featured: true,
    aspectClass: 'aspect-[1280/573]',
    objectPositionClass: 'object-center',
  },
  {
    id: 'gal-exterior',
    title: 'Clinic Exterior',
    caption: 'Sunshine Ayurveda at Hariprasad Plaza, Sarthana Jakatnaka, Surat',
    src: publicAsset('assets/aistudio/gallery-exterior.webp'),
    addedAt: 1798200001000,
    column: 0,
    aspectClass: 'aspect-[3/4]',
    objectPositionClass: 'object-[50%_55%]',
  },
  {
    id: 'gal-reception',
    title: 'Reception & Dispensary',
    caption: 'Authentic Ayurvedic formulations & herbal medicines shelf',
    src: publicAsset('assets/aistudio/gallery-reception.webp'),
    addedAt: 1798200002000,
    column: 0,
    aspectClass: 'aspect-[3/4]',
    objectPositionClass: 'object-[50%_45%]',
  },
  {
    id: 'gal-doctor-desk',
    title: 'Doctor Consultation Room',
    caption: 'Personal Ayurvedic diagnosis & one-on-one consultation desk',
    src: publicAsset('assets/aistudio/gallery-doctor-desk.webp'),
    addedAt: 1798200003000,
    column: 1,
    aspectClass: 'aspect-[4/5]',
    objectPositionClass: 'object-[50%_45%]',
  },
  {
    id: 'gal-exhibition-guests',
    title: 'Team & Visitors',
    caption: 'Welcoming guests at Sunshine Ayurveda Stall 33',
    src: publicAsset('assets/aistudio/gallery-exhibition-guests.webp'),
    addedAt: 1798200004000,
    column: 1,
    aspectClass: 'aspect-[2/3]',
    objectPositionClass: 'object-[50%_30%]',
  },
  {
    id: 'gal-treatments-banner',
    title: 'Available Treatments',
    caption: 'Joint pain, diabetes, skin, hair, digestion & holistic care',
    src: publicAsset('assets/aistudio/gallery-treatments-banner.webp'),
    addedAt: 1798200005000,
    column: 2,
    aspectClass: 'aspect-[9/16]',
    objectPositionClass: 'object-center',
  },
  {
    id: 'gal-team-desk',
    title: 'Patient Care Desk',
    caption: 'Dedicated consultation & patient coordination team',
    src: publicAsset('assets/aistudio/gallery-team-desk.webp'),
    addedAt: 1798200006000,
    column: 2,
    aspectClass: 'aspect-square',
    objectPositionClass: 'object-[50%_58%]',
  },
  {
    id: 'gal-nadi-pariksha-camp',
    title: 'Live Nadi Pariksha',
    caption: 'Traditional pulse examination during the health camp',
    src: publicAsset('assets/aistudio/gallery-nadi-pariksha-camp.webp'),
    addedAt: 1798200007000,
    column: 3,
    aspectClass: 'aspect-[2/3]',
    objectPositionClass: 'object-[50%_52%]',
  },
  {
    id: 'gal-consultation-office',
    title: 'Clinic Administration',
    caption: 'Patient records, follow-ups & appointment coordination',
    src: publicAsset('assets/aistudio/gallery-consultation-office.webp'),
    addedAt: 1798200008000,
    column: 3,
    aspectClass: 'aspect-[4/5]',
    objectPositionClass: 'object-[50%_60%]',
  },
];

export const DOSHA_QUESTIONS: DoshaQuestion[] = [
  {
    id: 'q1',
    question: {
      gu: 'તમારી શારીરિક રચના અને વજન કેવું રહે છે?',
      en: 'How would you describe your natural body frame & weight?',
      hi: 'आपकी प्राकृतिक शारीरिक बनावट और वजन कैसा रहता है?',
    },
    options: [
      {
        dosha: 'vata',
        label: {
          gu: 'પાતળું શરીર, વજન વધારવું મુશ્કેલ',
          en: 'Lean or light frame; hard to gain weight',
          hi: 'दुबला शरीर; वजन बढ़ना मुश्किल',
        },
      },
      {
        dosha: 'pitta',
        label: {
          gu: 'મધ્યમ બાંધો, સંતુલિત વજન',
          en: 'Medium, athletic build; steady weight',
          hi: 'मध्यम बनावट; संतुलित वजन',
        },
      },
      {
        dosha: 'kapha',
        label: {
          gu: 'ભારે/મજબૂત બાંધો, વજન ઝડપથી વધે',
          en: 'Broad or sturdy build; gains weight easily',
          hi: 'मज़बूत शरीर; वजन जल्दी बढ़ता है',
        },
      },
    ],
  },
  {
    id: 'q2',
    question: {
      gu: 'તમારી ભૂખ અને પાચનશક્તિ કેવી છે?',
      en: 'How is your appetite and digestion most days?',
      hi: 'आपकी भूख और पाचन शक्ति अधिकतर कैसी रहती है?',
    },
    options: [
      {
        dosha: 'vata',
        label: {
          gu: 'અનિયમિત ભૂખ, ક્યારેક ગેસ કે કબજિયાત',
          en: 'Irregular appetite; prone to gas or dryness',
          hi: 'अनियमित भूख; गैस या कब्ज की शिकायत',
        },
      },
      {
        dosha: 'pitta',
        label: {
          gu: 'તીવ્ર ભૂખ, જમવાનું મોડું થાય તો બળતરા',
          en: 'Strong appetite; acidity if meals are delayed',
          hi: 'तेज़ भूख; देर होने पर एसिडिटी या जलन',
        },
      },
      {
        dosha: 'kapha',
        label: {
          gu: 'ધીમું પાચન, ઓછું ખાઈએ તોય ભારેપણું',
          en: 'Slow, steady digestion; feels heavy quickly',
          hi: 'धीमा पाचन; कम खाने पर भी भारीपन',
        },
      },
    ],
  },
  {
    id: 'q3',
    question: {
      gu: 'તમારી ત્વચા અને વાળની પ્રકૃતિ કેવી છે?',
      en: 'What best describes your skin and hair naturally?',
      hi: 'आपकी त्वचा और बालों का स्वभाव कैसा है?',
    },
    options: [
      {
        dosha: 'vata',
        label: {
          gu: 'સૂકી ત્વચા, બરછટ અથવા પાતળા વાળ',
          en: 'Dry, cool skin; frizzy or dry hair',
          hi: 'रूखी त्वचा; सूखे या पतले बाल',
        },
      },
      {
        dosha: 'pitta',
        label: {
          gu: 'સંવેદનશીલ/ગરમ ત્વચા, ખીલ કે વાળ સફેદ થવા',
          en: 'Warm, sensitive skin; prone to acne or greying',
          hi: 'गर्म/संवेदनशील त्वचा; मुंहासे या जल्दी सफेद बाल',
        },
      },
      {
        dosha: 'kapha',
        label: {
          gu: 'ચીકણી/સુંવાળી ત્વચા, ઘાટા અને મજબૂત વાળ',
          en: 'Smooth, slightly oily skin; thick lustrous hair',
          hi: 'मुलायम/तैलीय त्वचा; घने और मज़बूत बाल',
        },
      },
    ],
  },
  {
    id: 'q4',
    question: {
      gu: 'તમને કયું હવામાન વધારે પસંદ આવે છે?',
      en: 'Which weather feels most comfortable for you?',
      hi: 'आपको कौन सा मौसम अधिक आरामदायक लगता है?',
    },
    options: [
      {
        dosha: 'vata',
        label: {
          gu: 'હૂંફાળું વાતાવરણ, ઠંડીમાં જકડાહટ થાય',
          en: 'Warm & humid; easily bothered by cold wind',
          hi: 'गर्म वातावरण; ठंड में परेशानी होती है',
        },
      },
      {
        dosha: 'pitta',
        label: {
          gu: 'ઠંડું અને શાંત હવામાન, ગરમી સહન ન થાય',
          en: 'Cool & breezy; quickly drained by heat',
          hi: 'ठंडा मौसम; तेज़ गर्मी जल्दी असहज करती है',
        },
      },
      {
        dosha: 'kapha',
        label: {
          gu: 'સૂકું અને હૂંફાળું, ભેજમાં આળસ આવે',
          en: 'Warm & dry; feels sluggish in damp cold',
          hi: 'सूखा व हल्का गर्म; नमी/ठंड में सुस्ती',
        },
      },
    ],
  },
  {
    id: 'q5',
    question: {
      gu: 'તમારી ઊંઘની આદત કેવી છે?',
      en: 'How would you describe your sleep pattern?',
      hi: 'आपकी नींद की आदत कैसी रहती है?',
    },
    options: [
      {
        dosha: 'vata',
        label: {
          gu: 'હળવી ઊંઘ, રાત્રે વારંવાર ઉઠી જવાય',
          en: 'Light sleeper; wakes up easily at night',
          hi: 'हल्की नींद; रात में बार-बार खुल जाती है',
        },
      },
      {
        dosha: 'pitta',
        label: {
          gu: 'મધ્યમ પણ સારી ઊંઘ, મોડે સુધી જાગવું ગમે',
          en: 'Moderate sound sleep; active mind late night',
          hi: 'मध्यम गहरी नींद; दिमाग रात को सक्रिय रहता है',
        },
      },
      {
        dosha: 'kapha',
        label: {
          gu: 'ઊંડી અને લાંબી ઊંઘ, સવારે ઉઠવું અઘરું',
          en: 'Deep, heavy sleep; hard to wake up early',
          hi: 'गहरी व लंबी नींद; सुबह उठना मुश्किल',
        },
      },
    ],
  },
  {
    id: 'q6',
    question: {
      gu: 'તણાવની સ્થિતિમાં તમારી પ્રતિક્રિયા કેવી હોય છે?',
      en: 'How do you usually respond under stress?',
      hi: 'तनाव की स्थिति में आपकी प्रतिक्रिया कैसी होती है?',
    },
    options: [
      {
        dosha: 'vata',
        label: {
          gu: 'ચિંતા, વિચારોની અધીરાઈ અને બેચેની',
          en: 'Worry, overthinking, and restlessness',
          hi: 'चिंता, अधिक सोचना और बेचैनी',
        },
      },
      {
        dosha: 'pitta',
        label: {
          gu: 'ચીડિયાપણું, ગુસ્સો કે ઉતાવળ',
          en: 'Irritability, frustration, or impatience',
          hi: 'चिड़चिड़ापन, गुस्सा या जल्दबाज़ी',
        },
      },
      {
        dosha: 'kapha',
        label: {
          gu: 'શાંત પણ ઉદાસી અથવા કામ ટાળવાની વૃત્તિ',
          en: 'Calm outwardly, yet withdrawn or sluggish',
          hi: 'शांत पर उदासी या काम टालने की प्रवृत्ति',
        },
      },
    ],
  },
];

export const DOSHA_PROFILES: Record<
  DoshaKey,
  {
    name: LocalizedText;
    element: LocalizedText;
    summary: LocalizedText;
    tips: LocalizedText[];
    color: string;
  }
> = {
  vata: {
    name: { gu: 'વાત પ્રકૃતિ', en: 'Vata Constitution', hi: 'वात प्रकृति' },
    element: { gu: 'વાયુ + આકાશ', en: 'Air & Space', hi: 'वायु + आकाश' },
    summary: {
      gu: 'તમે ઊર્જાવાન, ઝડપી વિચારશીલ અને સર્જનાત્મક છો. નિયમિત ભોજન, ગરમ ખોરાક અને પૂરતી ઊંઘ તમને સૌથી વધુ સંતુલનમાં રાખે છે.',
      en: 'You tend to be creative, alert, and energetic. Regular meal timings, warm cooked food, oil massage, and restful sleep keep you grounded.',
      hi: 'आप ऊर्जावान, तेज़ सोच वाले और रचनात्मक हैं। नियमित समय पर गर्म भोजन, तेल मालिश और पूरी नींद आपको संतुलित रखती है।',
    },
    tips: [
      { gu: 'હંમેશા હૂંફાળું પાણી અને તાજો ગરમ ખોરાક લો.', en: 'Prefer warm water and freshly cooked meals.', hi: 'हमेशा गुनगुना पानी और ताज़ा गर्म भोजन लें।' },
      { gu: 'અઠવાડિયે 2–3 વાર હૂંફાળા તલના તેલથી માલિશ કરો.', en: 'Try warm sesame oil self-massage twice a week.', hi: 'सप्ताह में 2 बार गुनगुने तिल के तेल से मालिश करें।' },
      { gu: 'સૂવાનો અને ઉઠવાનો સમય નિશ્ચિત રાખો.', en: 'Keep steady sleep and wake timings daily.', hi: 'सोने और जागने का समय निश्चित रखें।' },
    ],
    color: '#4c7a6b',
  },
  pitta: {
    name: { gu: 'પિત્ત પ્રકૃતિ', en: 'Pitta Constitution', hi: 'पित्त प्रकृति' },
    element: { gu: 'અગ્નિ + જળ', en: 'Fire & Water', hi: 'अग्नि + जल' },
    summary: {
      gu: 'તમારી પાચનશક્તિ અને નિર્ણયશક્તિ મજબૂત છે. ઠંડા ગુણધર્મવાળો સાદો આહાર, સમયસર ભોજન અને તણાવ-મુક્ત સાંજ તમારા માટે શ્રેષ્ઠ છે.',
      en: 'You have sharp focus and strong digestion. Cooling whole foods, avoiding skipped meals, and calmer evenings maintain your natural harmony.',
      hi: 'आपकी पाचन शक्ति और निर्णय क्षमता मज़बूत है। ठंडी तासीर वाला सादा आहार, समय पर भोजन और शांत शाम आपके लिए उत्तम है।',
    },
    tips: [
      { gu: 'તીખું, વધુ ખાટું અને તળેલું ભોજન મર્યાદિત રાખો.', en: 'Limit excess spicy, sour, and fried foods.', hi: 'तीखा, अधिक खट्टा और तला भोजन सीमित रखें।' },
      { gu: 'વરિયાળી, દૂધી અને તાજા મીઠા ફળોનો સમાવેશ કરો.', en: 'Include fennel, bottle gourd, and sweet fruits.', hi: 'सौंफ, लौकी और ताज़े मीठे फल शामिल करें।' },
      { gu: 'બપોરે ભોજન ચૂકવું નહીં અને રાત્રે વહેલા ઊંઘો.', en: 'Never skip lunch and avoid late-night work.', hi: 'दोपहर का भोजन न छोड़ें और समय से सोएं।' },
    ],
    color: '#c76018',
  },
  kapha: {
    name: { gu: 'કફ પ્રકૃતિ', en: 'Kapha Constitution', hi: 'कफ प्रकृति' },
    element: { gu: 'પૃથ્વી + જળ', en: 'Earth & Water', hi: 'पृथ्वी + जल' },
    summary: {
      gu: 'તમે શાંત, સ્થિર અને સહનશીલ સ્વભાવના છો. હળવો ગરમ આહાર, સવારની સક્રિય કસરત અને વહેલા ઉઠવાની આદત તમારી સ્ફૂર્તિ વધારે છે.',
      en: 'You are steady, calm, and naturally resilient. Light warm meals, active morning exercise, and avoiding daytime naps boost vitality.',
      hi: 'आप शांत, स्थिर और सहनशील स्वभाव के हैं। हल्का गर्म भोजन, सुबह का व्यायाम और जल्दी उठना आपकी स्फूर्ति बढ़ाता है।',
    },
    tips: [
      { gu: 'સવારે વહેલા ઉઠીને 30 મિનિટ ઝડપથી ચાલો.', en: 'Wake early and walk briskly for 30 minutes.', hi: 'सुबह जल्दी उठकर 30 मिनट तेज़ टहलें।' },
      { gu: 'ખાંડ, તળેલું અને દિવસે સૂવાની આદત ટાળો.', en: 'Avoid heavy sweets and daytime sleeping.', hi: 'अधिक मीठा और दिन में सोने से बचें।' },
      { gu: 'આદુ, હળદર અને મગ જેવા હળવા ખોરાકને પ્રાધાન્ય આપો.', en: 'Choose ginger, turmeric, barley, and moong.', hi: 'अदरक, हल्दी, जौ और मूंग को प्राथमिकता दें।' },
    ],
    color: '#155340',
  },
};

export const FAQS: FaqItem[] = [
  {
    id: 'f1',
    question: {
      gu: 'કન્સલ્ટેશન ફી કેટલી છે?',
      en: 'What is the consultation fee at the clinic?',
      hi: 'क्लि‍निक में परामर्श शुल्क कितना है?',
    },
    answer: {
      gu: 'સનશાઇન આયુર્વેદા ક્લિનિકમાં ડૉક્ટર કન્સલ્ટેશન ફી માત્ર ₹100 છે, જેમાં વિગતવાર તપાસ અને આહાર-દિનચર્યા માર્ગદર્શનનો સમાવેશ થાય છે.',
      en: 'Doctor consultation fee at Sunshine Ayurveda Clinic is ₹100, which covers detailed health assessment, Nadi Parikshan, and diet-routine guidance.',
      hi: 'सनशाइन आयुर्वेद क्लि‍निक में डॉक्टर परामर्श शुल्क ₹100 है, जिसमें विस्तृत स्वास्थ्य जाँच, नाड़ी परीक्षण और आहार-दिनचर्या मार्गदर्शन शामिल है।',
    },
  },
  {
    id: 'f2',
    question: {
      gu: 'ક્લિનિકનો સમય અને લોકેશન શું છે?',
      en: 'What are the OPD timings and exact clinic address?',
      hi: 'क्लि‍निक का समय और सही पता क्या है?',
    },
    answer: {
      gu: 'સવારે 10:00 થી 12:30 અને બપોરે 3:30 થી સાંજે 7:00. સરનામું: 3rd Floor, Prime Shoppers, Near Rajpat Party Plot, Opp. Infinity Baug, Sarthana Jakatnaka, Surat.',
      en: 'Morning 10:00 AM to 12:30 PM & Evening 3:30 PM to 7:00 PM. Address: 3rd Floor, Prime Shoppers, Near Rajpat Party Plot, Opp. Infinity Baug, Sarthana Jakatnaka, Surat.',
      hi: 'सुबह 10:00 से 12:30 और दोपहर 3:30 से शाम 7:00 बजे। पता: 3rd Floor, Prime Shoppers, Near Rajpat Party Plot, Opp. Infinity Baug, Sarthana Jakatnaka, Surat.',
    },
  },
  {
    id: 'f3',
    question: {
      gu: 'પહેલી મુલાકાત વખતે શું સાથે લાવવું?',
      en: 'What should I bring for my first visit?',
      hi: 'पहली बार आते समय क्या साथ लाना चाहिए?',
    },
    answer: {
      gu: 'જો તમારી પાસે અગાઉના બ્લડ રિપોર્ટ, સોનોગ્રાફી અથવા ચાલુ દવાઓની યાદી હોય તો સાથે લાવવી, જેથી ડૉક્ટર સચોટ માર્ગદર્શન આપી શકે.',
      en: 'Please bring any previous blood tests, scan reports, or a list of current medications so our doctors can review your complete health picture.',
      hi: 'कृपया अपनी पिछली जांच रिपोर्ट, सोनोग्राफी या चल रही दवाओं की सूची साथ लाएं ताकि सटीक मार्गदर्शन मिल सके।',
    },
  },
  {
    id: 'f4',
    question: {
      gu: 'શું ઑનલાઇન કન્સલ્ટેશન ઉપલબ્ધ છે?',
      en: 'Is online consultation available for patients outside Surat?',
      hi: 'क्या सूरत के बाहर के मरीज़ों के लिए ऑनलाइन परामर्श उपलब्ध है?',
    },
    answer: {
      gu: 'હા, બુકિંગ ફોર્મમાં "ઑનલાઇન કન્સલ્ટેશન" પસંદ કરીને WhatsApp પર વિનંતી મોકલો. ક્લિનિક તરફથી સમય નક્કી થયા બાદ વિડિયો અથવા ફોન દ્વારા સલાહ મળી શકશે.',
      en: 'Yes. Select "Online Consultation" in the booking form and send your request via WhatsApp. Once confirmed, our doctors will connect via video or phone.',
      hi: 'जी हाँ, बुकिंग फॉर्म में "ऑनलाइन परामर्श" चुनकर WhatsApp पर अनुरोध भेजें। समय की पुष्टि के बाद वीडियो या फ़ोन पर परामर्श मिलेगा।',
    },
  },
  {
    id: 'f5',
    question: {
      gu: 'શું મારા અગાઉના રોગની દવાઓ ચાલુ હોય તો આયુર્વેદ લઈ શકાય?',
      en: 'Can I consult Ayurveda while taking ongoing prescribed medicines?',
      hi: 'क्या पहले से चल रही दवाओं के साथ आयुर्वेदिक सलाह ली जा सकती है?',
    },
    answer: {
      gu: 'હા, તમે તમારી ચાલુ દવાઓની વિગત ડૉક્ટરને બતાવો. ડૉક્ટર સુરક્ષિત અંતર અને યોગ્ય આહાર-ઔષધ માર્ગદર્શન આપશે. કોઈ પણ દવા ડૉક્ટરને પૂછ્યા વગર બંધ ન કરવી.',
      en: 'Yes. Share your ongoing prescriptions during consultation so our doctors can guide safe timing and complementary care. Never stop prescribed medicines without medical advice.',
      hi: 'जी हाँ, डॉक्टर को अपनी चल रही दवाएं दिखाएं। वे सुरक्षित अंतराल और सहायक आहार-औषधि मार्गदर्शन देंगी। बिना सलाह कोई दवा बंद न करें।',
    },
  },
];

export const UI_STRINGS = {
  nav: {
    home: { gu: 'હોમ', en: 'Home', hi: 'होम' },
    team: { gu: 'ટીમ', en: 'Team', hi: 'टीम' },
    care: { gu: 'સારવાર', en: 'Treatments', hi: 'उपचार' },
    book: { gu: 'મુલાકાત', en: 'Book', hi: 'अपॉइंटमेंट' },
    reviews: { gu: 'રિવ્યૂ', en: 'Reviews', hi: 'रिव्यू' },
    call: { gu: 'કૉલ કરો', en: 'Call Now', hi: 'कॉल करें' },
  },
  hero: {
    titleLine1: { gu: 'તમારા સ્વાસ્થ્ય માટે', en: 'Authentic Ayurvedic Care', hi: 'आपके स्वास्थ्य के लिए' },
    titleLine2: { gu: 'આયુર્વેદિક સંભાળ', en: 'For Your Family', hi: 'आयुर्वेदिक संभाल' },
    subtitle: {
      gu: 'તમારી તકલીફ વિશે ડૉક્ટર સાથે ખુલ્લા મને વાત કરો અને તમારા માટે યોગ્ય સલાહ મેળવો.',
      en: 'Speak openly with our qualified BAMS doctors and receive root-cause, natural guidance tailored to your body.',
      hi: 'अपनी स्वास्थ्य समस्या पर डॉक्टर से खुलकर बात करें और प्रकृति अनुसार सही आयुर्वेदिक सलाह पाएं।',
    },
    bookBtn: { gu: 'મુલાકાત બુક કરો', en: 'Book Appointment', hi: 'अपॉइंटमेंट बुक करें' },
    doshaBtn: { gu: 'પ્રકૃતિ ટેસ્ટ', en: 'Dosha Check', hi: 'प्रकृति जाँच' },
    hoursTitle: { gu: 'ડૉક્ટરને મળવાનો સમય', en: 'Clinic OPD Hours', hi: 'डॉक्टर से मिलने का समय' },
    morning: { gu: 'સવારે 10:00 થી 12:30', en: 'Morning 10:00 – 12:30', hi: 'सुबह 10:00 से 12:30' },
    evening: { gu: 'બપોરે 3:30 થી સાંજે 7:00', en: 'Evening 3:30 – 7:00', hi: 'दोपहर 3:30 से शाम 7:00' },
    feeLine: { gu: 'કન્સલ્ટેશન ફી', en: 'Consultation fee', hi: 'परामर्श शुल्क' },
    mapLink: { gu: 'લોકેશન જુઓ', en: 'View Map', hi: 'लोकेशन देखें' },
    copiedAddress: { gu: 'સરનામું કૉપી થયું', en: 'Address copied', hi: 'पता कॉपी हो गया' },
  },
  team: {
    founderLabel: { gu: 'Founder', en: 'Founders', hi: 'संस्थापक' },
    heading: { gu: 'અમારી ટીમ', en: 'Our Doctors', hi: 'हमारी टीम' },
    bookWith: { gu: 'મુલાકાત બુક કરો', en: 'Book Consultation', hi: 'परामर्श बुक करें' },
  },
  care: {
    heading: { gu: 'કઈ તકલીફ માટે સલાહ જોઈએ છે?', en: 'What Can We Help You With?', hi: 'किस समस्या के लिए सलाह चाहिए?' },
    subheading: {
      gu: 'કોઈ પણ કાર્ડ પર ક્લિક કરીને લક્ષણો, આહાર સલાહ (પથ્ય-અપથ્ય) અને ઉપચાર પદ્ધતિ જુઓ.',
      en: 'Click any condition card to view symptoms, Ayurvedic diet tips, and consultation approach.',
      hi: 'किसी भी कार्ड पर क्लिक कर लक्षण, आहार सलाह और उपचार पद्धति देखें।',
    },
    searchPlaceholder: {
      gu: 'તકલીફ શોધો (દા.ત. PCOD, કબજિયાત, સાંધા)...',
      en: 'Search conditions (e.g. PCOD, piles, acidity)...',
      hi: 'समस्या खोजें (जैसे PCOD, कब्ज, जोड़ों)...',
    },
    allTab: { gu: 'બધી સારવાર', en: 'All Care', hi: 'सभी उपचार' },
    digestiveTab: { gu: 'પાચન', en: 'Digestive', hi: 'पाचन' },
    womenTab: { gu: 'સ્ત્રી રોગ', en: "Women's Care", hi: 'स्त्री रोग' },
    painTab: { gu: 'સાંધા/દુખાવો', en: 'Joint Care', hi: 'जोड़ों का दर्द' },
    lifestyleTab: { gu: 'જીવનશૈલી', en: 'Lifestyle', hi: 'जीवनशैली' },
    bookForTopic: { gu: 'આ તકલીફ માટે બુક કરો', en: 'Book For This Condition', hi: 'इस समस्या के लिए बुक करें' },
  },
  pulse: {
    eyebrow: { gu: 'નાડી પરીક્ષણ', en: 'Nadi Parikshan', hi: 'नाड़ी परीक्षण' },
    heading: { gu: 'મુલાકાત વખતે શું થશે?', en: 'What Happens During Your Visit?', hi: 'परामर्श के दौरान क्या होता है?' },
    p1: {
      gu: 'ડૉક્ટર તમારી તકલીફ, ઊંઘ, આહાર અને રોજિંદી આદતો વિશે પૂછશે. નાડી પરીક્ષણ દરમિયાન ડૉક્ટર તમારા કાંડા પર આંગળીઓ રાખીને નાડી તપાસશે.',
      en: 'Our physician listens carefully to your symptoms, sleep, diet, and daily habits, then gently examines your radial wrist pulse (Nadi Parikshan).',
      hi: 'डॉक्टर आपकी समस्या, नींद, आहार और दिनचर्या के बारे में पूछती हैं और आपकी कलाई की नाड़ी का परीक्षण करती हैं।',
    },
    p2: {
      gu: 'તમારી જરૂરિયાત પ્રમાણે આહાર અને દિનચર્યા અંગે સલાહ મેળવો. અગાઉના રિપોર્ટ હોય તો સાથે લાવશો.',
      en: 'You receive clear guidance on food habits, daily routine, and natural remedies. Please bring previous reports if available.',
      hi: 'अपनी आवश्यकता अनुसार आहार और दिनचर्या की स्पष्ट सलाह पाएं। पुरानी रिपोर्ट हो तो साथ लाएं।',
    },
    cta: { gu: 'મુલાકાત માટે સમય પૂછો', en: 'Request Appointment Time', hi: 'मुलाकात का समय पूछें' },
  },
  wellness: {
    heading: { gu: 'પ્રકૃતિ અને સ્વાસ્થ્ય માર્ગદર્શક', en: 'Prakriti & Wellness Check', hi: 'प्रकृति एवं स्वास्थ्य मार्गदर्शक' },
    doshaTab: { gu: 'દોષ (પ્રકૃતિ) ટેસ્ટ', en: 'Dosha Quiz', hi: 'दोष (प्रकृति) जाँच' },
    bmiTab: { gu: 'BMI કેલ્ક્યુલેટર', en: 'BMI Snapshot', hi: 'BMI कैलकुलेटर' },
  },
  book: {
    heading: { gu: 'સનશાઇન આયુર્વેદામાં ડૉક્ટર સાથે મુલાકાત', en: 'Book Your Visit at Sunshine Ayurveda', hi: 'सनशाइन आयुर्वेद में डॉक्टर से मिलें' },
    sub: {
      gu: 'વિગતો ભરીને એક ક્લિકમાં તમારી ડિજિટલ ટિકિટ બનાવો અને તરત WhatsApp પર મોકલો.',
      en: 'Fill in your details to instantly generate your booking ticket and share it on WhatsApp in one click.',
      hi: 'विवरण भरें और एक ही क्लिक में अपना बुकिंग टिकट बनाकर तुरंत WhatsApp पर भेजें।',
    },
    historyBtn: { gu: 'મારી અગાઉની બુકિંગ', en: 'My Bookings', hi: 'मेरी बुकिंग' },
  },
  reviews: {
    heading: { gu: 'વિડિયો અને રિવ્યૂ', en: 'Videos & Patient Reviews', hi: 'वीडियो और रिव्यू' },
    videosTab: { gu: 'રિવ્યૂ વિડિયો', en: 'Review Video', hi: 'रिव्यू वीडियो' },
    reviewsTab: { gu: 'દર્દીઓના રિવ્યૂ', en: 'Patient Reviews', hi: 'मरीज़ों के रिव्यू' },
    addReviewBtn: { gu: '＋ રિવ્યૂ ઉમેરો', en: '+ Add Review', hi: '+ रिव्यू जोड़ें' },
  },
  faq: {
    heading: { gu: 'વારંવાર પૂછાતા પ્રશ્નો', en: 'Frequently Asked Questions', hi: 'अक्सर पूछे जाने वाले प्रश्न' },
  },
  gallery: {
    heading: { gu: 'ક્લિનિક ગેલેરી', en: 'Clinic Gallery', hi: 'क्लि‍निक गैलरी' },
  },
};

export const FESTIVAL_THEMES: FestivalThemeMeta[] = [
  {
    id: 'default',
    label: {
      gu: 'સામાન્ય (Default)',
      en: 'Default Clinic',
      hi: 'सामान्य (Default)',
    },
    greeting: {
      gu: '',
      en: '',
      hi: '',
    },
    bannerBg: '#103e32',
    bannerText: '#ffedc8',
    accentColor: '#a95512',
    headerBorder: '#eadfca',
    heroBackground:
      'radial-gradient(ellipse at 78% 58%, rgba(232,226,191,0.85), transparent 56%), linear-gradient(112deg, #fffdf7 0%, #f8f0dc 100%)',
    orbBorder: '#e3cd99',
    swatchTop: '#155340',
    swatchBottom: '#f8f0dc',
  },
  {
    id: 'christmas',
    label: {
      gu: 'ક્રિસમસ (Christmas)',
      en: 'Christmas',
      hi: 'क्रिसमस (Christmas)',
    },
    greeting: {
      gu: 'મેરી ક્રિસમસ! સનશાઇન આયુર્વેદા ક્લિનિક તરફથી આપ સૌને સુખ, શાંતિ અને ઉત્તમ સ્વાસ્થ્યની શુભેચ્છાઓ.',
      en: 'Merry Christmas! Wishing you warmth, peace, and holistic wellness from Sunshine Ayurveda Clinic.',
      hi: 'मेरी क्रिसमस! सनशाइन आयुर्वेद क्लिनिक की ओर से आप सभी को सुख, शांति और उत्तम स्वास्थ्य की शुभकामनाएं।',
    },
    bannerBg: '#7f1d1d',
    bannerText: '#fef3c7',
    accentColor: '#991b1b',
    headerBorder: '#d7e4da',
    heroBackground:
      'radial-gradient(ellipse at 78% 56%, rgba(212,235,220,0.9), transparent 56%), linear-gradient(112deg, #fffdf9 0%, #eef5ef 100%)',
    orbBorder: '#c9a66b',
    swatchTop: '#8f1d1d',
    swatchBottom: '#e5f1e7',
    heroImage: festChristmasHero,
  },
  {
    id: 'new-year',
    label: {
      gu: 'નવું વર્ષ (New Year)',
      en: 'New Year',
      hi: 'नया साल (New Year)',
    },
    greeting: {
      gu: 'નવા વર્ષની હાર્દિક શુભેચ્છાઓ! નવું વર્ષ આપના જીવનમાં નિરામય આરોગ્ય અને નવી ઊર્જા લાવે એવી પ્રાર્થના.',
      en: 'Happy New Year! Wishing you a healthy, vibrant, and balanced year ahead at Sunshine Ayurveda Clinic.',
      hi: 'नए साल की हार्दिक शुभकामनाएं! यह नववर्ष आपके जीवन में उत्तम स्वास्थ्य और नई ऊर्जा लेकर आए।',
    },
    bannerBg: '#0f342d',
    bannerText: '#fde68a',
    accentColor: '#9a6510',
    headerBorder: '#e2d3a8',
    heroBackground:
      'radial-gradient(ellipse at 78% 56%, rgba(242,226,181,0.9), transparent 56%), linear-gradient(112deg, #fffef8 0%, #f6eed6 100%)',
    orbBorder: '#d6b15e',
    swatchTop: '#0f342d',
    swatchBottom: '#f4e7c3',
    heroImage: festNewYearHero,
  },
  {
    id: 'uttarayan',
    label: {
      gu: 'ઉત્તરાયણ (Uttarayan)',
      en: 'Uttarayan',
      hi: 'उत्तरायण / मकर संक्रांति',
    },
    greeting: {
      gu: 'ઉત્તરાયણ પર્વની શુભકામનાઓ! સૂર્યના તેજ જેવું નિરોગી અને ઊર્જાવાન સ્વાસ્થ્ય પ્રાપ્ત થાય એવી શુભેચ્છા.',
      en: 'Happy Uttarayan! Wishing you bright energy, seasonal wellness, and joyful celebrations.',
      hi: 'मकर संक्रांति व उत्तरायण की शुभकामनाएं! सूर्य की तरह तेजस्वी और स्वस्थ जीवन की कामना।',
    },
    bannerBg: '#0c4a6e',
    bannerText: '#fef08a',
    accentColor: '#b45309',
    headerBorder: '#cfe2ef',
    heroBackground:
      'radial-gradient(ellipse at 78% 54%, rgba(209,233,249,0.92), transparent 56%), linear-gradient(112deg, #fdfeff 0%, #eaf4fb 100%)',
    orbBorder: '#d89b44',
    swatchTop: '#0c4a6e',
    swatchBottom: '#e3f1fb',
    heroImage: festUttarayanHero,
  },
  {
    id: 'holi',
    label: {
      gu: 'હોળી · ધુળેટી (Holi)',
      en: 'Holi',
      hi: 'होली (Holi)',
    },
    greeting: {
      gu: 'હોળી અને ધુળેટીના રંગોત્સવની શુભેચ્છાઓ! આનંદ, સ્નેહ અને સ્વસ્થ જીવનના રંગોથી જીવન ખીલી ઉઠે.',
      en: 'Happy Holi! May this festival of colors fill your life with health, joy, and natural vitality.',
      hi: 'होली की हार्दिक शुभकामनाएं! रंगों का यह पर्व आपके जीवन में खुशियां और उत्तम स्वास्थ्य लेकर आए।',
    },
    bannerBg: '#6b1d4a',
    bannerText: '#fde68a',
    accentColor: '#9d174d',
    headerBorder: '#ecd3df',
    heroBackground:
      'radial-gradient(ellipse at 80% 56%, rgba(247,219,233,0.88), transparent 54%), radial-gradient(ellipse at 24% 85%, rgba(254,239,205,0.75), transparent 50%), linear-gradient(112deg, #fffcfd 0%, #fcedf3 100%)',
    orbBorder: '#d889ad',
    swatchTop: '#7a1f54',
    swatchBottom: '#fbe7f0',
    heroImage: festHoliHero,
  },
  {
    id: 'rakshabandhan',
    label: {
      gu: 'રક્ષાબંધન (Rakshabandhan)',
      en: 'Rakshabandhan',
      hi: 'रक्षाबंधन (Rakshabandhan)',
    },
    greeting: {
      gu: 'રક્ષાબંધનના પવિત્ર પર્વની શુભેચ્છાઓ! પરિવારમાં સ્નેહ, સુરક્ષા અને દીર્ઘાયુ સ્વાસ્થ્ય સદા જળવાઈ રહે.',
      en: 'Happy Rakshabandhan! Celebrating bonds of care, protection, and family well-being.',
      hi: 'रक्षाबंधन के पावन पर्व की शुभकामनाएं! आपके परिवार में स्नेह और उत्तम स्वास्थ्य सदा बना रहे।',
    },
    bannerBg: '#6c1d2c',
    bannerText: '#fde8c8',
    accentColor: '#9b2c2c',
    headerBorder: '#ebd2cb',
    heroBackground:
      'radial-gradient(ellipse at 78% 58%, rgba(247,223,217,0.9), transparent 56%), linear-gradient(112deg, #fffdfb 0%, #fbefec 100%)',
    orbBorder: '#d89b72',
    swatchTop: '#7a2030',
    swatchBottom: '#fae8e3',
    heroImage: festRakshabandhanHero,
  },
  {
    id: 'janmashtami',
    label: {
      gu: 'જન્માષ્ટમી (Janmashtami)',
      en: 'Janmashtami',
      hi: 'जन्माष्टमी (Janmashtami)',
    },
    greeting: {
      gu: 'શ્રી કૃષ્ણ જન્માષ્ટમીની હાર્દિક શુભેચ્છાઓ! ભગવાન શ્રીકૃષ્ણ સૌને સુખ, શાંતિ અને નિરોગી જીવન અર્પે.',
      en: 'Happy Janmashtami! Wishing everyone peace, devotion, and radiant health.',
      hi: 'श्री कृष्ण जन्माष्टमी की हार्दिक शुभकामनाएं! भगवान श्रीकृष्ण सभी को सुख, शांति और स्वस्थ जीवन प्रदान करें।',
    },
    bannerBg: '#173558',
    bannerText: '#fde68a',
    accentColor: '#1d4e6b',
    headerBorder: '#cbdce6',
    heroBackground:
      'radial-gradient(ellipse at 78% 58%, rgba(213,235,240,0.9), transparent 56%), linear-gradient(112deg, #fcfefe 0%, #ecf4f6 100%)',
    orbBorder: '#cbb05e',
    swatchTop: '#173558',
    swatchBottom: '#e5f1f4',
    heroImage: festJanmashtamiHero,
  },
  {
    id: 'navratri',
    label: {
      gu: 'નવરાત્રી (Navratri)',
      en: 'Navratri',
      hi: 'नवरात्रि (Navratri)',
    },
    greeting: {
      gu: 'શુભ નવરાત્રી! મા અંબાની કૃપાથી આપ સૌને શક્તિ, ભક્તિ અને તંદુરસ્ત જીવનની પ્રાપ્તિ થાય.',
      en: 'Shubh Navratri! Wishing you vibrant energy, strength, and blessed wellness through the nine nights.',
      hi: 'शुभ नवरात्रि! माँ दुर्गा की कृपा से आप सभी को शक्ति, भक्ति और स्वस्थ जीवन का आशीर्वाद मिले।',
    },
    bannerBg: '#7c2214',
    bannerText: '#ffedd5',
    accentColor: '#b44012',
    headerBorder: '#edd3bd',
    heroBackground:
      'radial-gradient(ellipse at 78% 58%, rgba(251,222,199,0.9), transparent 56%), linear-gradient(112deg, #fffcf8 0%, #fcf0e4 100%)',
    orbBorder: '#dc9348',
    swatchTop: '#8c2818',
    swatchBottom: '#fbe8d4',
    heroImage: festNavratriHero,
  },
  {
    id: 'diwali',
    label: {
      gu: 'દિવાળી (Diwali)',
      en: 'Diwali',
      hi: 'दीपावली (Diwali)',
    },
    greeting: {
      gu: 'શુભ દીપાવલી! સનશાઇન આયુર્વેદા ક્લિનિક પરિવાર તરફથી આપ સૌને સુખ, સમૃદ્ધિ અને નિરોગી જીવનની શુભેચ્છાઓ.',
      en: 'Happy Diwali! May the festival of lights illuminate your home with health, harmony, and prosperity.',
      hi: 'शुभ दीपावली! सनशाइन आयुर्वेद क्लिनिक की ओर से आप सभी को सुख, समृद्धि और उत्तम स्वास्थ्य की शुभकामनाएं।',
    },
    bannerBg: '#5c240c',
    bannerText: '#fde68a',
    accentColor: '#a95512',
    headerBorder: '#ebd5a7',
    heroBackground:
      'radial-gradient(ellipse at 78% 58%, rgba(252,231,182,0.92), transparent 56%), linear-gradient(112deg, #fffdf5 0%, #fbf0d6 100%)',
    orbBorder: '#d9a441',
    swatchTop: '#6b2a0e',
    swatchBottom: '#faebc4',
    heroImage: festDiwaliHero,
  },
  {
    id: 'custom',
    label: {
      gu: 'કસ્ટમ રેફરન્સ થીમ',
      en: 'Custom Reference Theme',
      hi: 'कस्टम रेफ़रेंस थीम',
    },
    greeting: {
      gu: 'સનશાઇન આયુર્વેદા ક્લિનિક તરફથી આપ સૌને સુખ, શાંતિ અને ઉત્તમ સ્વાસ્થ્યની હાર્દિક શુભેચ્છાઓ.',
      en: 'Warm festive wishes for good health, harmony, and wellness from Sunshine Ayurveda Clinic.',
      hi: 'सनशाइन आयुर्वेद क्लिनिक की ओर से आप सभी को सुख, शांति और उत्तम स्वास्थ्य की शुभकामनाएं।',
    },
    bannerBg: '#1f4e5f',
    bannerText: '#fef3c7',
    accentColor: '#b45309',
    headerBorder: '#d8cbb4',
    heroBackground:
      'radial-gradient(ellipse at 78% 58%, rgba(230,213,184,0.85), transparent 56%), linear-gradient(112deg, #fffdf9 0%, #f4ede1 100%)',
    orbBorder: '#b45309',
    swatchTop: '#1f4e5f',
    swatchBottom: '#e6b979',
  },
];

export function isValidFestivalThemeId(value: unknown): value is FestivalThemeId {
  return (
    typeof value === 'string' &&
    FESTIVAL_THEMES.some((theme) => theme.id === value)
  );
}

export function getFestivalTheme(
  themeId?: FestivalThemeId | string,
  customTheme?: CustomFestivalTheme
): FestivalThemeMeta {
  if (themeId === 'custom') {
    const ct = sanitizeCustomTheme(customTheme);
    const labelText = ct.label || 'Custom Theme';
    const greetingText =
      ct.greeting ||
      'સનશાઇન આયુર્વેદા ક્લિનિક તરફથી આપ સૌને સુખ, શાંતિ અને ઉત્તમ સ્વાસ્થ્યની હાર્દિક શુભેચ્છાઓ.';
    return {
      id: 'custom',
      label: {
        gu: labelText,
        en: labelText,
        hi: labelText,
      },
      greeting: {
        gu: greetingText,
        en: greetingText,
        hi: greetingText,
      },
      bannerBg: ct.primaryColor,
      bannerText: '#fef3c7',
      accentColor: ct.accentColor,
      headerBorder: ct.accentColor,
      heroBackground: `radial-gradient(ellipse at 78% 58%, ${ct.bgPage}, transparent 58%), linear-gradient(112deg, #ffffff 0%, ${ct.bgPage} 100%)`,
      orbBorder: ct.accentColor,
      swatchTop: ct.primaryColor,
      swatchBottom: ct.accentColor,
      ...(ct.useHeroImage && ct.heroImageDataUrl
        ? { heroImage: ct.heroImageDataUrl }
        : {}),
    };
  }
  return (
    FESTIVAL_THEMES.find((theme) => theme.id === themeId) || FESTIVAL_THEMES[0]
  );
}

export function pickText(text: LocalizedText, lang: Lang): string {
  return text[lang] || text.gu;
}

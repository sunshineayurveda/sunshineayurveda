// Sunshine Ayurveda Clinic — Standalone Data File (HTML/CSS/JS Edition)
// Same exact data, assets, doctors, treatments, videos, reviews, Dosha quiz, and FAQs.

const CLINIC_ASSETS = {
  logoLight: './assets/logo-light.webp',
  herbsHero: './assets/herbs.webp',
  pulseImg: './assets/pulse.webp',
  careSprite: './assets/care.webp',
  diabetesCare: './assets/diabetes-care.webp',
  acidityCare: './assets/acidity-care.webp',
  chandrikaTeam: './assets/chandrika-team.webp',
  feniTeam: './assets/feni-team.webp',
  chandrikaCard: './assets/chandrika-card.webp',
  feniCard: './assets/feni-mavani-card.webp',
};

const FOUNDERS = ['Jayesh B. Dobariya', 'Vijay B. Dobariya'];

const DEFAULT_CLINIC_CONFIG = {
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
  announcement: {
    gu: 'રવિવાર અને જાહેર રજાના દિવસે ક્લિનિકમાં આવતા પહેલા ફોન કરીને સમય જાણી લેવો.',
    en: 'Please call before visiting on Sundays or public holidays to confirm OPD timings.',
    hi: 'रविवार या सार्वजनिक अवकाश पर आने से पहले कृपया फ़ोन करके समय की पुष्टि कर लें।',
  },
};

const DOCTORS = [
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
    languages: {
      gu: 'ગુજરાતી · હિન્દી · અંગ્રેજી',
      en: 'Gujarati · Hindi · English',
      hi: 'गुजराती · हिन्दी · अंग्रेज़ी',
    },
    teamPhoto: CLINIC_ASSETS.chandrikaTeam,
    cardPhoto: CLINIC_ASSETS.chandrikaCard,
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
    languages: {
      gu: 'ગુજરાતી · હિન્દી · અંગ્રેજી',
      en: 'Gujarati · Hindi · English',
      hi: 'गुजराती · हिन्दी · अंग्रेज़ी',
    },
    teamPhoto: CLINIC_ASSETS.feniTeam,
    cardPhoto: CLINIC_ASSETS.feniCard,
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

const TREATMENTS = [
  {
    id: 'piles',
    title: { gu: 'હરસ અને મસા', en: 'Piles & Fissure', hi: 'बवासीर एवं मस्से' },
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
    title: { gu: 'કબજિયાત', en: 'Constipation', hi: 'कब्ज एवं गैस' },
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
    title: { gu: 'PCOD / PCOS', en: 'PCOD / PCOS', hi: 'PCOD / PCOS' },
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
    title: { gu: 'સાંધા/સ્નાયુ ના દુખાવા', en: 'Joint Pain', hi: 'जोड़ों का दर्द' },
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
    title: { gu: 'ત્વચા અને વાળ', en: 'Skin & Hair', hi: 'त्वचा एवं बाल' },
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
    title: { gu: 'વજન નિયંત્રણ', en: 'Weight Management', hi: 'वजन नियंत्रण' },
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
    title: { gu: 'ડાયાબિટીસ માર્ગદર્શન', en: 'Diabetes Support', hi: 'मधुमेह (डायबिटीज़) सलाह' },
    shortDesc: {
      gu: 'શુગર નિયંત્રણ, આહાર અને દિનચર્યા માટે સહાયક આયુર્વેદિક સલાહ.',
      en: 'Complementary Ayurvedic lifestyle and diet guidance for healthy blood sugar.',
      hi: 'शुगर नियंत्रण, आहार एवं दिनचर्या के लिए सहायक आयुर्वेदिक मार्गदर्शन।',
    },
    category: 'lifestyle',
    image: CLINIC_ASSETS.diabetesCare,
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
      prefer: [{ gu: 'કારેલા, મેથી, જાંબુ, જવ અને મગ', en: 'Bitter gourd, fenugreek, jamun, barley & moong', hi: 'करेला, मेथी, जामुन, जौ एवं मूंग' }],
      avoid: [{ gu: 'સફેદ ખાંડ, મેંદો અને વધુ પડતો ગળ્યો ખોરાક', en: 'Refined sugar, white flour & sweetened drinks', hi: 'सफेद चीनी, मैदा एवं मीठे पेय' }],
    },
    durationNote: {
      gu: 'નિયમિત રિપોર્ટ ટ્રેકિંગ સાથે માસિક સમીક્ષા.',
      en: 'Monthly review alongside regular lab report tracking.',
      hi: 'नियमित रिपोर्ट ट्रैकिंग के साथ मासिक समीक्षा।',
    },
  },
  {
    id: 'acidity',
    title: { gu: 'ગેસ અને પેટની સમસ્યા', en: 'Acidity & Gas', hi: 'एसिडिटी एवं गैस' },
    shortDesc: {
      gu: 'છાતીમાં બળતરા, ખાટા ઓડકાર અને અપચાથી રાહત માટે સૌમ્ય ઉપાય.',
      en: 'Cooling Ayurvedic guidance for heartburn, sour belching, and indigestion.',
      hi: 'सीने में जलन, खट्टी डकार एवं अपच से राहत के लिए सौम्य उपाय।',
    },
    category: 'digestive',
    image: CLINIC_ASSETS.acidityCare,
    isCoreCard: true,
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
      prefer: [{ gu: 'મીઠાં ફળ, વરિયાળી, સાકર, દૂધી અને નાળિયેર પાણી', en: 'Fennel water, bottle gourd, sweet fruits & coconut water', hi: 'सौंफ, लौकी, मीठे फल एवं नारियल पानी' }],
      avoid: [{ gu: 'વધારે મરચું, આથાવાળો ખોરાક અને ખાલી પેટે ચા', en: 'Excess chili, fermented foods & empty-stomach tea', hi: 'अधिक मिर्च, खमीर युक्त भोजन एवं खाली पेट चाय' }],
    },
    durationNote: {
      gu: 'સામાન્ય રીતે 2 થી 4 અઠવાડિયામાં બળતરામાં સારો ફેર પડે છે.',
      en: 'Heartburn and bloating generally calm within 2 to 4 weeks.',
      hi: 'सामान्यतः 2 से 4 सप्ताह में जलन में अच्छा लाभ मिलता है।',
    },
  },
  {
    id: 'other-problems',
    title: { gu: 'અન્ય મુખ્ય સમસ્યાઓ', en: 'Other Main Problems', hi: 'अन्य मुख्य समस्याएं' },
    shortDesc: {
      gu: 'માઈગ્રેન તથા ગેસ-આફરો, અપચો, પેટનો દુખાવો અને પેટની અન્ય સમસ્યાઓ માટે આયુર્વેદિક માર્ગદર્શન.',
      en: 'Ayurvedic care for Migraine and other stomach concerns like bloating, indigestion & abdominal discomfort.',
      hi: 'माइग्रेन तथा गैस-अफारा, अपच, पेट दर्द और पेट की अन्य समस्याओं के लिए आयुर्वेदिक मार्गदर्शन।',
    },
    category: 'women',
    isCoreCard: false,
    doshaNote: {
      gu: 'વાત, પિત્ત અને કફના મૂળ અસંતુલન, પાચન અગ્નિ અને દિનચર્યા સુધારણા આધારિત.',
      en: 'Focuses on root Vata–Pitta–Kapha balance, digestive fire (Agni), and steady daily routines.',
      hi: 'वात, पित्त और कफ के मूल संतुलन, पाचन अग्नि एवं दिनचर्या सुधार पर आधारित।',
    },
    symptoms: [
      { gu: 'માઈગ્રેન: એક તરફનો માથાનો દુખાવો, પ્રકાશથી તકલીફ અને અનિદ્રા', en: 'Migraine: recurring headache, light sensitivity & poor sleep', hi: 'माइग्रेन: बार-बार सिरदर्द, तेज़ रोशनी से परेशानी एवं अनिद्रा' },
      { gu: 'પેટની અન્ય સમસ્યાઓ: આફરો, અપચો, ઊલટી, ભૂખ ઓછી લાગવી અને પેટનો દુખાવો', en: 'Other stomach problems: bloating, indigestion, nausea, low appetite & stomach ache', hi: 'पेट की अन्य समस्याएं: अफारा, अपच, मिचली, कम भूख एवं पेट दर्द' },
    ],
    careApproach: [
      { gu: 'માઈગ્રેન અને પેટના રિપોર્ટ મુજબ પૂરક આયુર્વેદિક સારવાર', en: 'Report-guided complementary herbal care for migraine & digestion', hi: 'रिपोर्ट अनुसार माइग्रेन एवं पाचन हेतु सहायक आयुर्वेदिक योजना' },
      { gu: 'પાચન અગ્નિ, તણાવ અને ઊંઘ સુધારતી દિનચર્યા તથા પ્રાણાયામ પદ્ધતિ', en: 'Digestive-fire restoration, calming routines & guided breathing', hi: 'पाचन अग्नि, तनाव एवं नींद सुधारने हेतु दिनचर्या व प्राणायाम' },
    ],
    dietTips: {
      prefer: [{ gu: 'ધાણાનું પાણી, વરિયાળી, અજમો, પલાળેલી બદામ, મગ અને ગરમ તાજો ખોરાક', en: 'Coriander water, fennel, ajwain, soaked almonds, moong & warm fresh meals', hi: 'धनिया पानी, सौंफ, अजवाइन, भीगे बादाम, मूंग एवं गरम ताज़ा भोजन' }],
      avoid: [{ gu: 'ભારે તળેલો, વાસી-ઠંડો ખોરાક, ભૂખ્યા રહેવું અને રાત્રે મોડે સુધી જાગવું', en: 'Heavy fried or stale cold food, skipping meals & late nights', hi: 'भारी तला, बासी-ठंडा भोजन, भोजन छोड़ना एवं देर रात जागना' }],
    },
    durationNote: {
      gu: 'સ્થિતિ મુજબ 4 થી 8 અઠવાડિયાના નિયમિત ફોલો-અપમાં સારો સુધારો.',
      en: 'Follow-up across 4 to 8 weeks helps stabilize symptoms steadily.',
      hi: 'स्थिति अनुसार 4 से 8 सप्ताह के नियमित फॉलो-अप से बेहतर सुधार मिलता है।',
    },
  },
];

const GUIDE_VIDEOS = [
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
    poster: './assets/videos/video-poster-1.webp',
    videoUrl: './assets/videos/WhatsApp_Video_2026-12-25_at_3.18.02_PM_6b1635ba.mp4',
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
    poster: './assets/videos/video-poster-2.webp',
    videoUrl: './assets/videos/WhatsApp_Video_2026-12-25_at_3.18.07_PM_2b01a281.mp4',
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
    poster: './assets/videos/video-poster-3.webp',
    videoUrl: './assets/videos/WhatsApp_Video_2026-12-25_at_3.18.08_PM_1b003c48.mp4',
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
    poster: './assets/videos/video-poster-4.webp',
    videoUrl: './assets/videos/WhatsApp_Video_2026-12-25_at_3.18.15_PM_ac0b5379.mp4',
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
    poster: './assets/videos/video-poster-5.webp',
    videoUrl: './assets/videos/WhatsApp_Video_2026-12-25_at_3.18.21_PM_17be4401.mp4',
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
    poster: './assets/videos/video-poster-6.webp',
    videoUrl: './assets/videos/patient_review__4__72883dd3.mp4',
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
    poster: './assets/videos/video-poster-7.webp',
    videoUrl: './assets/videos/patient_review__5__3454794e.mp4',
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
    poster: './assets/videos/video-poster-8.webp',
    videoUrl: './assets/videos/patient_review__8__e5690628.mp4',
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
    poster: './assets/videos/video-poster-9.webp',
    videoUrl: './assets/videos/patient_review__11__7f3ba7fe.mp4',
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
    poster: './assets/videos/video-poster-10.webp',
    videoUrl: './assets/videos/patient_review__12__159f6aec.mp4',
    thumbPosition: 'center',
  },
];

const INITIAL_REVIEWS = [
  {
    id: 'seed-4',
    author: 'Ramesh Kakadiya',
    stars: 5,
    body: 'હરસ મસા કબજીયાત તકલીફ માં ખૂબ રાહત મળી હવે સારુ છે',
    topic: 'હરસ અને મસા',
    createdAt: 1797852420000,
    approved: true,
    verifiedByClinic: true,
  },
  {
    id: 'seed-3',
    author: 'Verified Patient',
    stars: 5,
    body: 'Mulakat sari rhi badhuj detail ma samjave che. Doctor patience thi vat sambhale che.',
    topic: 'General Consultation',
    createdAt: 1797848478000,
    approved: true,
    verifiedByClinic: true,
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
  },
];

const INITIAL_GALLERY = [
  {
    id: 'gal-exhibition-team',
    title: 'Sunshine Ayurveda Exhibition Stall',
    caption: 'Community wellness & free health awareness camp · Stall 33',
    src: './assets/gallery/gallery-exhibition-team.webp',
    addedAt: 1798200000000,
    featured: true,
    aspectClass: 'aspect-[1280/573]',
    objectPositionClass: 'object-center',
  },
  {
    id: 'gal-exterior',
    title: 'Clinic Exterior',
    caption: 'Sunshine Ayurveda at Hariprasad Plaza, Sarthana Jakatnaka, Surat',
    src: './assets/gallery/gallery-exterior.webp',
    addedAt: 1798200001000,
    column: 0,
    aspectClass: 'aspect-[3/4]',
    objectPositionClass: 'object-[50%_55%]',
  },
  {
    id: 'gal-reception',
    title: 'Reception & Dispensary',
    caption: 'Authentic Ayurvedic formulations & herbal medicines shelf',
    src: './assets/gallery/gallery-reception.webp',
    addedAt: 1798200002000,
    column: 0,
    aspectClass: 'aspect-[3/4]',
    objectPositionClass: 'object-[50%_45%]',
  },
  {
    id: 'gal-doctor-desk',
    title: 'Doctor Consultation Room',
    caption: 'Personal Ayurvedic diagnosis & one-on-one consultation desk',
    src: './assets/gallery/gallery-doctor-desk.webp',
    addedAt: 1798200003000,
    column: 1,
    aspectClass: 'aspect-[4/5]',
    objectPositionClass: 'object-[50%_45%]',
  },
  {
    id: 'gal-exhibition-guests',
    title: 'Team & Visitors',
    caption: 'Welcoming guests at Sunshine Ayurveda Stall 33',
    src: './assets/gallery/gallery-exhibition-guests.webp',
    addedAt: 1798200004000,
    column: 1,
    aspectClass: 'aspect-[2/3]',
    objectPositionClass: 'object-[50%_30%]',
  },
  {
    id: 'gal-treatments-banner',
    title: 'Available Treatments',
    caption: 'Joint pain, diabetes, skin, hair, digestion & holistic care',
    src: './assets/gallery/gallery-treatments-banner.webp',
    addedAt: 1798200005000,
    column: 2,
    aspectClass: 'aspect-[9/16]',
    objectPositionClass: 'object-center',
  },
  {
    id: 'gal-team-desk',
    title: 'Patient Care Desk',
    caption: 'Dedicated consultation & patient coordination team',
    src: './assets/gallery/gallery-team-desk.webp',
    addedAt: 1798200006000,
    column: 2,
    aspectClass: 'aspect-square',
    objectPositionClass: 'object-[50%_58%]',
  },
  {
    id: 'gal-nadi-pariksha-camp',
    title: 'Live Nadi Pariksha',
    caption: 'Traditional pulse examination during the health camp',
    src: './assets/gallery/gallery-nadi-pariksha-camp.webp',
    addedAt: 1798200007000,
    column: 3,
    aspectClass: 'aspect-[2/3]',
    objectPositionClass: 'object-[50%_52%]',
  },
  {
    id: 'gal-consultation-office',
    title: 'Clinic Administration',
    caption: 'Patient records, follow-ups & appointment coordination',
    src: './assets/gallery/gallery-consultation-office.webp',
    addedAt: 1798200008000,
    column: 3,
    aspectClass: 'aspect-[4/5]',
    objectPositionClass: 'object-[50%_60%]',
  },
];

const DOSHA_QUESTIONS = [
  {
    id: 'q1',
    question: {
      gu: 'તમારી શારીરિક રચના અને વજન કેવું રહે છે?',
      en: 'How would you describe your natural body frame & weight?',
      hi: 'आपकी प्राकृतिक शारीरिक बनावट और वजन कैसा रहता है?',
    },
    options: [
      { dosha: 'vata', label: { gu: 'પાતળું શરીર, વજન વધારવું મુશ્કેલ', en: 'Lean or light frame; hard to gain weight', hi: 'दुबला शरीर; वजन बढ़ना मुश्किल' } },
      { dosha: 'pitta', label: { gu: 'મધ્યમ બાંધો, સંતુલિત વજન', en: 'Medium, athletic build; steady weight', hi: 'मध्यम बनावट; संतुलित वजन' } },
      { dosha: 'kapha', label: { gu: 'ભારે/મજબૂત બાંધો, વજન ઝડપથી વધે', en: 'Broad or sturdy build; gains weight easily', hi: 'मज़बूत शरीर; वजन जल्दी बढ़ता है' } },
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
      { dosha: 'vata', label: { gu: 'અનિયમિત ભૂખ, ક્યારેક ગેસ કે કબજિયાત', en: 'Irregular appetite; prone to gas or dryness', hi: 'अनियमित भूख; गैस या कब्ज की शिकायत' } },
      { dosha: 'pitta', label: { gu: 'તીવ્ર ભૂખ, જમવાનું મોડું થાય તો બળતરા', en: 'Strong appetite; acidity if meals are delayed', hi: 'तेज़ भूख; देर होने पर एसिडिटी या जलन' } },
      { dosha: 'kapha', label: { gu: 'ધીમું પાચન, ઓછું ખાઈએ તોય ભારેપણું', en: 'Slow, steady digestion; feels heavy quickly', hi: 'धीमा पाचन; कम खाने पर भी भारीपन' } },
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
      { dosha: 'vata', label: { gu: 'સૂકી ત્વચા, બરછટ અથવા પાતળા વાળ', en: 'Dry, cool skin; frizzy or dry hair', hi: 'रूखी त्वचा; सूखे या पतले बाल' } },
      { dosha: 'pitta', label: { gu: 'સંવેદનશીલ/ગરમ ત્વચા, ખીલ કે વાળ સફેદ થવા', en: 'Warm, sensitive skin; prone to acne or greying', hi: 'गर्म/संवेदनशील त्वचा; मुंहासे या जल्दी सफेद बाल' } },
      { dosha: 'kapha', label: { gu: 'ચીકણી/સુંવાળી ત્વચા, ઘાટા અને મજબૂત વાળ', en: 'Smooth, slightly oily skin; thick lustrous hair', hi: 'मुलायम/तैलीय त्वचा; घने और मज़बूत बाल' } },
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
      { dosha: 'vata', label: { gu: 'હૂંફાળું વાતાવરણ, ઠંડીમાં જકડાહટ થાય', en: 'Warm & humid; easily bothered by cold wind', hi: 'गर्म वातावरण; ठंड में परेशानी होती है' } },
      { dosha: 'pitta', label: { gu: 'ઠંડું અને શાંત હવામાન, ગરમી સહન ન થાય', en: 'Cool & breezy; quickly drained by heat', hi: 'ठंडा मौसम; तेज़ गर्मी जल्दी असहज करती है' } },
      { dosha: 'kapha', label: { gu: 'સૂકું અને હૂંફાળું, ભેજમાં આળસ આવે', en: 'Warm & dry; feels sluggish in damp cold', hi: 'सूखा व हल्का गर्म; नमी/ठंड में सुस्ती' } },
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
      { dosha: 'vata', label: { gu: 'હળવી ઊંઘ, રાત્રે વારંવાર ઉઠી જવાય', en: 'Light sleeper; wakes up easily at night', hi: 'हल्की नींद; रात में बार-बार खुल जाती है' } },
      { dosha: 'pitta', label: { gu: 'મધ્યમ પણ સારી ઊંઘ, મોડે સુધી જાગવું ગમે', en: 'Moderate sound sleep; active mind late night', hi: 'मध्यम गहरी नींद; दिमाग रात को सक्रिय रहता है' } },
      { dosha: 'kapha', label: { gu: 'ઊંડી અને લાંબી ઊંઘ, સવારે ઉઠવું અઘરું', en: 'Deep, heavy sleep; hard to wake up early', hi: 'गहरी व लंबी नींद; सुबह उठना मुश्किल' } },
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
      { dosha: 'vata', label: { gu: 'ચિંતા, વિચારોની અધીરાઈ અને બેચેની', en: 'Worry, overthinking, and restlessness', hi: 'चिंता, अधिक सोचना और बेचैनी' } },
      { dosha: 'pitta', label: { gu: 'ચીડિયાપણું, ગુસ્સો કે ઉતાવળ', en: 'Irritability, frustration, or impatience', hi: 'चिड़चिड़ापन, गुस्सा या जल्दबाज़ी' } },
      { dosha: 'kapha', label: { gu: 'શાંત પણ ઉદાસી અથવા કામ ટાળવાની વૃત્તિ', en: 'Calm outwardly, yet withdrawn or sluggish', hi: 'शांत पर उदासी या काम टालने की प्रवृत्ति' } },
    ],
  },
];

const DOSHA_PROFILES = {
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

const FAQS = [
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

const UI_STRINGS = {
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

const FESTIVAL_THEMES = [
  {
    id: 'default',
    label: {
      gu: 'સામાન્ય (Default)',
      en: 'Default Clinic',
      hi: 'सामान्य (Default)',
    },
    greeting: { gu: '', en: '', hi: '' },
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
    heroImage: './assets/fest-christmas.jpg',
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
    heroImage: './assets/fest-new-year.jpg',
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
    heroImage: './assets/fest-uttarayan.jpg',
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
    heroImage: './assets/fest-holi.jpg',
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
    heroImage: './assets/fest-rakshabandhan.jpg',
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
    heroImage: './assets/fest-janmashtami.jpg',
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
    heroImage: './assets/fest-navratri.jpg',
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
    heroImage: './assets/fest-diwali.jpg',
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

const VALID_FESTIVAL_MOTIFS = [
  'christmas',
  'new-year',
  'uttarayan',
  'holi',
  'rakshabandhan',
  'janmashtami',
  'navratri',
  'diwali',
];

const DEFAULT_CUSTOM_THEME = {
  label: 'Custom Theme',
  greeting: 'સનશાઇન આયુર્વેદા ક્લિનિક તરફથી આપ સૌને સુખ, શાંતિ અને ઉત્તમ સ્વાસ્થ્યની હાર્દિક શુભેચ્છાઓ.',
  primaryColor: '#1f4e5f',
  accentColor: '#b45309',
  bgPage: '#fbf8f2',
  motifStyle: 'diwali',
  useHeroImage: true,
};

const FEST_CSS_VARS = [
  '--fest-bg-page',
  '--fest-bg-soft',
  '--fest-bg-tint',
  '--fest-surface',
  '--fest-primary',
  '--fest-primary-dark',
  '--fest-primary-hover',
  '--fest-heading',
  '--fest-accent',
  '--fest-border',
  '--fest-team-bg',
  '--fest-team-gold',
  '--fest-reviews-bg',
  '--fest-badge-bg',
  '--fest-btn-grad',
  '--fest-btn-grad-hover',
  '--fest-btn-border',
  '--fest-btn-glow',
  '--fest-pattern-bg',
];

function _ctClamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function normalizeHex(raw, fallback) {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return '#' + cleaned.split('').map((c) => c + c).join('').toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) return '#' + cleaned.toLowerCase();
  return fallback;
}

function _ctHexToRgb(hex) {
  const safe = normalizeHex(hex, '#155340').slice(1);
  return [
    parseInt(safe.slice(0, 2), 16),
    parseInt(safe.slice(2, 4), 16),
    parseInt(safe.slice(4, 6), 16),
  ];
}

function _ctRgbToHex(r, g, b) {
  const h = (v) => _ctClamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

function _ctMixHex(a, b, ratioB) {
  const [r1, g1, b1] = _ctHexToRgb(a);
  const [r2, g2, b2] = _ctHexToRgb(b);
  const t = _ctClamp(ratioB, 0, 1);
  return _ctRgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

function _ctLuminance(r, g, b) {
  const lin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function _ctEnsureDark(hex, maxLum = 0.2) {
  let cur = normalizeHex(hex, '#155340');
  for (let i = 0; i < 10; i++) {
    const [r, g, b] = _ctHexToRgb(cur);
    if (_ctLuminance(r, g, b) <= maxLum) return cur;
    cur = _ctMixHex(cur, '#0b0b0c', 0.22);
  }
  return cur;
}

function _ctEnsureLightPage(hex) {
  const safe = normalizeHex(hex, '#fbf8f2');
  const [r, g, b] = _ctHexToRgb(safe);
  return _ctLuminance(r, g, b) >= 0.9 ? safe : _ctMixHex(safe, '#ffffff', 0.92);
}

function _ctRgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h * 60, s, l];
}

function _ctHueDist(h1, h2) {
  const diff = Math.abs(h1 - h2) % 360;
  return Math.min(diff, 360 - diff);
}

function sanitizeCustomTheme(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const motifStyle = VALID_FESTIVAL_MOTIFS.includes(src.motifStyle)
    ? src.motifStyle
    : DEFAULT_CUSTOM_THEME.motifStyle;
  const dataUrl =
    typeof src.heroImageDataUrl === 'string' &&
    src.heroImageDataUrl.length <= 350000 &&
    /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(src.heroImageDataUrl)
      ? src.heroImageDataUrl
      : undefined;
  const out = {
    label:
      (typeof src.label === 'string' ? src.label.trim() : DEFAULT_CUSTOM_THEME.label).slice(0, 60) ||
      'Custom Theme',
    greeting: (typeof src.greeting === 'string'
      ? src.greeting.trim()
      : DEFAULT_CUSTOM_THEME.greeting
    ).slice(0, 260),
    primaryColor: normalizeHex(src.primaryColor, DEFAULT_CUSTOM_THEME.primaryColor),
    accentColor: normalizeHex(src.accentColor, DEFAULT_CUSTOM_THEME.accentColor),
    bgPage: normalizeHex(src.bgPage, DEFAULT_CUSTOM_THEME.bgPage),
    motifStyle,
    useHeroImage: typeof src.useHeroImage === 'boolean' ? src.useHeroImage : true,
  };
  if (dataUrl) out.heroImageDataUrl = dataUrl;
  return out;
}

function applyCustomFestivalCssVars(custom) {
  if (typeof document === 'undefined') return;
  const rootStyle = document.documentElement.style;
  if (!custom) {
    FEST_CSS_VARS.forEach((key) => rootStyle.removeProperty(key));
    return;
  }
  const ct = sanitizeCustomTheme(custom);
  const primary = _ctEnsureDark(ct.primaryColor, 0.22);
  const primaryDark = _ctMixHex(primary, '#070a0d', 0.32);
  const heading = _ctMixHex(primary, '#08100d', 0.24);
  const accent = _ctEnsureDark(ct.accentColor, 0.28);
  const bgPage = _ctEnsureLightPage(ct.bgPage);
  const [pr, pg, pb] = _ctHexToRgb(primary);
  const patternStroke = encodeURIComponent(accent);
  const patternDot = encodeURIComponent(primary);
  const vars = {
    '--fest-bg-page': bgPage,
    '--fest-bg-soft': _ctMixHex(bgPage, primary, 0.06),
    '--fest-bg-tint': _ctMixHex(bgPage, primary, 0.12),
    '--fest-surface': '#ffffff',
    '--fest-primary': primary,
    '--fest-primary-dark': primaryDark,
    '--fest-primary-hover': primaryDark,
    '--fest-heading': heading,
    '--fest-accent': accent,
    '--fest-border': _ctMixHex(bgPage, primary, 0.24),
    '--fest-team-bg': `radial-gradient(ellipse at 50% 0%, ${_ctMixHex(primary, '#ffffff', 0.1)} 0%, ${_ctMixHex(primaryDark, '#05080b', 0.35)} 74%)`,
    '--fest-team-gold': _ctMixHex(accent, '#fef0c7', 0.68),
    '--fest-reviews-bg': `linear-gradient(115deg, ${_ctMixHex(bgPage, accent, 0.1)} 0%, ${_ctMixHex(bgPage, primary, 0.09)} 100%)`,
    '--fest-badge-bg': _ctMixHex(bgPage, accent, 0.18),
    '--fest-btn-grad': `linear-gradient(135deg, ${_ctMixHex(primary, '#ffffff', 0.08)} 0%, ${primary} 56%, ${_ctMixHex(accent, primaryDark, 0.25)} 100%)`,
    '--fest-btn-grad-hover': `linear-gradient(135deg, ${primary} 0%, ${primaryDark} 58%, ${accent} 100%)`,
    '--fest-btn-border': _ctMixHex(accent, '#f5d98a', 0.45),
    '--fest-btn-glow': `rgba(${pr}, ${pg}, ${pb}, 0.28)`,
    '--fest-pattern-bg': `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='68' height='68' viewBox='0 0 68 68'%3E%3Cg fill='none' stroke='${patternStroke}' stroke-opacity='0.075' stroke-width='1.3'%3E%3Cpath d='M34 14l4 16 16 4-16 4-4 16-4-16-16-4 16-4z'/%3E%3Ccircle cx='12' cy='12' r='2.5' fill='${patternDot}' fill-opacity='0.065' stroke='none'/%3E%3C/g%3E%3C/svg%3E")`,
  };
  Object.entries(vars).forEach(([k, v]) => rootStyle.setProperty(k, v));
}

function parsePaletteInput(input) {
  const text = String(input || '').trim();
  if (!text) return null;
  let hexes = [];
  const coolorsMatch = text.match(/coolors\.co\/(?:palette\/)?([0-9a-fA-F]{6}(?:-[0-9a-fA-F]{6}){1,9})/);
  if (coolorsMatch) {
    hexes = coolorsMatch[1].split('-').map((c) => `#${c.toLowerCase()}`);
  } else {
    const matches = text.match(/#?[0-9a-fA-F]{6}\b/g);
    if (matches && matches.length >= 2) {
      hexes = matches.map((c) => normalizeHex(c, '#155340'));
    }
  }
  if (hexes.length < 2) return null;
  const scored = hexes.map((hex) => {
    const [r, g, b] = _ctHexToRgb(hex);
    const [, s, l] = _ctRgbToHsl(r, g, b);
    return { hex, s, l, lum: _ctLuminance(r, g, b) };
  });
  const sortedByDark = [...scored].sort((a, b) => a.lum - b.lum);
  const primaryColor = _ctEnsureDark(sortedByDark[0].hex, 0.22);
  const accentCandidates = scored.filter((c) => c.hex !== sortedByDark[0].hex);
  const bestAccent = accentCandidates.sort((a, b) => b.s - a.s || a.lum - b.lum)[0] || sortedByDark[1];
  const accentColor = _ctEnsureDark(bestAccent.hex, 0.3);
  const lightest = [...scored].sort((a, b) => b.lum - a.lum)[0];
  const bgPage = lightest.lum > 0.65 ? _ctEnsureLightPage(lightest.hex) : _ctMixHex(primaryColor, '#ffffff', 0.94);
  return { primaryColor, accentColor, bgPage };
}

function extractPaletteFromImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image.'));
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Invalid image file.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode image.'));
      img.onload = () => {
        try {
          const sampleSize = 64;
          const sc = document.createElement('canvas');
          sc.width = sampleSize;
          sc.height = sampleSize;
          const sCtx = sc.getContext('2d');
          if (!sCtx) throw new Error('Canvas unavailable.');
          sCtx.drawImage(img, 0, 0, sampleSize, sampleSize);
          const pixels = sCtx.getImageData(0, 0, sampleSize, sampleSize).data;
          const buckets = new Map();
          for (let i = 0; i < pixels.length; i += 4) {
            if (pixels[i + 3] < 180) continue;
            const r = pixels[i];
            const g = pixels[i + 1];
            const b = pixels[i + 2];
            const [, s, l] = _ctRgbToHsl(r, g, b);
            if (l > 0.94 || l < 0.06) continue;
            const key = `${Math.round(r / 32) * 32},${Math.round(g / 32) * 32},${Math.round(b / 32) * 32}`;
            const cur = buckets.get(key) || { count: 0, r: 0, g: 0, b: 0 };
            cur.count += 1;
            cur.r += r;
            cur.g += g;
            cur.b += b;
            buckets.set(key, cur);
          }
          const ranked = Array.from(buckets.values())
            .map((bk) => {
              const r = bk.r / bk.count;
              const g = bk.g / bk.count;
              const b = bk.b / bk.count;
              const [h, s, l] = _ctRgbToHsl(r, g, b);
              return { hex: _ctRgbToHex(r, g, b), h, s, l, score: bk.count * (0.4 + s * 1.4) };
            })
            .sort((a, b) => b.score - a.score);
          const primaryCandidate =
            ranked.find((c) => c.l >= 0.14 && c.l <= 0.65 && c.s >= 0.18) ||
            ranked[0] ||
            { hex: '#1f4e5f', h: 196, s: 0.5, l: 0.25 };
          const accentCandidate =
            ranked.find((c) => _ctHueDist(c.h, primaryCandidate.h) >= 28 && c.s >= 0.24) ||
            ranked.find((c) => c.hex !== primaryCandidate.hex && c.s >= 0.2) ||
            { hex: _ctMixHex(primaryCandidate.hex, '#d97706', 0.65) };
          const primaryColor = _ctEnsureDark(primaryCandidate.hex, 0.22);
          const accentColor = _ctEnsureDark(accentCandidate.hex, 0.28);
          const bgPage = _ctMixHex(primaryColor, '#fffdf9', 0.94);

          const scale = Math.min(1, 960 / Math.max(1, img.width));
          const outW = Math.max(1, Math.round(img.width * scale));
          const outH = Math.max(1, Math.round(img.height * scale));
          const oc = document.createElement('canvas');
          oc.width = outW;
          oc.height = outH;
          const oCtx = oc.getContext('2d');
          if (!oCtx) throw new Error('Canvas unavailable.');
          oCtx.fillStyle = '#fffdf9';
          oCtx.fillRect(0, 0, outW, outH);
          oCtx.drawImage(img, 0, 0, outW, outH);
          let heroImageDataUrl = oc.toDataURL('image/jpeg', 0.72);
          if (heroImageDataUrl.length > 290000) heroImageDataUrl = oc.toDataURL('image/jpeg', 0.55);
          if (heroImageDataUrl.length > 320000) {
            const s2 = document.createElement('canvas');
            s2.width = Math.max(1, Math.round(outW * 0.72));
            s2.height = Math.max(1, Math.round(outH * 0.72));
            const ctx2 = s2.getContext('2d');
            if (ctx2) {
              ctx2.fillStyle = '#fffdf9';
              ctx2.fillRect(0, 0, s2.width, s2.height);
              ctx2.drawImage(oc, 0, 0, s2.width, s2.height);
              heroImageDataUrl = s2.toDataURL('image/jpeg', 0.58);
            }
          }
          resolve({ primaryColor, accentColor, bgPage, heroImageDataUrl });
        } catch (err) {
          reject(err);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function isValidFestivalThemeId(value) {
  return typeof value === 'string' && FESTIVAL_THEMES.some((theme) => theme.id === value);
}

function getFestivalTheme(themeId, customTheme) {
  if (themeId === 'custom') {
    const ct = sanitizeCustomTheme(customTheme);
    const labelText = ct.label || 'Custom Theme';
    const greetingText =
      ct.greeting ||
      'સનશાઇન આયુર્વેદા ક્લિનિક તરફથી આપ સૌને સુખ, શાંતિ અને ઉત્તમ સ્વાસ્થ્યની હાર્દિક શુભેચ્છાઓ.';
    const meta = {
      id: 'custom',
      label: { gu: labelText, en: labelText, hi: labelText },
      greeting: { gu: greetingText, en: greetingText, hi: greetingText },
      bannerBg: ct.primaryColor,
      bannerText: '#fef3c7',
      accentColor: ct.accentColor,
      headerBorder: ct.accentColor,
      heroBackground: `radial-gradient(ellipse at 78% 58%, ${ct.bgPage}, transparent 58%), linear-gradient(112deg, #ffffff 0%, ${ct.bgPage} 100%)`,
      orbBorder: ct.accentColor,
      swatchTop: ct.primaryColor,
      swatchBottom: ct.accentColor,
    };
    if (ct.useHeroImage && ct.heroImageDataUrl) meta.heroImage = ct.heroImageDataUrl;
    return meta;
  }
  return FESTIVAL_THEMES.find((theme) => theme.id === themeId) || FESTIVAL_THEMES[0];
}

// ============================================================
// IMMUTABLE ORIGINAL DEFAULT SITE CONTENT SNAPSHOT (Phase 1)
// Strictly separate from live Firestore overrides (`clinicConfig/siteContent`).
// ============================================================
const SECTION_LABELS = Object.freeze({
  team: Object.freeze({ en: 'Founders & Doctors Team', gu: 'ફાઉન્ડર અને ડૉક્ટર્સ ટીમ' }),
  treatments: Object.freeze({ en: 'Treatments & Guide Videos', gu: 'સારવાર અને ગાઇડ વીડિયો' }),
  bodymap: Object.freeze({ en: 'Interactive Panchakarma Body Map', gu: 'પંચકર્મ બોડી મેપ (શરીર નકશો)' }),
  booking: Object.freeze({ en: 'Appointment Booking Form', gu: 'એપોઇન્ટમેન્ટ બુકિંગ ફોર્મ' }),
  nadi: Object.freeze({ en: 'Nadi Parikshan Section', gu: 'નાડી પરીક્ષણ વિભાગ' }),
  wellness: Object.freeze({ en: 'Dosha Quiz & BMI Tools', gu: 'પ્રકૃતિ ટેસ્ટ અને BMI ટૂલ' }),
  reviews: Object.freeze({ en: 'Patient Reviews Showcase', gu: 'દર્દીઓના રિવ્યૂ' }),
  gallery: Object.freeze({ en: 'Clinic Photo Gallery', gu: 'ક્લિનિક ફોટો ગેલેરી' }),
  faq: Object.freeze({ en: 'FAQ (Questions & Answers)', gu: 'સવાલ-જવાબ (FAQ)' }),
});

const DEFAULT_SECTION_KEYS = Object.freeze([
  'team',
  'treatments',
  'bodymap',
  'booking',
  'nadi',
  'wellness',
  'reviews',
  'gallery',
  'faq',
]);

const DEFAULT_SITE_INFO = Object.freeze({
  clinicName: 'Sunshine Ayurveda Clinic',
  primaryPhone: '9537531791',
  secondaryPhone: '9429621753',
  addressEn:
    '3rd Floor, Prime Shoppers, Near Rajpat Party Plot, Opp. Infinity Baug, Sarthana Jakatnaka, Surat - 395013',
  mapsUrl: 'https://maps.app.goo.gl/mN8NNS1zcH54LvQd7',
  morningStart: '10:00',
  morningEnd: '12:30',
  eveningStart: '15:30',
  eveningEnd: '19:00',
  instagramUrl: 'https://www.instagram.com/_sunshine_ayurveda_/?hl=en',
  youtubeUrl: 'https://www.youtube.com/@SunshineAyurveda1',
});

const DEFAULT_HERO_CONTENT = Object.freeze({
  titleLine1: Object.freeze({
    gu: 'તમારા સ્વાસ્થ્ય માટે',
    en: 'Authentic Ayurvedic Care',
    hi: 'आपके स्वास्थ्य के लिए',
  }),
  titleLine2: Object.freeze({
    gu: 'આયુર્વેદિક સંભાળ',
    en: 'For Your Family',
    hi: 'आयुर्वेदिक संभाल',
  }),
  subtitle: Object.freeze({
    gu: 'તમારી તકલીફ વિશે ડૉક્ટર સાથે ખુલ્લા મને વાત કરો અને તમારા માટે યોગ્ય સલાહ મેળવો.',
    en: 'Speak openly with our qualified BAMS doctors and receive root-cause, natural guidance tailored to your body.',
    hi: 'अपनी स्वास्थ्य समस्या पर डॉक्टर से खुलकर बात करें और प्रकृति अनुसार सही आयुर्वेदिक सलाह पाएं।',
  }),
  bookBtn: Object.freeze({
    gu: 'મુલાકાત બુક કરો',
    en: 'Book Appointment',
    hi: 'अपॉइंटमेंट बुक करें',
  }),
  doshaBtn: Object.freeze({
    gu: 'પ્રકૃતિ ટેસ્ટ',
    en: 'Dosha Check',
    hi: 'प्रकृति जाँच',
  }),
  hoursTitle: Object.freeze({
    gu: 'ડૉક્ટરને મળવાનો સમય',
    en: 'Clinic OPD Hours',
    hi: 'डॉक्टर से मिलने का समय',
  }),
  morning: Object.freeze({
    gu: 'સવારે 10:00 થી 12:30',
    en: 'Morning 10:00 – 12:30',
    hi: 'सुबह 10:00 से 12:30',
  }),
  evening: Object.freeze({
    gu: 'બપોરે 3:30 થી સાંજે 7:00',
    en: 'Evening 3:30 – 7:00',
    hi: 'दोपहर 3:30 से शाम 7:00',
  }),
  feeLine: Object.freeze({
    gu: 'કન્સલ્ટેશન ફી',
    en: 'Consultation fee',
    hi: 'परामर्श शुल्क',
  }),
});

const DEFAULT_SECTIONS = Object.freeze(
  DEFAULT_SECTION_KEYS.map((id) => Object.freeze({ id, visible: true }))
);

function cloneLocalizedText(src) {
  return { gu: src.gu, en: src.en, hi: src.hi };
}

function cloneDefaultSiteInfo() {
  return { ...DEFAULT_SITE_INFO };
}

function cloneDefaultHeroContent() {
  return {
    titleLine1: cloneLocalizedText(DEFAULT_HERO_CONTENT.titleLine1),
    titleLine2: cloneLocalizedText(DEFAULT_HERO_CONTENT.titleLine2),
    subtitle: cloneLocalizedText(DEFAULT_HERO_CONTENT.subtitle),
    bookBtn: cloneLocalizedText(DEFAULT_HERO_CONTENT.bookBtn),
    doshaBtn: cloneLocalizedText(DEFAULT_HERO_CONTENT.doshaBtn),
    hoursTitle: cloneLocalizedText(DEFAULT_HERO_CONTENT.hoursTitle),
    morning: cloneLocalizedText(DEFAULT_HERO_CONTENT.morning),
    evening: cloneLocalizedText(DEFAULT_HERO_CONTENT.evening),
    feeLine: cloneLocalizedText(DEFAULT_HERO_CONTENT.feeLine),
  };
}

function cloneDefaultSections() {
  return DEFAULT_SECTIONS.map((s) => ({ id: s.id, visible: s.visible }));
}

function cloneDefaultSiteContent() {
  return {
    clinicInfo: cloneDefaultSiteInfo(),
    hero: cloneDefaultHeroContent(),
    sections: cloneDefaultSections(),
  };
}

function sanitizeSiteContent(raw) {
  const cleanPhone = (val, fb) => {
    const digits = typeof val === 'string' ? val.replace(/\D/g, '') : '';
    return digits.length >= 10 && digits.length <= 12 ? digits : fb;
  };
  const cleanHttps = (val, fb) => {
    if (typeof val !== 'string') return fb;
    const t = val.trim();
    if (!t) return '';
    return /^https:\/\//i.test(t) ? t.slice(0, 400) : fb;
  };
  const cleanTime = (val, fb) => {
    if (typeof val !== 'string') return fb;
    const t = val.trim();
    return /^[0-2]\d:[0-5]\d$/.test(t) ? t : fb;
  };
  const cleanLoc = (val, fb, maxLen) => {
    const s = val && typeof val === 'object' ? val : {};
    return {
      gu: (typeof s.gu === 'string' ? s.gu.trim() : fb.gu).slice(0, maxLen) || fb.gu,
      en: (typeof s.en === 'string' ? s.en.trim() : fb.en).slice(0, maxLen) || fb.en,
      hi: (typeof s.hi === 'string' ? s.hi.trim() : fb.hi).slice(0, maxLen) || fb.hi,
    };
  };

  const src = raw && typeof raw === 'object' ? raw : {};
  const ri = src.clinicInfo && typeof src.clinicInfo === 'object' ? src.clinicInfo : {};
  const rh = src.hero && typeof src.hero === 'object' ? src.hero : {};

  const clinicInfo = {
    clinicName:
      (typeof ri.clinicName === 'string' ? ri.clinicName.trim() : DEFAULT_SITE_INFO.clinicName).slice(0, 100) ||
      DEFAULT_SITE_INFO.clinicName,
    primaryPhone: cleanPhone(ri.primaryPhone, DEFAULT_SITE_INFO.primaryPhone),
    secondaryPhone: cleanPhone(ri.secondaryPhone, DEFAULT_SITE_INFO.secondaryPhone),
    addressEn:
      (typeof ri.addressEn === 'string' ? ri.addressEn.trim() : DEFAULT_SITE_INFO.addressEn).slice(0, 300) ||
      DEFAULT_SITE_INFO.addressEn,
    mapsUrl: cleanHttps(ri.mapsUrl, DEFAULT_SITE_INFO.mapsUrl),
    morningStart: cleanTime(ri.morningStart, DEFAULT_SITE_INFO.morningStart),
    morningEnd: cleanTime(ri.morningEnd, DEFAULT_SITE_INFO.morningEnd),
    eveningStart: cleanTime(ri.eveningStart, DEFAULT_SITE_INFO.eveningStart),
    eveningEnd: cleanTime(ri.eveningEnd, DEFAULT_SITE_INFO.eveningEnd),
    instagramUrl: cleanHttps(ri.instagramUrl, DEFAULT_SITE_INFO.instagramUrl),
    youtubeUrl: cleanHttps(ri.youtubeUrl, DEFAULT_SITE_INFO.youtubeUrl),
  };

  const hero = {
    titleLine1: cleanLoc(rh.titleLine1, DEFAULT_HERO_CONTENT.titleLine1, 120),
    titleLine2: cleanLoc(rh.titleLine2, DEFAULT_HERO_CONTENT.titleLine2, 120),
    subtitle: cleanLoc(rh.subtitle, DEFAULT_HERO_CONTENT.subtitle, 320),
    bookBtn: cleanLoc(rh.bookBtn, DEFAULT_HERO_CONTENT.bookBtn, 60),
    doshaBtn: cleanLoc(rh.doshaBtn, DEFAULT_HERO_CONTENT.doshaBtn, 60),
    hoursTitle: cleanLoc(rh.hoursTitle, DEFAULT_HERO_CONTENT.hoursTitle, 80),
    morning: cleanLoc(rh.morning, DEFAULT_HERO_CONTENT.morning, 80),
    evening: cleanLoc(rh.evening, DEFAULT_HERO_CONTENT.evening, 80),
    feeLine: cleanLoc(rh.feeLine, DEFAULT_HERO_CONTENT.feeLine, 80),
  };

  const seen = new Set();
  const sections = [];
  if (Array.isArray(src.sections)) {
    for (const item of src.sections) {
      if (!item || typeof item !== 'object') continue;
      if (DEFAULT_SECTION_KEYS.includes(item.id) && !seen.has(item.id)) {
        seen.add(item.id);
        sections.push({
          id: item.id,
          visible: typeof item.visible === 'boolean' ? item.visible : true,
        });
      }
    }
  }
  for (const key of DEFAULT_SECTION_KEYS) {
    if (!seen.has(key)) {
      if (key === 'bodymap') {
        const treatIdx = sections.findIndex((s) => s.id === 'treatments');
        if (treatIdx >= 0) {
          sections.splice(treatIdx + 1, 0, { id: key, visible: true });
          continue;
        }
      }
      sections.push({ id: key, visible: true });
    }
  }

  return { clinicInfo, hero, sections };
}

function mergeConfigWithSiteContent(baseConfig, siteContent) {
  const info = (siteContent && siteContent.clinicInfo) || DEFAULT_SITE_INFO;
  return {
    ...baseConfig,
    clinicName: info.clinicName,
    primaryPhone: info.primaryPhone,
    secondaryPhone: info.secondaryPhone,
    addressEn: info.addressEn,
    mapsUrl: info.mapsUrl,
    morningStart: info.morningStart,
    morningEnd: info.morningEnd,
    eveningStart: info.eveningStart,
    eveningEnd: info.eveningEnd,
    instagramUrl: info.instagramUrl,
    youtubeUrl: info.youtubeUrl,
  };
}

// ============================================================
// INTERACTIVE PANCHAKARMA BODY MAP ZONES
// ============================================================
const BODY_MAP_ZONES = [
  {
    id: 'head',
    defaultView: 'front',
    coords: { front: { x: 50, y: 10 }, back: { x: 50, y: 10 } },
    shortLabel: { gu: 'માથું અને વાળ', en: 'Head & Hair', hi: 'सिर व बाल' },
    title: { gu: 'માથું, ઊંઘ અને વાળની સંભાળ', en: 'Head, Stress, Sleep & Hair Care', hi: 'सिरदर्द, नींद व बालों की देखभाल' },
    subtitle: { gu: 'માઈગ્રેન, માનસિક થાક, અનિદ્રા અને વાળ ખરવાની મૂળ સારવાર', en: 'Calming root-cause therapies for migraine, stress, poor sleep & hair fall', hi: 'माइग्रेन, तनाव, अनिद्रा और बाल झड़ने का जड़ से आयुर्वेदिक उपचार' },
    dosha: { gu: 'વાત – પિત્ત', en: 'Vata – Pitta', hi: 'वात – पित्त' },
    symptoms: [
      { gu: 'વારંવાર માથું દુખવું અથવા માઈગ્રેન', en: 'Frequent headaches or migraine episodes', hi: 'बार-बार सिरदर्द या माइग्रेन' },
      { gu: 'ઊંઘ ઓછી આવવી અને મન અશાંત રહેવું', en: 'Disturbed sleep & mental restlessness', hi: 'नींद कम आना और मानसिक बेचैनी' },
      { gu: 'વધારે પડતા વાળ ખરવા અથવા વહેલા સફેદ થવા', en: 'Excessive hair thinning or premature greying', hi: 'अधिक बाल झड़ना या समय से पहले सफेद होना' },
    ],
    therapies: [
      {
        name: { gu: 'શિરોધારા (Shirodhara)', en: 'Shirodhara', hi: 'शिरोधारा' },
        duration: { gu: '40–45 મિનિટ', en: '40–45 min', hi: '40–45 मिनट' },
        description: { gu: 'કપાળ પર હૂંફાળા ઔષધિય તેલની ધીમી ધારા દ્વારા નર્વસ સિસ્ટમને ઊંડો આરામ અને શાંત ઊંઘ.', en: 'Steady stream of warm medicated oil over the forehead to soothe nerves, stress & insomnia.', hi: 'माथे पर गुनगुने औषधीय तेल की धार से तंत्रिका तंत्र को गहरी शांति व बेहतर नींद।' },
      },
      {
        name: { gu: 'નસ્ય ચિકિત્સા (Nasya)', en: 'Nasya Therapy', hi: 'नस्य चिकित्सा' },
        duration: { gu: '20 મિનિટ', en: '20 min', hi: '20 मिनट' },
        description: { gu: 'નાક દ્વારા ઔષધિય ટીપાં આપવાની ક્રિયા જે માથાનો દુખાવો, સાઈનસ અને વાળના મૂળને પોષણ આપે છે.', en: 'Herbal nasal drops that clear cranial channels, ease migraines & nourish hair roots.', hi: 'नाक से औषधीय तेल की बूंदें जो सिरदर्द, साइनस व बालों की जड़ों को पोषण देती हैं।' },
      },
    ],
    homeTip: { gu: 'રાત્રે સૂતા પહેલાં તળિયા અને માથામાં શુદ્ધ બ્રાહ્મી કે કોપરેલ તેલથી હળવી માલિશ કરો અને સ્ક્રીન ટાઈમ ઘટાડો.', en: 'Massage scalp & soles gently with lukewarm Brahmi or coconut oil before sleep and limit late screens.', hi: 'सोने से पहले सिर व तलवों पर हल्का गुनगुना ब्राह्मी या नारियल तेल लगाएं।' },
    bookingTopic: { gu: 'માથું / માઈગ્રેન / શિરોધારા', en: 'Head / Migraine / Shirodhara', hi: 'सिरदर्द / माइग्रेन / शिरोधारा' },
  },
  {
    id: 'skin',
    defaultView: 'front',
    coords: { front: { x: 35, y: 21 } },
    shortLabel: { gu: 'ત્વચા અને ચહેરો', en: 'Skin & Face', hi: 'त्वचा व चेहरा' },
    title: { gu: 'ચહેરો, ત્વચા અને રક્તશુદ્ધિ', en: 'Skin, Acne, Eczema & Detox', hi: 'त्वचा, मुंहासे व रक्त शुद्धि' },
    subtitle: { gu: 'ખીલ, ખંજવાળ, દાદર, સોરાયસિસ અને એલર્જી માટે પિત્ત–રક્ત સંતુલન', en: 'Internal Rakta-Pitta purification for clear, calm, resilient skin', hi: 'मुंहासे, खुजली, एलर्जी व सोरायसिस के लिए पित्त-रक्त संतुलन' },
    dosha: { gu: 'પિત્ત – રક્ત', en: 'Pitta – Rakta', hi: 'पित्त – रक्त' },
    symptoms: [
      { gu: 'ચહેરા પર વારંવાર ખીલ, ડાઘ કે બળતરા', en: 'Recurring acne, pigmentation or burning sensation', hi: 'चेहरे पर बार-बार मुंहासे, दाग या जलन' },
      { gu: 'ત્વચા પર લાલાશ, ખંજવાળ અથવા સૂકાપણું', en: 'Red patches, itching, dryness or scaling', hi: 'त्वचा पर लालिमा, खुजली या रूखापन' },
      { gu: 'ઋતુ બદલાતા થતી ત્વચાની એલર્જી', en: 'Seasonal skin rashes & sensitivity', hi: 'मौसम बदलने पर त्वचा की एलर्जी' },
    ],
    therapies: [
      {
        name: { gu: 'ઔષધિય લેપ (Herbal Lepa)', en: 'Herbal Lepa', hi: 'औषधीय लेप' },
        duration: { gu: '30 મિનિટ', en: '30 min', hi: '30 मिनट' },
        description: { gu: 'મંજીષ્ઠા, ચંદન અને લીમડા જેવી ઠંડક આપતી વનસ્પતિઓનો તાજો લેપ જે સોજો અને લાલાશ ઘટાડે છે.', en: 'Fresh cooling botanical pastes (Manjistha, Neem, Sandalwood) to calm inflammation.', hi: 'मंजिष्ठा, नीम व चंदन का शीतल लेप जो जलन और लालिमा को शांत करता है।' },
      },
      {
        name: { gu: 'શોધન અને રક્તમોક્ષણ સલાહ', en: 'Shodhana & Detox Plan', hi: 'शोधन एवं रक्त शुद्धि' },
        duration: { gu: 'ડૉક્ટર માર્ગદર્શન', en: 'Doctor-guided', hi: 'डॉक्टर मार्गदर्शन' },
        description: { gu: 'રક્તમાંથી ઉષ્ણતા અને અશુદ્ધિ દૂર કરીને માત્ર બહારથી નહીં, અંદરથી ત્વચાને સાફ કરવાની પદ્ધતિ.', en: 'Internal toxin & Pitta-heat clearance so flare-ups reduce from the root.', hi: 'रक्त से गर्मी व विषाक्त तत्व निकालकर भीतर से त्वचा को स्वच्छ करने की विधि।' },
      },
    ],
    homeTip: { gu: 'દહીં સાથે કેળું, અતિ તીખું-તળેલું અને રાત્રે ઉજાગરા ટાળો; સવારે ધાણાનું પાણી પીવું લાભદાયક છે.', en: 'Avoid sour-fermented foods, excess chilies & late nights; soaked coriander-seed water cools Pitta.', hi: 'अधिक तीखा, तला व खट्टा भोजन टालें; सुबह धनिया पानी पीना लाभकारी है।' },
    bookingTopic: { gu: 'ત્વચા / ખીલ / એલર્જી સારવાર', en: 'Skin Care & Detox Consultation', hi: 'त्वचा एवं रक्त शुद्धि परामर्श' },
  },
  {
    id: 'respiratory',
    defaultView: 'front',
    coords: { front: { x: 50, y: 28 } },
    shortLabel: { gu: 'છાતી અને શ્વાસ', en: 'Sinus & Chest', hi: 'साइनस व छाती' },
    title: { gu: 'સાઈનસ, શરદી, કફ અને શ્વાસ', en: 'Sinus, Allergies & Respiratory Care', hi: 'साइनस, सर्दी व श्वसन देखभाल' },
    subtitle: { gu: 'જૂની શરદી, નાક બંધ રહેવું, અસ્થમા અને રોગપ્રતિકારક શક્તિ માટે કફ-શુદ્ધિ', en: 'Kapha-balancing cleanses to clear airways & strengthen seasonal immunity', hi: 'पुरानी सर्दी, एलर्जी, दमा व रोग-प्रतिरोधक क्षमता के लिए कफ शुद्धि' },
    dosha: { gu: 'કફ – વાત', en: 'Kapha – Vata', hi: 'कफ – वात' },
    symptoms: [
      { gu: 'સવારમાં છીંકો આવવી અને નાક બંધ રહેવું', en: 'Morning sneezing & blocked nasal passages', hi: 'सुबह छींकें आना और नाक बंद रहना' },
      { gu: 'છાતીમાં કફ જમા થવો કે શ્વાસ ચઢવો', en: 'Chest heaviness, phlegm or mild breathlessness', hi: 'छाती में कफ जमना या सांस फूलना' },
      { gu: 'હવામાન બદલાતા વારંવાર ગળું પકડાવું', en: 'Recurrent throat irritation on weather shifts', hi: 'मौसम बदलते ही गला खराब होना' },
    ],
    therapies: [
      {
        name: { gu: 'વમન કર્મ (Vamana Detox)', en: 'Vamana Therapy', hi: 'वमन कर्म' },
        duration: { gu: 'વૈદ્યકીય દેખરેખ', en: 'Supervised course', hi: 'चिकित्सक देखरेख' },
        description: { gu: 'છાતી અને સાઈનસમાં જમા થયેલો જૂનો કફ સુરક્ષિત રીતે બહાર કાઢવાની મુખ્ય પંચકર્મ ચિકિત્સા.', en: 'Classical Panchakarma cleanse to expel deep-seated Kapha from upper airways.', hi: 'छाती व साइनस में जमे पुराने कफ को सुरक्षित निकालने की प्रमुख पंचकर्म विधि।' },
      },
      {
        name: { gu: 'ઔષધિય વરાળ અને નસ્ય', en: 'Herbal Steam & Nasya', hi: 'औषधीय भाप व नस्य' },
        duration: { gu: '25–30 મિનિટ', en: '25–30 min', hi: '25–30 मिनट' },
        description: { gu: 'અજમો-તુલસીની વરાળ અને હળવા તેલના નસ્યથી શ્વાસનળી ખુલ્લી થાય છે.', en: 'Gentle medicated steam & nasal drops to decongest sinuses naturally.', hi: 'अजवाइन-तुलसी भाप व नस्य से साइनस व श्वसन मार्ग साफ होते हैं।' },
      },
    ],
    homeTip: { gu: 'સવારે હૂંફાળા પાણીમાં ચપટી સૂંઠ કે તુલસીના પાન લેવાં અને ફ્રિજનું ઠંડું પાણી-દહીં ટાળવું.', en: 'Sip warm water with ginger/tulsi in the morning; avoid chilled drinks and curd at night.', hi: 'सुबह गुनगुना पानी व तुलसी-अदरक लें; रात में दही व ठंडे पेय से बचें।' },
    bookingTopic: { gu: 'સાઈનસ / કફ / વમન ચિકિત્સા', en: 'Sinus / Respiratory / Vamana', hi: 'साइनस / कफ / वमन चिकित्सा' },
  },
  {
    id: 'digestion',
    defaultView: 'front',
    coords: { front: { x: 50, y: 41 } },
    shortLabel: { gu: 'પેટ અને પાચન', en: 'Digestion & Piles', hi: 'पेट व पाचन' },
    title: { gu: 'પેટ, કબજિયાત, એસિડિટી અને હરસ-મસા', en: 'Digestion, Acidity, Constipation & Piles', hi: 'पेट, कब्ज, एसिडिटी व बवासीर' },
    subtitle: { gu: 'પાચન અગ્નિ સુધારી ગેસ, આફરો, કબજિયાત અને મસાની મૂળ સારવાર', en: 'Restoring digestive fire (Agni) to heal bloating, constipation & piles smoothly', hi: 'पाचन अग्नि को मजबूत कर गैस, कब्ज व बवासीर का जड़ से समाधान' },
    dosha: { gu: 'અગ્નિ · વાત – પિત્ત', en: 'Agni · Vata – Pitta', hi: 'अग्नि · वात – पित्त' },
    symptoms: [
      { gu: 'પેટમાં ગેસ, આફરો, એસિડિટી અને ખાટા ઓડકાર', en: 'Gas, bloating, hyperacidity & sour burps', hi: 'गैस, अफारा, एसिडिटी व खट्टी डकार' },
      { gu: 'નિયમિત સવારે પેટ સાફ ન થવું', en: 'Incomplete or irregular morning bowel clearance', hi: 'सुबह पेट ठीक से साफ न होना' },
      { gu: 'મળત્યાગ સમયે બળતરા, દુખાવો કે મસાની ફરિયાદ', en: 'Burning discomfort, piles or fissure symptoms', hi: 'मलत्याग में जलन, दर्द या बवासीर' },
    ],
    therapies: [
      {
        name: { gu: 'વિરેચન કર્મ (Virechana)', en: 'Virechana Detox', hi: 'विरेचन कर्म' },
        duration: { gu: 'વૈદ્યકીય યોજના', en: 'Guided protocol', hi: 'चिकित्सक योजना' },
        description: { gu: 'લિવર અને આંતરડાની ગરમી તથા આમ દૂર કરીને એસિડિટી અને ત્વચા-પાચનના રોગોમાં ઉત્તમ પરિણામ.', en: 'Gentle purgation therapy that clears liver/gut Pitta and resets metabolism.', hi: 'लिवर व आंतों की गर्मी शांत कर पाचन और अम्लपित्त को संतुलित करने की विधि।' },
      },
      {
        name: { gu: 'બસ્તિ અને નોન-સર્જિકલ પાયલ્સ સલાહ', en: 'Basti & Piles Care', hi: 'बस्ति व बवासीर केयर' },
        duration: { gu: '30–40 મિનિટ', en: '30–40 min', hi: '30–40 मिनट' },
        description: { gu: 'આદત ન પડે તેવી ઔષધિય સારવાર અને આંતરડાને લુબ્રિકેટ કરતી બસ્તિ ચિકિત્સા.', en: 'Non-habit-forming herbal remedies & soothing colon therapy tailored by stage.', hi: 'आदत न डालने वाली औषधियाँ व आंतों को पोषण देने वाली बस्ति चिकित्सा।' },
      },
    ],
    homeTip: { gu: 'સવારે પલાળેલી કાળી દ્રાક્ષ અને બપોરના ભોજન બાદ શેકેલા જીરાની તાજી છાશ લેવાનું રાખો.', en: 'Take soaked black raisins in the morning and fresh cumin buttermilk after lunch.', hi: 'सुबह भीगी काली किशमिश और दोपहर भोजन के बाद जीरा युक्त छाछ लें।' },
    bookingTopic: { gu: 'પાચન / કબજિયાત / વિરેચન / હરસ', en: 'Digestion / Constipation / Piles Care', hi: 'पाचन / कब्ज / बवासीर परामर्श' },
  },
  {
    id: 'women',
    defaultView: 'front',
    coords: { front: { x: 50, y: 52 } },
    shortLabel: { gu: 'મહિલા સ્વાસ્થ્ય', en: 'Women & PCOD', hi: 'महिला स्वास्थ्य' },
    title: { gu: 'મહિલા સ્વાસ્થ્ય, PCOD અને હોર્મોન સંતુલન', en: 'Women’s Wellness, PCOD & Hormonal Care', hi: 'महिला स्वास्थ्य, PCOD व हार्मोन संतुलन' },
    subtitle: { gu: 'અનિયમિત માસિક, દુખાવો, PCOD/PCOS અને ગર્ભાશયની તંદુરસ્તી માટે સૌમ્ય સારવાર', en: 'Non-hormonal Ayurvedic support for cycle regularity, PCOD & reproductive wellness', hi: 'अनियमित मासिक धर्म, PCOD व प्रजनन स्वास्थ्य के लिए सौम्य आयुर्वेदिक देखभाल' },
    dosha: { gu: 'કફ – વાત (અપાન વાયુ)', en: 'Kapha – Vata', hi: 'कफ – वात' },
    symptoms: [
      { gu: 'માસિક મોડું આવવું, અનિયમિત રહેવું કે વધારે દુખાવો', en: 'Delayed, irregular or painful menstrual cycles', hi: 'अनियमित या दर्दनाक मासिक धर्म' },
      { gu: 'PCOD ના કારણે વજન વધવું અને ચહેરા પર ખીલ', en: 'PCOD-linked weight gain or hormonal acne', hi: 'PCOD से वजन बढ़ना व मुंहासे' },
      { gu: 'કમજોરી, મૂડમાં બદલાવ અને થાક લાગવો', en: 'Fatigue, mood swings & low metabolic energy', hi: 'थकान, कमजोरी व मूड बदलाव' },
    ],
    therapies: [
      {
        name: { gu: 'માત્રા / ઉત્તરબસ્તિ ચિકિત્સા', en: 'Matra & Uttarbasti', hi: 'मात्रा व उत्तरबस्ति' },
        duration: { gu: '30–40 મિનિટ', en: '30–40 min', hi: '30–40 मिनट' },
        description: { gu: 'અપાન વાયુને સંતુલિત કરી ગર્ભાશય અને હોર્મોનલ ચક્રને કુદરતી બળ આપતી ખાસ આયુર્વેદિક ચિકિત્સા.', en: 'Classical Panchakarma support to harmonize Apana Vata & natural pelvic rhythm.', hi: 'अपान वायु को संतुलित कर हार्मोनल और गर्भाशय स्वास्थ्य को बल देने वाली चिकित्सा।' },
      },
      {
        name: { gu: 'પ્રકૃતિ મુજબ હોર્મોનલ આહાર-ઔષધ', en: 'Cycle-Aware Herbal Care', hi: 'चक्र अनुसार औषध-आहार' },
        duration: { gu: '4–12 અઠવાડિયા', en: '4–12 weeks', hi: '4–12 सप्ताह' },
        description: { gu: 'દર્દીના રિપોર્ટ અને નાડી પરીક્ષણ મુજબ કફ અને મેદ ઘટાડતી ઔષધિય દવાઓ અને યોગ સલાહ.', en: 'Personalized herbs, seed-cycling meals & gentle yoga aligned to your reports.', hi: 'रिपोर्ट और नाड़ी परीक्षण अनुसार औषधियाँ, आहार एवं योग सलाह।' },
      },
    ],
    homeTip: { gu: 'પેકેટ ફૂડ, ખાંડ અને બેઠાડુ જીવન ઘટાડીને રોજ 25 મિનિટ ઝડપી ચાલવું અને બટરફ્લાય-બદ્ધકોણાસન કરવું.', en: 'Cut refined sugar & packaged snacks; practice 25 min brisk walking & Baddha Konasana daily.', hi: 'पैकेट फूड और चीनी कम करें; रोज़ 25 मिनट तेज़ चलें व बद्धकोणासन करें।' },
    bookingTopic: { gu: 'PCOD / મહિલા સ્વાસ્થ્ય સલાહ', en: 'PCOD / Women’s Wellness Care', hi: 'PCOD / महिला स्वास्थ्य परामर्श' },
  },
  {
    id: 'spine',
    defaultView: 'back',
    coords: { back: { x: 50, y: 44 } },
    shortLabel: { gu: 'કમર અને કરોડરજ્જુ', en: 'Back & Spine', hi: 'कमर व रीढ़' },
    title: { gu: 'કમરનો દુખાવો, સાયટિકા અને સ્લિપ ડિસ્ક', en: 'Lower Back, Spine & Sciatica Care', hi: 'कमर दर्द, साइटिका व स्लिप डिस्क' },
    subtitle: { gu: 'કમર, ગરદન અને નસ દબાવાના દુખાવામાં હૂંફાળી તેલ-સ્વેદન ચિકિત્સાથી કુદરતી રાહત', en: 'Targeted warm-oil pooling & spinal nourishment to ease stiffness & nerve compression', hi: 'कमर, गर्दन व नस दबने के दर्द में गुनगुने तेल व स्वेदन से प्राकृतिक राहत' },
    dosha: { gu: 'વાત (અસ્થિ–મજ્જા)', en: 'Vata', hi: 'वात' },
    symptoms: [
      { gu: 'કમરમાં જકડાહટ અથવા પગ સુધી જતો દુખાવો (સાયટિકા)', en: 'Lower back stiffness or radiating leg pain (sciatica)', hi: 'कमर में जकड़न या पैरों तक जाता दर्द' },
      { gu: 'લાંબો સમય બેસવાથી ગરદન અને ખભા દુખવા', en: 'Neck & shoulder strain from desk work or driving', hi: 'लंबे समय बैठने से गर्दन व कंधे का दर्द' },
      { gu: 'મણકા વચ્ચે જગ્યા ઘટવી કે નસમાં કળતર', en: 'Disc wear discomfort or tingling sensation', hi: 'रीढ़ की हड्डी में घिसाव या झनझनाहट' },
    ],
    therapies: [
      {
        name: { gu: 'કટિ બસ્તિ / ગ્રીવા બસ્તિ', en: 'Kati / Greeva Basti', hi: 'कटि / ग्रीवा बस्ति' },
        duration: { gu: '40 મિનિટ', en: '40 min', hi: '40 मिनट' },
        description: { gu: 'કમર અથવા ગરદન પર અડદના લોટની પાળ બનાવી હૂંફાળું ઔષધિય તેલ રાખવાની ખાસ પંચકર્મ સારવાર.', en: 'Warm medicated oil retained in a herbal dough ring over the lumbar or cervical spine.', hi: 'कमर या गर्दन पर औषधीय तेल का कुंड बनाकर गहरी सिंकाई व पोषण देने की विधि।' },
      },
      {
        name: { gu: 'પત્ર પિંડ સ્વેદ અને અભ્યંગ', en: 'Patra Pinda Swedana', hi: 'पत्र पिंड स्वेद' },
        duration: { gu: '45 મિનિટ', en: '45 min', hi: '45 मिनट' },
        description: { gu: 'ઔષધિય પાંદડાંની ગરમ પોટલી વડે શેક અને માલિશ જેથી સ્નાયુઓની જકડાહટ તરત ઘટે.', en: 'Warm herbal-leaf poultice massage that melts deep muscular knots & relieves nerve tension.', hi: 'औषधीय पत्तियों की गरम पोटली से सिंकाई जो मांसपेशियों की जकड़न कम करती है।' },
      },
    ],
    homeTip: { gu: 'વધારે નરમ ગાદલાને બદલે સમતલ ગાદલા પર સૂઓ અને વજન ઊંચકતી વખતે કમર સીધી રાખો.', en: 'Sleep on a medium-firm mattress and avoid sudden forward bending while lifting weights.', hi: 'अधिक नरम गद्दे से बचें और झुककर भारी सामान उठाते समय कमर सीधी रखें।' },
    bookingTopic: { gu: 'કમરનો દુખાવો / કટિ બસ્તિ / સાયટિકા', en: 'Back Pain / Kati Basti / Sciatica', hi: 'कमर दर्द / कटि बस्ति / साइटिका' },
  },
  {
    id: 'joints',
    defaultView: 'front',
    coords: { front: { x: 42, y: 74 }, back: { x: 58, y: 74 } },
    shortLabel: { gu: 'ઘૂંટણ અને સાંધા', en: 'Knees & Joints', hi: 'घुटने व जोड़' },
    title: { gu: 'ઘૂંટણ અને સાંધાનો દુખાવો', en: 'Knee & Joint Pain Mobility Care', hi: 'घुटने व जोड़ों के दर्द की देखभाल' },
    subtitle: { gu: 'સંધિવા, ઘસારો, સોજો અને સવારની જકડાહટમાં સાંધાઓને લુબ્રિકેટ કરતી ચિકિત્સા', en: 'Nourishing joint lubrication & swelling relief for arthritis & knee stiffness', hi: 'गठिया, घुटनों के घिसाव, सूजन व जकड़न में जोड़ों को पोषण देने वाला उपचार' },
    dosha: { gu: 'વાત – આમ', en: 'Vata – Ama', hi: 'वात – आम' },
    symptoms: [
      { gu: 'સીડી ચઢતી-ઊતરતી વખતે ઘૂંટણમાં દુખાવો કે અવાજ', en: 'Knee pain or clicking while climbing stairs', hi: 'सीढ़ियां चढ़ते-उतरते घुटनों में दर्द या आवाज़' },
      { gu: 'સવારે ઊઠતાની સાથે સાંધા જકડાઈ જવા', en: 'Morning stiffness in knees, fingers or ankles', hi: 'सुबह उठते समय जोड़ों में अकड़न' },
      { gu: 'સાંધામાં સોજો, ગરમી કે હલનચલનમાં તકલીફ', en: 'Joint swelling, soreness or reduced flexibility', hi: 'जोड़ों में सूजन या चलने में कठिनाई' },
    ],
    therapies: [
      {
        name: { gu: 'જાનુ બસ્તિ (Janu Basti)', en: 'Janu Basti', hi: 'जानु बस्ति' },
        duration: { gu: '40 મિનિટ', en: '40 min', hi: '40 मिनट' },
        description: { gu: 'ઘૂંટણની આસપાસ હૂંફાળા ઔષધિય તેલનો કુંડ રાખી સાંધાના કાર્ટિલેજને લુબ્રિકેટ કરવાની સારવાર.', en: 'Warm medicated oil bath directly over the knee joint to nourish cartilage & ease friction.', hi: 'घुटनों के चारों ओर गुनगुने तेल का कुंड बनाकर कार्टिलेज को पोषण देने की चिकित्सा।' },
      },
      {
        name: { gu: 'પોટલી સ્વેદન અને લેપ', en: 'Potli Swedana & Lepa', hi: 'पोटली स्वेदन व लेप' },
        duration: { gu: '35 મિનિટ', en: '35 min', hi: '35 मिनट' },
        description: { gu: 'વાળુ કે સોજા મુજબ સૂકી રેતી-ઔષધિ કે તેલની પોટલીથી શેક જેનાથી દુખાવો અને સોજો બંને ઘટે છે.', en: 'Customized dry or oil-infused herbal bundle fomentation to soothe swelling & stiffness.', hi: 'सूजन व दर्द के अनुसार सूखी या तेल युक्त औषधीय पोटली से सिंकाई।' },
      },
    ],
    homeTip: { gu: 'સવારે હળવી ગરમ પાણીની શેક સાથે 1 ચમચી હળદર-મેથી-સૂંઠની ફાકી (ડૉક્ટરની સલાહ મુજબ) અને ખાટું દહીં-અડદ ટાળવું.', en: 'Apply gentle dry/warm fomentation; reduce sour curd, chilled drinks & heavy pulses.', hi: 'जोड़ों पर हल्की गरम सिंकाई करें; खट्टा दही, ठंडे पेय व भारी दालें कम लें।' },
    bookingTopic: { gu: 'ઘૂંટણ / સાંધા / જાનુ બસ્તિ', en: 'Knee / Joint Pain / Janu Basti', hi: 'घुटने / जोड़ दर्द / जानु बस्ति' },
  },
];

// ============================================================
// PHASE 2: IMMUTABLE DEFAULTS (Doctors/Founders, Gallery, FAQs)
// ============================================================
const DOCTOR_ASSET_MAP = Object.freeze({
  'asset:chandrika': CLINIC_ASSETS.chandrikaTeam,
  'asset:feni': CLINIC_ASSETS.feniTeam,
  'asset:chandrikaCard': CLINIC_ASSETS.chandrikaCard,
  'asset:feniCard': CLINIC_ASSETS.feniCard,
});

function resolveDoctorPhoto(raw, fallbackId) {
  const val = String(raw || '').trim();
  if (val && DOCTOR_ASSET_MAP[val]) return DOCTOR_ASSET_MAP[val];
  if (val && (/^https:\/\//i.test(val) || /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val))) {
    return val;
  }
  if (fallbackId === 'chandrika') return CLINIC_ASSETS.chandrikaTeam;
  if (fallbackId === 'feni') return CLINIC_ASSETS.feniTeam;
  return CLINIC_ASSETS.logoLight;
}

function serializeDoctorPhoto(raw, fallbackId) {
  const val = String(raw || '').trim();
  if (!val) {
    if (fallbackId === 'chandrika') return 'asset:chandrika';
    if (fallbackId === 'feni') return 'asset:feni';
    return '';
  }
  if (DOCTOR_ASSET_MAP[val]) return val;
  if (val === CLINIC_ASSETS.chandrikaTeam) return 'asset:chandrika';
  if (val === CLINIC_ASSETS.feniTeam) return 'asset:feni';
  if (val === CLINIC_ASSETS.chandrikaCard) return 'asset:chandrikaCard';
  if (val === CLINIC_ASSETS.feniCard) return 'asset:feniCard';
  if (/^https:\/\//i.test(val) || /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val)) {
    return val;
  }
  if (fallbackId === 'chandrika') return 'asset:chandrika';
  if (fallbackId === 'feni') return 'asset:feni';
  return '';
}

function cloneDefaultTeamContent() {
  return {
    founders: [FOUNDERS[0], FOUNDERS[1]],
    doctors: DOCTORS.map((d) => ({
      ...d,
      name: cloneLocalizedText(d.name),
      specialty: cloneLocalizedText(d.specialty),
      experience: d.experience ? cloneLocalizedText(d.experience) : { gu: 'અનુભવી આયુર્વેદ ચિકિત્સક', en: 'Experienced Ayurvedic Physician', hi: 'अनुभवी आयुर्वेद चिकित्सक' },
      languages: cloneLocalizedText(d.languages),
      bio: cloneLocalizedText(d.bio),
      focusAreas: (d.focusAreas || []).map(cloneLocalizedText),
    })),
  };
}

function sanitizeTeamContent(raw, forFirestore = false) {
  const cleanTxt = (v, fb, max) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : fb);
  const cleanLoc = (v, fb, max) => {
    const o = v && typeof v === 'object' ? v : {};
    return {
      gu: (typeof o.gu === 'string' ? o.gu.trim() : fb.gu).slice(0, max) || fb.gu,
      en: (typeof o.en === 'string' ? o.en.trim() : fb.en).slice(0, max) || fb.en,
      hi: (typeof o.hi === 'string' ? o.hi.trim() : fb.hi).slice(0, max) || fb.hi,
    };
  };
  const src = raw && typeof raw === 'object' ? raw : {};
  const rf = Array.isArray(src.founders) ? src.founders : [];
  const founders = [cleanTxt(rf[0], FOUNDERS[0], 80), cleanTxt(rf[1], FOUNDERS[1], 80)];
  const rd = Array.isArray(src.doctors) ? src.doctors : [];
  const doctors = [];
  const seen = new Set();

  for (let i = 0; i < rd.length && doctors.length < 12; i++) {
    const item = rd[i];
    if (!item || typeof item !== 'object') continue;
    const rawId = typeof item.id === 'string' ? item.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) : '';
    const id = rawId && !seen.has(rawId) ? rawId : `doc_${Date.now()}_${i}`;
    seen.add(id);
    const displayName = cleanTxt(item.displayName, item.name?.en || 'Doctor', 80);
    const parts = displayName.split(/\s+/);
    const fbFirst = parts.length > 1 ? parts.slice(0, -1).join(' ') : displayName;
    const fbLast = parts.length > 1 ? parts[parts.length - 1] : '';
    const fbLoc = { gu: displayName, en: displayName, hi: displayName };
    doctors.push({
      id,
      displayName,
      firstName: cleanTxt(item.firstName, fbFirst, 50),
      lastName: typeof item.lastName === 'string' ? item.lastName.trim().slice(0, 50) : fbLast,
      name: cleanLoc(item.name, fbLoc, 80),
      degree: cleanTxt(item.degree, 'BAMS', 60),
      registration: typeof item.registration === 'string' ? item.registration.trim().slice(0, 60) : '',
      specialty: cleanLoc(item.specialty, { gu: 'આયુર્વેદિક પરામર્શ અને નાડી પરીક્ષણ', en: 'Ayurvedic Consultation & Nadi Parikshan', hi: 'आयुर्वेदिक परामर्श एवं नाड़ी परीक्षण' }, 160),
      experience: cleanLoc(item.experience, { gu: 'અનુભવી આયુર્વેદ ચિકિત્સક', en: 'Experienced Ayurvedic Physician', hi: 'अनुभवी आयुर्वेद चिकित्सक' }, 120),
      languages: cleanLoc(item.languages, { gu: 'ગુજરાતી · હિન્દી · અંગ્રેજી', en: 'Gujarati · Hindi · English', hi: 'गुजराती · हिन्दी · अंग्रेज़ी' }, 120),
      teamPhoto: forFirestore ? serializeDoctorPhoto(item.teamPhoto, id) : resolveDoctorPhoto(item.teamPhoto, id),
      cardPhoto: forFirestore ? serializeDoctorPhoto(item.cardPhoto || item.teamPhoto, id) : resolveDoctorPhoto(item.cardPhoto || item.teamPhoto, id),
      bio: cleanLoc(item.bio, { gu: 'વ્યક્તિગત આયુર્વેદિક સારવાર.', en: 'Personalized root-cause Ayurvedic consultation.', hi: 'व्यक्तिगत आयुर्वेदिक उपचार।' }, 360),
      focusAreas: Array.isArray(item.focusAreas) ? item.focusAreas.slice(0, 6).map((fa) => cleanLoc(fa, { gu: '', en: '', hi: '' }, 60)).filter((fa) => fa.gu || fa.en || fa.hi) : [],
    });
  }
  if (doctors.length === 0) {
    const def = cloneDefaultTeamContent();
    return {
      founders,
      doctors: forFirestore
        ? def.doctors.map((d) => ({ ...d, teamPhoto: serializeDoctorPhoto(d.teamPhoto, d.id), cardPhoto: serializeDoctorPhoto(d.cardPhoto, d.id) }))
        : def.doctors,
    };
  }
  return { founders, doctors };
}

function cloneDefaultFaqs() {
  return FAQS.map((item) => ({
    id: item.id,
    question: cloneLocalizedText(item.question),
    answer: cloneLocalizedText(item.answer),
  }));
}

function sanitizeFaqs(raw) {
  const arr = Array.isArray(raw) ? raw : raw && typeof raw === 'object' && Array.isArray(raw.items) ? raw.items : [];
  const items = [];
  const seen = new Set();
  for (let i = 0; i < arr.length && items.length < 40; i++) {
    const row = arr[i];
    if (!row || typeof row !== 'object') continue;
    const rawId = typeof row.id === 'string' ? row.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) : '';
    const id = rawId && !seen.has(rawId) ? rawId : `faq_${Date.now()}_${i}`;
    seen.add(id);
    const cleanLoc = (v, fb, max) => {
      const o = v && typeof v === 'object' ? v : {};
      return {
        gu: (typeof o.gu === 'string' ? o.gu.trim() : fb.gu).slice(0, max) || fb.gu,
        en: (typeof o.en === 'string' ? o.en.trim() : fb.en).slice(0, max) || fb.en,
        hi: (typeof o.hi === 'string' ? o.hi.trim() : fb.hi).slice(0, max) || fb.hi,
      };
    };
    items.push({
      id,
      question: cleanLoc(row.question, { gu: 'નવો પ્રશ્ન', en: 'New Question', hi: 'नया प्रश्न' }, 200),
      answer: cleanLoc(row.answer, { gu: 'જવાબ અહીં લખો.', en: 'Enter answer here.', hi: 'यहाँ उत्तर लिखें।' }, 700),
    });
  }
  return items;
}

function cloneDefaultGallerySettings() {
  return {
    hiddenDefaultIds: [],
    order: INITIAL_GALLERY.map((p) => p.id),
    overrides: {},
  };
}

function sanitizeGallerySettings(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const hiddenDefaultIds = Array.isArray(src.hiddenDefaultIds)
    ? Array.from(new Set(src.hiddenDefaultIds.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim().slice(0, 64)))).slice(0, 40)
    : [];
  const order = Array.isArray(src.order)
    ? Array.from(new Set(src.order.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim().slice(0, 64)))).slice(0, 100)
    : [];
  const overrides = {};
  if (src.overrides && typeof src.overrides === 'object') {
    let count = 0;
    for (const [k, v] of Object.entries(src.overrides)) {
      if (count >= 40) break;
      if (!v || typeof v !== 'object') continue;
      const key = k.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
      if (!key) continue;
      overrides[key] = {
        title: typeof v.title === 'string' ? v.title.trim().slice(0, 120) : '',
        caption: typeof v.caption === 'string' ? v.caption.trim().slice(0, 240) : '',
      };
      count++;
    }
  }
  return { hiddenDefaultIds, order, overrides };
}

function buildEffectiveGallery(defaultPhotos, customItems, settings) {
  const hiddenSet = new Set((settings && settings.hiddenDefaultIds) || []);
  const overrides = (settings && settings.overrides) || {};
  const byId = new Map();
  for (const p of defaultPhotos || []) {
    if (hiddenSet.has(p.id)) continue;
    const ov = overrides[p.id];
    byId.set(p.id, { ...p, title: ov && ov.title ? ov.title : p.title, caption: ov && ov.caption ? ov.caption : p.caption });
  }
  for (const c of customItems || []) {
    byId.set(c.id, { ...c });
  }
  const ordered = [];
  const used = new Set();
  for (const id of (settings && settings.order) || []) {
    const p = byId.get(id);
    if (p && !used.has(id)) {
      ordered.push(p);
      used.add(id);
    }
  }
  for (const [id, p] of byId.entries()) {
    if (!used.has(id)) ordered.push(p);
  }
  return ordered;
}

const IMAGE_COMPRESS_PRESETS = [
  { id: 'light', label: 'Ultra Light', hint: '640px · Smallest file (cards & posters)', maxWidth: 640, quality: 0.62 },
  { id: 'balanced', label: 'Balanced', hint: '960px · Best mix of speed & clarity', maxWidth: 960, quality: 0.74 },
  { id: 'sharp', label: 'Sharp HD', hint: '1280px · Higher detail for gallery/banners', maxWidth: 1280, quality: 0.84 },
];

const VIDEO_COMPRESS_PRESETS = [
  { id: 'light', label: 'Small File (360p)', hint: 'Fastest loading on mobile data', maxSide: 640, videoBitsPerSecond: 550000, audioBitsPerSecond: 64000, fps: 24 },
  { id: 'balanced', label: 'Balanced (480p)', hint: 'Smooth & clear for patient reels', maxSide: 854, videoBitsPerSecond: 950000, audioBitsPerSecond: 96000, fps: 24 },
  { id: 'clear', label: 'Clear (720p)', hint: 'High clarity with smaller bitrate', maxSide: 1280, videoBitsPerSecond: 1700000, audioBitsPerSecond: 128000, fps: 30 },
];

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb < 10 ? mb.toFixed(2) : mb.toFixed(1)} MB`;
}

function getDataUrlByteSize(dataUrl) {
  const s = String(dataUrl || '');
  const idx = s.indexOf(',');
  if (idx === -1) return s.length;
  const b64 = s.slice(idx + 1);
  const pad = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((b64.length * 3) / 4) - pad);
}

function formatSavingsLabel(originalBytes, compressedBytes) {
  const pct = originalBytes > 0 ? Math.max(0, Math.round(((originalBytes - compressedBytes) / originalBytes) * 100)) : 0;
  if (compressedBytes >= originalBytes && originalBytes > 0) {
    return `${formatFileSize(originalBytes)} → ${formatFileSize(compressedBytes)} (already compact)`;
  }
  return `${formatFileSize(originalBytes)} → ${formatFileSize(compressedBytes)} (${pct}% smaller)`;
}

function _mcDataUrlToBlob(dataUrl) {
  const parts = String(dataUrl || '').split(',');
  const mimeMatch = (parts[0] || '').match(/data:([^;]+);base64/i);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(parts[1] || '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

function _mcEncodeBest(canvas, preferred, quality) {
  const q = Math.min(0.95, Math.max(0.25, quality));
  if (preferred === 'image/webp') {
    const webp = canvas.toDataURL('image/webp', q);
    if (webp.startsWith('data:image/webp')) {
      return { dataUrl: webp, mimeType: 'image/webp' };
    }
  }
  return { dataUrl: canvas.toDataURL('image/jpeg', q), mimeType: 'image/jpeg' };
}

function compressImageAdvanced(source, options) {
  const opts = options || {};
  const preferred = opts.format || 'image/webp';
  const originalBytes = typeof source === 'string' ? getDataUrlByteSize(source) : (source ? source.size : 0);
  return new Promise((resolve, reject) => {
    const startWithUrl = (srcUrl) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        try {
          const maxSide = Math.max(120, opts.maxWidth || 960);
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height, 1));
          let w = Math.max(1, Math.round(img.width * scale));
          let h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) { reject(new Error('Canvas unavailable')); return; }
          const draw = (dw, dh) => {
            canvas.width = dw;
            canvas.height = dh;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, dw, dh);
            ctx.drawImage(img, 0, 0, dw, dh);
          };
          draw(w, h);
          let q = Math.min(0.95, Math.max(0.25, opts.quality || 0.74));
          let enc = _mcEncodeBest(canvas, preferred, q);
          const targetMax = opts.targetMaxBytes;
          if (targetMax && enc.dataUrl.length > targetMax) {
            for (const nextQ of [0.68, 0.56, 0.46]) {
              if (enc.dataUrl.length <= targetMax) break;
              if (nextQ >= q) continue;
              q = nextQ;
              enc = _mcEncodeBest(canvas, preferred, q);
            }
            let pass = 0;
            while (enc.dataUrl.length > targetMax && pass < 2 && Math.max(w, h) > 280) {
              w = Math.max(1, Math.round(w * 0.78));
              h = Math.max(1, Math.round(h * 0.78));
              draw(w, h);
              enc = _mcEncodeBest(canvas, preferred, Math.min(q, 0.58));
              pass += 1;
            }
          }
          if (enc.mimeType === 'image/webp') {
            const jpgCheck = canvas.toDataURL('image/jpeg', q);
            if (jpgCheck.length < enc.dataUrl.length) enc = { dataUrl: jpgCheck, mimeType: 'image/jpeg' };
          }
          const blob = _mcDataUrlToBlob(enc.dataUrl);
          const compressedBytes = blob.size;
          const savedPct = originalBytes > 0 ? Math.max(0, Math.round(((originalBytes - compressedBytes) / originalBytes) * 100)) : 0;
          resolve({
            dataUrl: enc.dataUrl,
            blob,
            originalBytes,
            compressedBytes,
            savedPct,
            width: w,
            height: h,
            mimeType: enc.mimeType,
            ext: enc.mimeType === 'image/webp' ? 'webp' : 'jpg',
          });
        } catch (err) { reject(err); }
      };
      img.src = srcUrl;
    };
    if (typeof source === 'string') {
      startWithUrl(source);
    } else {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Read error'));
      reader.onload = () => startWithUrl(String(reader.result || ''));
      reader.readAsDataURL(source);
    }
  });
}

async function compressPhotoWithStats(file, maxWidth = 900, targetMaxBytes = 240000, quality = 0.78) {
  if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
    throw new Error('Unsupported image type');
  }
  const res = await compressImageAdvanced(file, { maxWidth, quality, format: 'image/webp', targetMaxBytes });
  if (res.dataUrl.length > 345000) throw new Error('Image too large');
  return res;
}

async function compressPhotoToDataUrl(file, maxWidth = 900, targetMaxBytes = 240000) {
  const res = await compressPhotoWithStats(file, maxWidth, targetMaxBytes);
  return res.dataUrl;
}

function isVideoCompressionSupported() {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') return false;
  const c = document.createElement('canvas');
  return typeof c.captureStream === 'function';
}

function _mcGetSupportedVideoMime() {
  if (typeof MediaRecorder === 'undefined') return { mimeType: '', ext: 'webm' };
  const list = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
    { mimeType: 'video/mp4', ext: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp9', ext: 'webm' },
    { mimeType: 'video/webm', ext: 'webm' },
  ];
  for (const c of list) {
    try { if (MediaRecorder.isTypeSupported(c.mimeType)) return c; } catch {}
  }
  return { mimeType: '', ext: 'webm' };
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function captureVideoPoster(file, seekSec = 0.5, maxWidth = 480) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    const cleanup = () => { video.pause(); video.removeAttribute('src'); video.load(); URL.revokeObjectURL(objectUrl); };
    video.onerror = () => { cleanup(); reject(new Error('Could not read video frame.')); };
    video.onloadedmetadata = () => {
      const targetTime = Math.min(Math.max(0.05, seekSec), Math.max(0.05, (video.duration || 1) - 0.1));
      try { video.currentTime = targetTime; } catch { video.currentTime = 0; }
    };
    video.onseeked = async () => {
      try {
        const vw = video.videoWidth || 480;
        const vh = video.videoHeight || 854;
        const scale = Math.min(1, maxWidth / Math.max(vw, vh, 1));
        const w = Math.max(1, Math.round(vw * scale));
        const h = Math.max(1, Math.round(vh * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable.');
        ctx.drawImage(video, 0, 0, w, h);
        const rawUrl = canvas.toDataURL('image/jpeg', 0.88);
        cleanup();
        const res = await compressImageAdvanced(rawUrl, { maxWidth, quality: 0.72, format: 'image/webp', targetMaxBytes: 58000 });
        resolve(res);
      } catch (err) { cleanup(); reject(err); }
    };
    video.src = objectUrl;
  });
}

async function compressVideoInBrowser(file, options, onProgress, signal) {
  if (!isVideoCompressionSupported()) {
    throw new Error('Your browser does not support in-browser video compression.');
  }
  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.src = objectUrl;
  video.playsInline = true;
  video.preload = 'auto';
  video.crossOrigin = 'anonymous';
  video.muted = false;
  video.volume = 1;
  await new Promise((resolve, reject) => {
    const onMeta = () => { video.removeEventListener('error', onErr); resolve(); };
    const onErr = () => { video.removeEventListener('loadedmetadata', onMeta); reject(new Error('Could not decode video file.')); };
    video.addEventListener('loadedmetadata', onMeta, { once: true });
    video.addEventListener('error', onErr, { once: true });
  });
  const durationSec = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
  const origW = video.videoWidth || 640;
  const origH = video.videoHeight || 360;
  const scale = Math.min(1, Math.max(240, options.maxSide || 854) / Math.max(origW, origH, 1));
  const outW = Math.max(2, Math.round((origW * scale) / 2) * 2);
  const outH = Math.max(2, Math.round((origH * scale) / 2) * 2);
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) { URL.revokeObjectURL(objectUrl); throw new Error('Canvas unavailable.'); }
  const fps = Math.max(15, Math.min(30, options.fps || 24));
  const canvasStream = canvas.captureStream(fps);
  const combinedTracks = [...canvasStream.getVideoTracks()];
  let audioCtx = null;
  let hasAudio = false;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      audioCtx = new AC();
      const src = audioCtx.createMediaElementSource(video);
      const dest = audioCtx.createMediaStreamDestination();
      src.connect(dest);
      const aTracks = dest.stream.getAudioTracks();
      if (aTracks.length > 0) { combinedTracks.push(...aTracks); hasAudio = true; }
      if (audioCtx.state === 'suspended') await audioCtx.resume().catch(() => {});
    }
  } catch {
    video.muted = true;
  }
  const combinedStream = new MediaStream(combinedTracks);
  const chosen = _mcGetSupportedVideoMime();
  const recOpts = { videoBitsPerSecond: options.videoBitsPerSecond, ...(hasAudio ? { audioBitsPerSecond: options.audioBitsPerSecond } : {}) };
  if (chosen.mimeType) recOpts.mimeType = chosen.mimeType;
  let recorder;
  try { recorder = new MediaRecorder(combinedStream, recOpts); } catch { recorder = new MediaRecorder(combinedStream); }
  const chunks = [];
  let rafId = 0;
  let finished = false;
  const cleanup = () => {
    if (rafId) cancelAnimationFrame(rafId);
    try { video.pause(); } catch {}
    combinedStream.getTracks().forEach((tr) => { try { tr.stop(); } catch {} });
    if (audioCtx) audioCtx.close().catch(() => {});
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(objectUrl);
  };
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      if (finished) return;
      finished = true;
      try { if (recorder.state !== 'inactive') recorder.stop(); } catch {}
      cleanup();
      reject(new Error('Compression cancelled.'));
    };
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
    recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
    recorder.onerror = () => {
      if (finished) return;
      finished = true;
      if (signal) signal.removeEventListener('abort', onAbort);
      cleanup();
      reject(new Error('Video encoding failed.'));
    };
    recorder.onstop = () => {
      if (finished) return;
      finished = true;
      if (signal) signal.removeEventListener('abort', onAbort);
      const mimeType = recorder.mimeType || chosen.mimeType || 'video/webm';
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: mimeType });
      cleanup();
      if (!blob.size) { reject(new Error('Compressed video was empty.')); return; }
      if (onProgress) onProgress(100);
      const savedPct = file.size > 0 ? Math.max(0, Math.round(((file.size - blob.size) / file.size) * 100)) : 0;
      resolve({ blob, objectUrl: URL.createObjectURL(blob), mimeType, ext, originalBytes: file.size, compressedBytes: blob.size, savedPct, width: outW, height: outH, durationSec, hasAudio });
    };
    const drawLoop = () => {
      if (finished || video.paused || video.ended) return;
      ctx.drawImage(video, 0, 0, outW, outH);
      if (durationSec > 0 && onProgress) onProgress(Math.min(99, Math.round((video.currentTime / durationSec) * 100)));
      rafId = requestAnimationFrame(drawLoop);
    };
    video.onended = () => {
      ctx.drawImage(video, 0, 0, outW, outH);
      try { if (recorder.state !== 'inactive') recorder.stop(); } catch {}
    };
    try { recorder.start(250); } catch { cleanup(); reject(new Error('Could not start video recorder.')); return; }
    video.play().then(() => { ctx.drawImage(video, 0, 0, outW, outH); drawLoop(); }).catch(() => {
      video.muted = true;
      video.play().then(() => { ctx.drawImage(video, 0, 0, outW, outH); drawLoop(); }).catch(() => {
        if (finished) return;
        finished = true;
        try { if (recorder.state !== 'inactive') recorder.stop(); } catch {}
        cleanup();
        reject(new Error('Could not play video for compression.'));
      });
    });
  });
}

// ============================================================
// PHASE 3: IMMUTABLE DEFAULTS FOR TREATMENTS & GUIDE VIDEOS
// ============================================================

const TREATMENT_CATEGORIES = ['core', 'digestive', 'lifestyle', 'women', 'pain'];

const DEFAULT_TREATMENT_IMAGE_BY_ID = Object.fromEntries(
  TREATMENTS.filter((item) => Boolean(item.image)).map((item) => [item.id, item.image])
);

const DEFAULT_POSTER_BY_ID = Object.fromEntries(
  GUIDE_VIDEOS.map((item) => [item.id, item.poster])
);

const DEFAULT_VIDEO_BY_ID = Object.fromEntries(
  GUIDE_VIDEOS.map((item) => [item.id, item.videoUrl])
);

function _p3CleanLoc(raw, fallback, maxLen) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  return {
    gu: (typeof obj.gu === 'string' ? obj.gu.trim() : fallback.gu).slice(0, maxLen) || fallback.gu,
    en: (typeof obj.en === 'string' ? obj.en.trim() : fallback.en).slice(0, maxLen) || fallback.en,
    hi: (typeof obj.hi === 'string' ? obj.hi.trim() : fallback.hi).slice(0, maxLen) || fallback.hi,
  };
}

function _p3CleanLocArray(raw, maxItems, maxLen) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (let i = 0; i < raw.length && out.length < maxItems; i++) {
    const obj = raw[i] && typeof raw[i] === 'object' ? raw[i] : {};
    const gu = typeof obj.gu === 'string' ? obj.gu.trim().slice(0, maxLen) : '';
    const en = typeof obj.en === 'string' ? obj.en.trim().slice(0, maxLen) : '';
    const hi = typeof obj.hi === 'string' ? obj.hi.trim().slice(0, maxLen) : '';
    if (gu || en || hi) {
      out.push({ gu: gu || en || hi, en: en || gu || hi, hi: hi || gu || en });
    }
  }
  return out;
}

function resolveTreatmentImage(raw, fallbackId) {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (val.startsWith('asset:treatment:')) {
    const id = val.slice('asset:treatment:'.length);
    return DEFAULT_TREATMENT_IMAGE_BY_ID[id] || '';
  }
  if (/^https:\/\//i.test(val) || /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val)) {
    return val;
  }
  if (fallbackId && DEFAULT_TREATMENT_IMAGE_BY_ID[fallbackId] && val === DEFAULT_TREATMENT_IMAGE_BY_ID[fallbackId]) {
    return val;
  }
  return '';
}

function serializeTreatmentImage(raw, fallbackId) {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (val.startsWith('asset:treatment:')) return val;
  for (const [id, assetUrl] of Object.entries(DEFAULT_TREATMENT_IMAGE_BY_ID)) {
    if (val === assetUrl) return `asset:treatment:${id}`;
  }
  if (fallbackId && DEFAULT_TREATMENT_IMAGE_BY_ID[fallbackId] && val === DEFAULT_TREATMENT_IMAGE_BY_ID[fallbackId]) {
    return `asset:treatment:${fallbackId}`;
  }
  if (/^https:\/\//i.test(val) || /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val)) {
    return val;
  }
  return '';
}

function cloneDefaultTreatments() {
  return TREATMENTS.map((item) => ({
    id: item.id,
    title: cloneLocalizedText(item.title),
    shortDesc: cloneLocalizedText(item.shortDesc),
    category: item.category,
    ...(typeof item.spriteIndex === 'number' ? { spriteIndex: item.spriteIndex } : {}),
    ...(item.image ? { image: item.image } : {}),
    isCoreCard: Boolean(item.isCoreCard),
    doshaNote: cloneLocalizedText(item.doshaNote),
    symptoms: item.symptoms.map(cloneLocalizedText),
    careApproach: item.careApproach.map(cloneLocalizedText),
    dietTips: {
      prefer: item.dietTips.prefer.map(cloneLocalizedText),
      avoid: item.dietTips.avoid.map(cloneLocalizedText),
    },
    durationNote: cloneLocalizedText(item.durationNote),
  }));
}

function sanitizeTreatments(raw, forFirestore = false) {
  const arr = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray(raw.items)
      ? raw.items
      : [];
  const items = [];
  const seen = new Set();

  for (let i = 0; i < arr.length && items.length < 24; i++) {
    const row = arr[i];
    if (!row || typeof row !== 'object') continue;
    const rawId = typeof row.id === 'string' ? row.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) : '';
    const id = rawId && !seen.has(rawId) ? rawId : `tr_${Date.now()}_${i}`;
    seen.add(id);

    const category = TREATMENT_CATEGORIES.includes(row.category) ? row.category : 'core';
    const img = forFirestore
      ? serializeTreatmentImage(row.image, id)
      : resolveTreatmentImage(row.image, id);
    const spriteIndex =
      typeof row.spriteIndex === 'number' && row.spriteIndex >= 0 && row.spriteIndex <= 5
        ? Math.floor(row.spriteIndex)
        : undefined;
    const dietSrc = row.dietTips && typeof row.dietTips === 'object' ? row.dietTips : {};

    items.push({
      id,
      title: _p3CleanLoc(row.title, { gu: 'નવી સારવાર', en: 'New Treatment', hi: 'नया उपचार' }, 90),
      shortDesc: _p3CleanLoc(row.shortDesc, { gu: 'ટૂંકી માહિતી અહીં લખો.', en: 'Add short description here.', hi: 'संक्षिप्त विवरण यहाँ लिखें।' }, 260),
      category,
      ...(spriteIndex !== undefined ? { spriteIndex } : {}),
      ...(img ? { image: img } : {}),
      isCoreCard: row.isCoreCard !== false,
      doshaNote: _p3CleanLoc(row.doshaNote, { gu: 'પ્રકૃતિ અનુસાર વ્યક્તિગત માર્ગદર્શન.', en: 'Personalized Prakriti-aligned guidance.', hi: 'प्रकृति अनुसार व्यक्तिगत मार्गदर्शन।' }, 240),
      symptoms: _p3CleanLocArray(row.symptoms, 8, 160),
      careApproach: _p3CleanLocArray(row.careApproach, 8, 180),
      dietTips: {
        prefer: _p3CleanLocArray(dietSrc.prefer, 6, 160),
        avoid: _p3CleanLocArray(dietSrc.avoid, 6, 160),
      },
      durationNote: _p3CleanLoc(row.durationNote, { gu: 'ડૉક્ટરની સલાહ મુજબ સમયગાળો.', en: 'Duration guided by physician review.', hi: 'चिकित्सक परामर्श के अनुसार अवधि।' }, 200),
    });
  }

  if (items.length === 0) {
    const def = cloneDefaultTreatments();
    return forFirestore
      ? def.map((it) => (it.image ? { ...it, image: serializeTreatmentImage(it.image, it.id) } : it))
      : def;
  }
  return items;
}

function getYouTubeId(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

function getYouTubeEmbedUrl(rawUrl) {
  const id = getYouTubeId(rawUrl);
  return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : null;
}

function getYouTubeThumbUrl(rawUrl) {
  const id = getYouTubeId(rawUrl);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

function resolveVideoPoster(raw, fallbackId, videoUrl) {
  const val = String(raw || '').trim();
  if (val.startsWith('asset:poster:')) {
    const id = val.slice('asset:poster:'.length);
    return DEFAULT_POSTER_BY_ID[id] || '';
  }
  if (/^https:\/\//i.test(val) || /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val)) {
    return val;
  }
  if (fallbackId && DEFAULT_POSTER_BY_ID[fallbackId] && (!val || val.startsWith('/assets/') || val.startsWith('./assets/'))) {
    return DEFAULT_POSTER_BY_ID[fallbackId];
  }
  return getYouTubeThumbUrl(videoUrl) || '';
}

function serializeVideoPoster(raw, fallbackId) {
  const val = String(raw || '').trim();
  if (!val) {
    return fallbackId && DEFAULT_POSTER_BY_ID[fallbackId] ? `asset:poster:${fallbackId}` : '';
  }
  if (val.startsWith('asset:poster:')) return val;
  for (const [id, url] of Object.entries(DEFAULT_POSTER_BY_ID)) {
    if (val === url) return `asset:poster:${id}`;
  }
  if (/^https:\/\//i.test(val) || /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val)) {
    return val;
  }
  return fallbackId && DEFAULT_POSTER_BY_ID[fallbackId] ? `asset:poster:${fallbackId}` : '';
}

function resolveVideoUrl(raw, fallbackId) {
  const val = String(raw || '').trim();
  if (val.startsWith('asset:video:')) {
    const id = val.slice('asset:video:'.length);
    return DEFAULT_VIDEO_BY_ID[id] || '';
  }
  if (/^https:\/\//i.test(val)) return val;
  if (fallbackId && DEFAULT_VIDEO_BY_ID[fallbackId] && (!val || val.startsWith('/assets/') || val.startsWith('./assets/'))) {
    return DEFAULT_VIDEO_BY_ID[fallbackId];
  }
  return '';
}

function serializeVideoUrl(raw, fallbackId) {
  const val = String(raw || '').trim();
  if (!val) {
    return fallbackId && DEFAULT_VIDEO_BY_ID[fallbackId] ? `asset:video:${fallbackId}` : '';
  }
  if (val.startsWith('asset:video:')) return val;
  for (const [id, url] of Object.entries(DEFAULT_VIDEO_BY_ID)) {
    if (val === url) return `asset:video:${id}`;
  }
  if (/^https:\/\//i.test(val)) return val;
  return fallbackId && DEFAULT_VIDEO_BY_ID[fallbackId] ? `asset:video:${fallbackId}` : '';
}

function cloneDefaultGuideVideos() {
  return GUIDE_VIDEOS.map((item) => ({
    id: item.id,
    title: cloneLocalizedText(item.title),
    summary: cloneLocalizedText(item.summary),
    duration: item.duration,
    poster: item.poster,
    videoUrl: item.videoUrl,
    relatedTopicId: item.relatedTopicId,
    ...(item.thumbPosition ? { thumbPosition: item.thumbPosition } : {}),
  }));
}

function sanitizeGuideVideos(raw, forFirestore = false) {
  const arr = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray(raw.items)
      ? raw.items
      : [];
  const items = [];
  const seen = new Set();

  for (let i = 0; i < arr.length && items.length < 30; i++) {
    const row = arr[i];
    if (!row || typeof row !== 'object') continue;
    const rawId = typeof row.id === 'string' ? row.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) : '';
    const id = rawId && !seen.has(rawId) ? rawId : `vid_${Date.now()}_${i}`;
    seen.add(id);

    const videoUrl = forFirestore
      ? serializeVideoUrl(row.videoUrl, id)
      : resolveVideoUrl(row.videoUrl, id);
    const poster = forFirestore
      ? serializeVideoPoster(row.poster, id)
      : resolveVideoPoster(row.poster, id, videoUrl);

    items.push({
      id,
      title: _p3CleanLoc(row.title, { gu: 'નવો વિડિયો', en: 'New Video', hi: 'नया वीडियो' }, 120),
      summary: _p3CleanLoc(row.summary, { gu: 'દર્દીનો અનુભવ વિડિયો.', en: 'Patient experience video.', hi: 'मरीज़ का अनुभव वीडियो।' }, 280),
      duration: typeof row.duration === 'string' ? row.duration.trim().slice(0, 16) || '0:30' : '0:30',
      poster,
      videoUrl,
      relatedTopicId: typeof row.relatedTopicId === 'string' ? row.relatedTopicId.trim().slice(0, 40) : '',
      thumbPosition: row.thumbPosition === 'center' ? 'center' : 'top',
    });
  }
  return items;
}

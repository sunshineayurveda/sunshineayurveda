import type { LocalizedText } from '../types';

export type BodyViewSide = 'front' | 'back';

export interface BodyTherapyItem {
  name: LocalizedText;
  duration: LocalizedText;
  description: LocalizedText;
}

export interface BodyMapZone {
  id: 'head' | 'skin' | 'respiratory' | 'digestion' | 'women' | 'spine' | 'joints';
  defaultView: BodyViewSide;
  /** Pin position (%) inside the 320x520 SVG container */
  coords: {
    front?: { x: number; y: number };
    back?: { x: number; y: number };
  };
  shortLabel: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  dosha: LocalizedText;
  symptoms: LocalizedText[];
  therapies: BodyTherapyItem[];
  homeTip: LocalizedText;
  bookingTopic: LocalizedText;
  relatedTreatmentId?: string;
}

export const BODY_MAP_ZONES: BodyMapZone[] = [
  {
    id: 'head',
    defaultView: 'front',
    coords: {
      front: { x: 50, y: 10 },
      back: { x: 50, y: 10 },
    },
    shortLabel: { gu: 'માથું અને વાળ', en: 'Head & Hair', hi: 'सिर व बाल' },
    title: {
      gu: 'માથું, ઊંઘ અને વાળની સંભાળ',
      en: 'Head, Stress, Sleep & Hair Care',
      hi: 'सिरदर्द, नींद व बालों की देखभाल',
    },
    subtitle: {
      gu: 'માઈગ્રેન, માનસિક થાક, અનિદ્રા અને વાળ ખરવાની મૂળ સારવાર',
      en: 'Calming root-cause therapies for migraine, stress, poor sleep & hair fall',
      hi: 'माइग्रेन, तनाव, अनिद्रा और बाल झड़ने का जड़ से आयुर्वेदिक उपचार',
    },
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
        description: {
          gu: 'કપાળ પર હૂંફાળા ઔષધિય તેલની ધીમી ધારા દ્વારા નર્વસ સિસ્ટમને ઊંડો આરામ અને શાંત ઊંઘ.',
          en: 'Steady stream of warm medicated oil over the forehead to soothe nerves, stress & insomnia.',
          hi: 'माथे पर गुनगुने औषधीय तेल की धार से तंत्रिका तंत्र को गहरी शांति व बेहतर नींद।',
        },
      },
      {
        name: { gu: 'નસ્ય ચિકિત્સા (Nasya)', en: 'Nasya Therapy', hi: 'नस्य चिकित्सा' },
        duration: { gu: '20 મિનિટ', en: '20 min', hi: '20 मिनट' },
        description: {
          gu: 'નાક દ્વારા ઔષધિય ટીપાં આપવાની ક્રિયા જે માથાનો દુખાવો, સાઈનસ અને વાળના મૂળને પોષણ આપે છે.',
          en: 'Herbal nasal drops that clear cranial channels, ease migraines & nourish hair roots.',
          hi: 'नाक से औषधीय तेल की बूंदें जो सिरदर्द, साइनस व बालों की जड़ों को पोषण देती हैं।',
        },
      },
    ],
    homeTip: {
      gu: 'રાત્રે સૂતા પહેલાં તળિયા અને માથામાં શુદ્ધ બ્રાહ્મી કે કોપરેલ તેલથી હળવી માલિશ કરો અને સ્ક્રીન ટાઈમ ઘટાડો.',
      en: 'Massage scalp & soles gently with lukewarm Brahmi or coconut oil before sleep and limit late screens.',
      hi: 'सोने से पहले सिर व तलवों पर हल्का गुनगुना ब्राह्मी या नारियल तेल लगाएं।',
    },
    bookingTopic: {
      gu: 'માથું / માઈગ્રેન / શિરોધારા',
      en: 'Head / Migraine / Shirodhara',
      hi: 'सिरदर्द / माइग्रेन / शिरोधारा',
    },
    relatedTreatmentId: 'skin-hair',
  },
  {
    id: 'skin',
    defaultView: 'front',
    coords: {
      front: { x: 35, y: 21 },
    },
    shortLabel: { gu: 'ત્વચા અને ચહેરો', en: 'Skin & Face', hi: 'त्वचा व चेहरा' },
    title: {
      gu: 'ચહેરો, ત્વચા અને રક્તશુદ્ધિ',
      en: 'Skin, Acne, Eczema & Detox',
      hi: 'त्वचा, मुंहासे व रक्त शुद्धि',
    },
    subtitle: {
      gu: 'ખીલ, ખંજવાળ, દાદર, સોરાયસિસ અને એલર્જી માટે પિત્ત–રક્ત સંતુલન',
      en: 'Internal Rakta-Pitta purification for clear, calm, resilient skin',
      hi: 'मुंहासे, खुजली, एलर्जी व सोरायसिस के लिए पित्त-रक्त संतुलन',
    },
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
        description: {
          gu: 'મંજીષ્ઠા, ચંદન અને લીમડા જેવી ઠંડક આપતી વનસ્પતિઓનો તાજો લેપ જે સોજો અને લાલાશ ઘટાડે છે.',
          en: 'Fresh cooling botanical pastes (Manjistha, Neem, Sandalwood) to calm inflammation.',
          hi: 'मंजिष्ठा, नीम व चंदन का शीतल लेप जो जलन और लालिमा को शांत करता है।',
        },
      },
      {
        name: { gu: 'શોધન અને રક્તમોક્ષણ સલાહ', en: 'Shodhana & Detox Plan', hi: 'शोधन एवं रक्त शुद्धि' },
        duration: { gu: 'ડૉક્ટર માર્ગદર્શન', en: 'Doctor-guided', hi: 'डॉक्टर मार्गदर्शन' },
        description: {
          gu: 'રક્તમાંથી ઉષ્ણતા અને અશુદ્ધિ દૂર કરીને માત્ર બહારથી નહીં, અંદરથી ત્વચાને સાફ કરવાની પદ્ધતિ.',
          en: 'Internal toxin & Pitta-heat clearance so flare-ups reduce from the root.',
          hi: 'रक्त से गर्मी व विषाक्त तत्व निकालकर भीतर से त्वचा को स्वच्छ करने की विधि।',
        },
      },
    ],
    homeTip: {
      gu: 'દહીં સાથે કેળું, અતિ તીખું-તળેલું અને રાત્રે ઉજાગરા ટાળો; સવારે ધાણાનું પાણી પીવું લાભદાયક છે.',
      en: 'Avoid sour-fermented foods, excess chilies & late nights; soaked coriander-seed water cools Pitta.',
      hi: 'अधिक तीखा, तला व खट्टा भोजन टालें; सुबह धनिया पानी पीना लाभकारी है।',
    },
    bookingTopic: {
      gu: 'ત્વચા / ખીલ / એલર્જી સારવાર',
      en: 'Skin Care & Detox Consultation',
      hi: 'त्वचा एवं रक्त शुद्धि परामर्श',
    },
    relatedTreatmentId: 'skin-hair',
  },
  {
    id: 'respiratory',
    defaultView: 'front',
    coords: {
      front: { x: 50, y: 28 },
    },
    shortLabel: { gu: 'છાતી અને શ્વાસ', en: 'Sinus & Chest', hi: 'साइनस व छाती' },
    title: {
      gu: 'સાઈનસ, શરદી, કફ અને શ્વાસ',
      en: 'Sinus, Allergies & Respiratory Care',
      hi: 'साइनस, सर्दी व श्वसन देखभाल',
    },
    subtitle: {
      gu: 'જૂની શરદી, નાક બંધ રહેવું, અસ્થમા અને રોગપ્રતિકારક શક્તિ માટે કફ-શુદ્ધિ',
      en: 'Kapha-balancing cleanses to clear airways & strengthen seasonal immunity',
      hi: 'पुरानी सर्दी, एलर्जी, दमा व रोग-प्रतिरोधक क्षमता के लिए कफ शुद्धि',
    },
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
        description: {
          gu: 'છાતી અને સાઈનસમાં જમા થયેલો જૂનો કફ સુરક્ષિત રીતે બહાર કાઢવાની મુખ્ય પંચકર્મ ચિકિત્સા.',
          en: 'Classical Panchakarma cleanse to expel deep-seated Kapha from upper airways.',
          hi: 'छाती व साइनस में जमे पुराने कफ को सुरक्षित निकालने की प्रमुख पंचकर्म विधि।',
        },
      },
      {
        name: { gu: 'ઔષધિય વરાળ અને નસ્ય', en: 'Herbal Steam & Nasya', hi: 'औषधीय भाप व नस्य' },
        duration: { gu: '25–30 મિનિટ', en: '25–30 min', hi: '25–30 मिनट' },
        description: {
          gu: 'અજમો-તુલસીની વરાળ અને હળવા તેલના નસ્યથી શ્વાસનળી ખુલ્લી થાય છે.',
          en: 'Gentle medicated steam & nasal drops to decongest sinuses naturally.',
          hi: 'अजवाइन-तुलसी भाप व नस्य से साइनस व श्वसन मार्ग साफ होते हैं।',
        },
      },
    ],
    homeTip: {
      gu: 'સવારે હૂંફાળા પાણીમાં ચપટી સૂંઠ કે તુલસીના પાન લેવાં અને ફ્રિજનું ઠંડું પાણી-દહીં ટાળવું.',
      en: 'Sip warm water with ginger/tulsi in the morning; avoid chilled drinks and curd at night.',
      hi: 'सुबह गुनगुना पानी व तुलसी-अदरक लें; रात में दही व ठंडे पेय से बचें।',
    },
    bookingTopic: {
      gu: 'સાઈનસ / કફ / વમન ચિકિત્સા',
      en: 'Sinus / Respiratory / Vamana',
      hi: 'साइनस / कफ / वमन चिकित्सा',
    },
  },
  {
    id: 'digestion',
    defaultView: 'front',
    coords: {
      front: { x: 50, y: 41 },
    },
    shortLabel: { gu: 'પેટ અને પાચન', en: 'Digestion & Piles', hi: 'पेट व पाचन' },
    title: {
      gu: 'પેટ, કબજિયાત, એસિડિટી અને હરસ-મસા',
      en: 'Digestion, Acidity, Constipation & Piles',
      hi: 'पेट, कब्ज, एसिडिटी व बवासीर',
    },
    subtitle: {
      gu: 'પાચન અગ્નિ સુધારી ગેસ, આફરો, કબજિયાત અને મસાની મૂળ સારવાર',
      en: 'Restoring digestive fire (Agni) to heal bloating, constipation & piles smoothly',
      hi: 'पाचन अग्नि को मजबूत कर गैस, कब्ज व बवासीर का जड़ से समाधान',
    },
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
        description: {
          gu: 'લિવર અને આંતરડાની ગરમી તથા આમ દૂર કરીને એસિડિટી અને ત્વચા-પાચનના રોગોમાં ઉત્તમ પરિણામ.',
          en: 'Gentle purgation therapy that clears liver/gut Pitta and resets metabolism.',
          hi: 'लिवर व आंतों की गर्मी शांत कर पाचन और अम्लपित्त को संतुलित करने की विधि।',
        },
      },
      {
        name: { gu: 'બસ્તિ અને નોન-સર્જિકલ પાયલ્સ સલાહ', en: 'Basti & Piles Care', hi: 'बस्ति व बवासीर केयर' },
        duration: { gu: '30–40 મિનિટ', en: '30–40 min', hi: '30–40 मिनट' },
        description: {
          gu: 'આદત ન પડે તેવી ઔષધિય સારવાર અને આંતરડાને લુબ્રિકેટ કરતી બસ્તિ ચિકિત્સા.',
          en: 'Non-habit-forming herbal remedies & soothing colon therapy tailored by stage.',
          hi: 'आदत न डालने वाली औषधियाँ व आंतों को पोषण देने वाली बस्ति चिकित्सा।',
        },
      },
    ],
    homeTip: {
      gu: 'સવારે પલાળેલી કાળી દ્રાક્ષ અને બપોરના ભોજન બાદ શેકેલા જીરાની તાજી છાશ લેવાનું રાખો.',
      en: 'Take soaked black raisins in the morning and fresh cumin buttermilk after lunch.',
      hi: 'सुबह भीगी काली किशमिश और दोपहर भोजन के बाद जीरा युक्त छाछ लें।',
    },
    bookingTopic: {
      gu: 'પાચન / કબજિયાત / વિરેચન / હરસ',
      en: 'Digestion / Constipation / Piles Care',
      hi: 'पाचन / कब्ज / बवासीर परामर्श',
    },
    relatedTreatmentId: 'constipation',
  },
  {
    id: 'women',
    defaultView: 'front',
    coords: {
      front: { x: 50, y: 52 },
    },
    shortLabel: { gu: 'મહિલા સ્વાસ્થ્ય', en: 'Women & PCOD', hi: 'महिला स्वास्थ्य' },
    title: {
      gu: 'મહિલા સ્વાસ્થ્ય, PCOD અને હોર્મોન સંતુલન',
      en: 'Women’s Wellness, PCOD & Hormonal Care',
      hi: 'महिला स्वास्थ्य, PCOD व हार्मोन संतुलन',
    },
    subtitle: {
      gu: 'અનિયમિત માસિક, દુખાવો, PCOD/PCOS અને ગર્ભાશયની તંદુરસ્તી માટે સૌમ્ય સારવાર',
      en: 'Non-hormonal Ayurvedic support for cycle regularity, PCOD & reproductive wellness',
      hi: 'अनियमित मासिक धर्म, PCOD व प्रजनन स्वास्थ्य के लिए सौम्य आयुर्वेदिक देखभाल',
    },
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
        description: {
          gu: 'અપાન વાયુને સંતુલિત કરી ગર્ભાશય અને હોર્મોનલ ચક્રને કુદરતી બળ આપતી ખાસ આયુર્વેદિક ચિકિત્સા.',
          en: 'Classical Panchakarma support to harmonize Apana Vata & natural pelvic rhythm.',
          hi: 'अपान वायु को संतुलित कर हार्मोनल और गर्भाशय स्वास्थ्य को बल देने वाली चिकित्सा।',
        },
      },
      {
        name: { gu: 'પ્રકૃતિ મુજબ હોર્મોનલ આહાર-ઔષધ', en: 'Cycle-Aware Herbal Care', hi: 'चक्र अनुसार औषध-आहार' },
        duration: { gu: '4–12 અઠવાડિયા', en: '4–12 weeks', hi: '4–12 सप्ताह' },
        description: {
          gu: 'દર્દીના રિપોર્ટ અને નાડી પરીક્ષણ મુજબ કફ અને મેદ ઘટાડતી ઔષધિય દવાઓ અને યોગ સલાહ.',
          en: 'Personalized herbs, seed-cycling meals & gentle yoga aligned to your reports.',
          hi: 'रिपोर्ट और नाड़ी परीक्षण अनुसार औषधियाँ, आहार एवं योग सलाह।',
        },
      },
    ],
    homeTip: {
      gu: 'પેકેટ ફૂડ, ખાંડ અને બેઠાડુ જીવન ઘટાડીને રોજ 25 મિનિટ ઝડપી ચાલવું અને બટરફ્લાય-બદ્ધકોણાસન કરવું.',
      en: 'Cut refined sugar & packaged snacks; practice 25 min brisk walking & Baddha Konasana daily.',
      hi: 'पैकेट फूड और चीनी कम करें; रोज़ 25 मिनट तेज़ चलें व बद्धकोणासन करें।',
    },
    bookingTopic: {
      gu: 'PCOD / મહિલા સ્વાસ્થ્ય સલાહ',
      en: 'PCOD / Women’s Wellness Care',
      hi: 'PCOD / महिला स्वास्थ्य परामर्श',
    },
    relatedTreatmentId: 'pcod',
  },
  {
    id: 'spine',
    defaultView: 'back',
    coords: {
      back: { x: 50, y: 44 },
    },
    shortLabel: { gu: 'કમર અને કરોડરજ્જુ', en: 'Back & Spine', hi: 'कमर व रीढ़' },
    title: {
      gu: 'કમરનો દુખાવો, સાયટિકા અને સ્લિપ ડિસ્ક',
      en: 'Lower Back, Spine & Sciatica Care',
      hi: 'कमर दर्द, साइटिका व स्लिप डिस्क',
    },
    subtitle: {
      gu: 'કમર, ગરદન અને નસ દબાવાના દુખાવામાં હૂંફાળી તેલ-સ્વેદન ચિકિત્સાથી કુદરતી રાહત',
      en: 'Targeted warm-oil pooling & spinal nourishment to ease stiffness & nerve compression',
      hi: 'कमर, गर्दन व नस दबने के दर्द में गुनगुने तेल व स्वेदन से प्राकृतिक राहत',
    },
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
        description: {
          gu: 'કમર અથવા ગરદન પર અડદના લોટની પાળ બનાવી હૂંફાળું ઔષધિય તેલ રાખવાની ખાસ પંચકર્મ સારવાર.',
          en: 'Warm medicated oil retained in a herbal dough ring over the lumbar or cervical spine.',
          hi: 'कमर या गर्दन पर औषधीय तेल का कुंड बनाकर गहरी सिंकाई व पोषण देने की विधि।',
        },
      },
      {
        name: { gu: 'પત્ર પિંડ સ્વેદ અને અભ્યંગ', en: 'Patra Pinda Swedana', hi: 'पत्र पिंड स्वेद' },
        duration: { gu: '45 મિનિટ', en: '45 min', hi: '45 मिनट' },
        description: {
          gu: 'ઔષધિય પાંદડાંની ગરમ પોટલી વડે શેક અને માલિશ જેથી સ્નાયુઓની જકડાહટ તરત ઘટે.',
          en: 'Warm herbal-leaf poultice massage that melts deep muscular knots & relieves nerve tension.',
          hi: 'औषधीय पत्तियों की गरम पोटली से सिंकाई जो मांसपेशियों की जकड़न कम करती है।',
        },
      },
    ],
    homeTip: {
      gu: 'વધારે નરમ ગાદલાને બદલે સમતલ ગાદલા પર સૂઓ અને વજન ઊંચકતી વખતે કમર સીધી રાખો.',
      en: 'Sleep on a medium-firm mattress and avoid sudden forward bending while lifting weights.',
      hi: 'अधिक नरम गद्दे से बचें और झुककर भारी सामान उठाते समय कमर सीधी रखें।',
    },
    bookingTopic: {
      gu: 'કમરનો દુખાવો / કટિ બસ્તિ / સાયટિકા',
      en: 'Back Pain / Kati Basti / Sciatica',
      hi: 'कमर दर्द / कटि बस्ति / साइटिका',
    },
    relatedTreatmentId: 'joint-pain',
  },
  {
    id: 'joints',
    defaultView: 'front',
    coords: {
      front: { x: 42, y: 74 },
      back: { x: 58, y: 74 },
    },
    shortLabel: { gu: 'ઘૂંટણ અને સાંધા', en: 'Knees & Joints', hi: 'घुटने व जोड़' },
    title: {
      gu: 'ઘૂંટણ અને સાંધાનો દુખાવો',
      en: 'Knee & Joint Pain Mobility Care',
      hi: 'घुटने व जोड़ों के दर्द की देखभाल',
    },
    subtitle: {
      gu: 'સંધિવા, ઘસારો, સોજો અને સવારની જકડાહટમાં સાંધાઓને લુબ્રિકેટ કરતી ચિકિત્સા',
      en: 'Nourishing joint lubrication & swelling relief for arthritis & knee stiffness',
      hi: 'गठिया, घुटनों के घिसाव, सूजन व जकड़न में जोड़ों को पोषण देने वाला उपचार',
    },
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
        description: {
          gu: 'ઘૂંટણની આસપાસ હૂંફાળા ઔષધિય તેલનો કુંડ રાખી સાંધાના કાર્ટિલેજને લુબ્રિકેટ કરવાની સારવાર.',
          en: 'Warm medicated oil bath directly over the knee joint to nourish cartilage & ease friction.',
          hi: 'घुटनों के चारों ओर गुनगुने तेल का कुंड बनाकर कार्टिलेज को पोषण देने की चिकित्सा।',
        },
      },
      {
        name: { gu: 'પોટલી સ્વેદન અને લેપ', en: 'Potli Swedana & Lepa', hi: 'पोटली स्वेदन व लेप' },
        duration: { gu: '35 મિનિટ', en: '35 min', hi: '35 मिनट' },
        description: {
          gu: 'વાળુ કે સોજા મુજબ સૂકી રેતી-ઔષધિ કે તેલની પોટલીથી શેક જેનાથી દુખાવો અને સોજો બંને ઘટે છે.',
          en: 'Customized dry or oil-infused herbal bundle fomentation to soothe swelling & stiffness.',
          hi: 'सूजन व दर्द के अनुसार सूखी या तेल युक्त औषधीय पोटली से सिंकाई।',
        },
      },
    ],
    homeTip: {
      gu: 'સવારે હળવી ગરમ પાણીની શેક સાથે 1 ચમચી હળદર-મેથી-સૂંઠની ફાકી (ડૉક્ટરની સલાહ મુજબ) અને ખાટું દહીં-અડદ ટાળવું.',
      en: 'Apply gentle dry/warm fomentation; reduce sour curd, chilled drinks & heavy pulses.',
      hi: 'जोड़ों पर हल्की गरम सिंकाई करें; खट्टा दही, ठंडे पेय व भारी दालें कम लें।',
    },
    bookingTopic: {
      gu: 'ઘૂંટણ / સાંધા / જાનુ બસ્તિ',
      en: 'Knee / Joint Pain / Janu Basti',
      hi: 'घुटने / जोड़ दर्द / जानु बस्ति',
    },
    relatedTreatmentId: 'joint-pain',
  },
];

import type {
  AppointmentRecord,
  BlockedDateRule,
  BlockedDateSession,
  ClinicConfig,
  Lang,
  LocalizedText,
} from '../types';

export const MAX_BLOCKED_DATES = 60;

export function getTodayISTDate(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')?.value ?? '2025';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

export function sanitizeBlockedDates(raw: unknown): BlockedDateRule[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: BlockedDateRule[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const date = typeof obj.date === 'string' ? obj.date.trim() : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;

    const rawSession = typeof obj.session === 'string' ? obj.session : 'full';
    const session: BlockedDateSession =
      rawSession === 'morning' || rawSession === 'evening' ? rawSession : 'full';

    const rawId =
      typeof obj.id === 'string' && obj.id.trim()
        ? obj.id.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64)
        : `blk-${date}-${session}`;
    const id = rawId || `blk-${date}-${session}`;
    if (seen.has(id)) continue;
    seen.add(id);

    const reason = (typeof obj.reason === 'string' ? obj.reason : '')
      .trim()
      .slice(0, 160);

    out.push({ id, date, session, reason });
    if (out.length >= MAX_BLOCKED_DATES) break;
  }

  return out.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    const rank: Record<BlockedDateSession, number> = { full: 0, morning: 1, evening: 2 };
    return rank[a.session] - rank[b.session];
  });
}

export interface BlockedDateInfo {
  isFullDayClosed: boolean;
  isMorningClosed: boolean;
  isEveningClosed: boolean;
  rules: BlockedDateRule[];
  primaryReason: string;
}

export function getBlockedDateInfo(
  config: Pick<ClinicConfig, 'blockedDates'>,
  dateISO: string
): BlockedDateInfo {
  const rules = (config.blockedDates || []).filter((r) => r.date === dateISO);
  const isFullDayClosed = rules.some((r) => r.session === 'full');
  const isMorningClosed = isFullDayClosed || rules.some((r) => r.session === 'morning');
  const isEveningClosed = isFullDayClosed || rules.some((r) => r.session === 'evening');
  const primaryReason =
    rules.find((r) => r.session === 'full' && r.reason)?.reason ||
    rules.find((r) => r.reason)?.reason ||
    '';

  return {
    isFullDayClosed,
    isMorningClosed,
    isEveningClosed,
    rules,
    primaryReason,
  };
}

export function getUpcomingBlockedDates(
  config: Pick<ClinicConfig, 'blockedDates'>,
  daysAhead = 14
): BlockedDateRule[] {
  const today = getTodayISTDate();
  const limitDate = addDaysISO(today, daysAhead);
  return sanitizeBlockedDates(config.blockedDates).filter(
    (r) => r.date >= today && r.date <= limitDate
  );
}

export function addDaysISO(dateISO: string, days: number): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(Date.UTC(y || 2025, (m || 1) - 1, (d || 1) + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function formatShortDateIN(dateISO: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return dateISO;
  const [y, m, d] = dateISO.split('-');
  return `${d}/${m}/${y}`;
}

export function formatSessionLabel(session: BlockedDateSession, lang: Lang = 'en'): string {
  if (session === 'full') {
    return lang === 'gu'
      ? 'આખો દિવસ બંધ'
      : lang === 'hi'
        ? 'पूरा दिन बंद'
        : 'Full Day Closed';
  }
  if (session === 'morning') {
    return lang === 'gu'
      ? 'ફક્ત સવારની OPD બંધ'
      : lang === 'hi'
        ? 'केवल सुबह की OPD बंद'
        : 'Morning OPD Closed';
  }
  return lang === 'gu'
    ? 'ફક્ત સાંજની OPD બંધ'
    : lang === 'hi'
      ? 'केवल शाम की OPD बंद'
      : 'Evening OPD Closed';
}

export type WhatsAppTemplateKey = 'confirm' | 'reminder' | 'followup' | 'timing';

export const WHATSAPP_TEMPLATE_LABELS: Record<WhatsAppTemplateKey, { en: string; gu: string; hi: string }> = {
  confirm: { en: 'Confirm', gu: 'કન્ફર્મ', hi: 'कन्फर्म' },
  reminder: { en: 'Reminder', gu: 'રિમાઇન્ડર', hi: 'रिमाइंडर' },
  followup: { en: 'Follow-up', gu: 'ફોલો-અપ', hi: 'फ़ॉलो-अप' },
  timing: { en: 'Timing', gu: 'સમય ફેરફાર', hi: 'समय बदलाव' },
};

function getModeText(mode: AppointmentRecord['mode'], lang: Lang): string {
  if (mode === 'online') {
    return lang === 'gu' ? 'ઓનલાઈન વિડિયો' : lang === 'hi' ? 'ऑनलाइन वीडियो' : 'Online Video';
  }
  if (mode === 'call') {
    return lang === 'gu' ? 'ફોન કન્સલ્ટેશન' : lang === 'hi' ? 'फ़ोन परामर्श' : 'Phone Call';
  }
  return lang === 'gu' ? 'ક્લિનિક મુલાકાત' : lang === 'hi' ? 'क्लिनिक विज़िट' : 'Clinic Visit';
}

export function buildAdminWhatsAppTemplateUrl(
  apt: AppointmentRecord,
  config: ClinicConfig,
  template: WhatsAppTemplateKey,
  lang: Lang
): string {
  const cleanPhone = apt.phone.replace(/\D/g, '').slice(-10);
  const clinic = config.clinicName || 'Sunshine Ayurveda Clinic';
  const dateStr = formatShortDateIN(apt.date);
  const modeStr = getModeText(apt.mode, lang);
  const doctorLine = apt.doctorName ? apt.doctorName : '';
  const hours = `${config.morningStart}–${config.morningEnd} | ${config.eveningStart}–${config.eveningEnd}`;

  let text = '';

  if (template === 'confirm') {
    if (lang === 'gu') {
      text = `નમસ્તે ${apt.name} જી,\n\n${clinic} ખાતે તમારી એપોઇન્ટમેન્ટ કન્ફર્મ થઈ ગઈ છે.\n\n• ટિકિટ નં.: ${apt.refCode}\n• તારીખ: ${dateStr}\n• પ્રકાર: ${modeStr}${doctorLine ? `\n• ડૉક્ટર: ${doctorLine}` : ''}\n• OPD સમય: ${hours}\n\nકૃપા કરીને સમયસર પધારશો${apt.hasReports ? ' અને તમારા જૂના રિપોર્ટ સાથે લાવશો' : ''}.\n\nસરનામું: ${config.addressEn}\nસંપર્ક: ${config.primaryPhone}`;
    } else if (lang === 'hi') {
      text = `नमस्ते ${apt.name} जी,\n\n${clinic} में आपका अपॉइंटमेंट कन्फर्म हो गया है।\n\n• टिकट नं.: ${apt.refCode}\n• तारीख: ${dateStr}\n• प्रकार: ${modeStr}${doctorLine ? `\n• डॉक्टर: ${doctorLine}` : ''}\n• OPD समय: ${hours}\n\nकृपया समय पर पधारें${apt.hasReports ? ' और अपनी पुरानी रिपोर्ट साथ लाएँ' : ''}।\n\nपता: ${config.addressEn}\nसंपर्क: ${config.primaryPhone}`;
    } else {
      text = `Namaste ${apt.name},\n\nYour appointment at ${clinic} is confirmed.\n\n• Ref Code: ${apt.refCode}\n• Date: ${dateStr}\n• Mode: ${modeStr}${doctorLine ? `\n• Doctor: ${doctorLine}` : ''}\n• OPD Hours: ${hours}\n\nPlease arrive on time${apt.hasReports ? ' with your previous reports' : ''}.\n\nAddress: ${config.addressEn}\nContact: ${config.primaryPhone}`;
    }
  } else if (template === 'reminder') {
    if (lang === 'gu') {
      text = `નમસ્તે ${apt.name} જી,\n\nઆ ${clinic} તરફથી તમારી મુલાકાત માટે નમ્ર રિમાઇન્ડર છે.\n• તારીખ: ${dateStr} (${apt.refCode})\n• પ્રકાર: ${modeStr}\n• OPD સમય: ${hours}\n\nકોઈ ફેરફાર હોય તો કૃપા કરીને આ મેસેજમાં રિપ્લાય કરો.\nઆભાર — ${clinic}`;
    } else if (lang === 'hi') {
      text = `नमस्ते ${apt.name} जी,\n\nयह ${clinic} की ओर से आपके अपॉइंटमेंट का रिमाइंडर है।\n• तारीख: ${dateStr} (${apt.refCode})\n• प्रकार: ${modeStr}\n• OPD समय: ${hours}\n\nयदि समय में कोई बदलाव हो तो कृपया इस संदेश का उत्तर दें।\nधन्यवाद — ${clinic}`;
    } else {
      text = `Namaste ${apt.name},\n\nFriendly reminder for your upcoming consultation at ${clinic}.\n• Date: ${dateStr} (${apt.refCode})\n• Mode: ${modeStr}\n• OPD Hours: ${hours}\n\nPlease reply to this message if you need to reschedule.\nWarm regards — ${clinic}`;
    }
  } else if (template === 'followup') {
    if (lang === 'gu') {
      text = `નમસ્તે ${apt.name} જી,\n\nઆશા છે કે ${clinic} ની સારવાર પછી હવે તમને સારું લાગી રહ્યું છે.\nતમારી પ્રગતિ તપાસવા અને આગળના પથ્ય/દવા માર્ગદર્શન માટે ફોલો-અપ મુલાકાત લેવા વિનંતી છે.\n\n• OPD સમય: ${hours}\n• સંપર્ક: ${config.primaryPhone}\n\nશુભેચ્છાઓ — ${clinic}`;
    } else if (lang === 'hi') {
      text = `नमस्ते ${apt.name} जी,\n\nआशा है ${clinic} के उपचार के बाद आप पहले से बेहतर महसूस कर रहे हैं।\nआपकी प्रगति की जाँच और आगे के परामर्श के लिए फ़ॉलो-अप विज़िट बुक करने का अनुरोध है।\n\n• OPD समय: ${hours}\n• संपर्क: ${config.primaryPhone}\n\nशुभकामनाएँ — ${clinic}`;
    } else {
      text = `Namaste ${apt.name},\n\nWe hope you are feeling better after your consultation at ${clinic}.\nPlease schedule a follow-up visit so our doctors can review your progress and update your plan if needed.\n\n• OPD Hours: ${hours}\n• Contact: ${config.primaryPhone}\n\nWarm regards — ${clinic}`;
    }
  } else {
    if (lang === 'gu') {
      text = `નમસ્તે ${apt.name} જી,\n\nતમારી ${dateStr} (${apt.refCode}) ની એપોઇન્ટમેન્ટના સમયમાં નાનો ફેરફાર છે.\nકૃપા કરીને તમારો અનુકૂળ નવો સમય જણાવો અથવા અમારી સાથે ${config.primaryPhone} પર સંપર્ક કરો.\n\nઅસુવિધા બદલ ક્ષમા — ${clinic}`;
    } else if (lang === 'hi') {
      text = `नमस्ते ${apt.name} जी,\n\nआपकी ${dateStr} (${apt.refCode}) की अपॉइंटमेंट के समय में थोड़ा बदलाव है।\nकृपया अपना सुविधाजनक समय बताएँ या ${config.primaryPhone} पर संपर्क करें।\n\nअसुविधा के लिए खेद है — ${clinic}`;
    } else {
      text = `Namaste ${apt.name},\n\nThere is a slight change in our OPD timing for your ${dateStr} (${apt.refCode}) appointment.\nPlease reply with your preferred time slot or call us at ${config.primaryPhone}.\n\nApologies for the inconvenience — ${clinic}`;
    }
  }

  return `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(text)}`;
}

export interface PathyaPreset {
  id: string;
  label: LocalizedText;
  title: LocalizedText;
  pathya: LocalizedText;
  apathya: LocalizedText;
  routine: LocalizedText;
  note: LocalizedText;
}

export const PATHYA_PRESETS: PathyaPreset[] = [
  {
    id: 'acidity-pitta',
    label: {
      en: 'Acidity / Pitta',
      gu: 'એસિડિટી / પિત્ત',
      hi: 'एसिडिटी / पित्त',
    },
    title: {
      en: 'Pitta Balance & Acidity Care',
      gu: 'પિત્ત સંતુલન અને એસિડિટી પથ્ય',
      hi: 'पित्त संतुलन एवं एसिडिटी पथ्य',
    },
    pathya: {
      gu: '• સવારે હુંફાળું પાણી અથવા વરિયાળીનું પાણી\n• દૂધી, તુરીયા, ગાજર, કોબીજ અને મીઠા ફળો (દાડમ, પપૈયું, સફરજન)\n• મગની દાળ, ખીચડી, જૂના ભાત, ગાયનું ઘી\n• બપોરે જમ્યા પછી પાતળી મીઠી છાશ (જીરું-વરિયાળી સાથે)',
      en: '• Warm water or fennel-infused water in the morning\n• Bottle gourd, ridge gourd, sweet fruits (pomegranate, apple, papaya)\n• Moong dal, light khichdi, aged rice, A2 cow ghee\n• Thin sweet buttermilk with roasted cumin after lunch',
      hi: '• सुबह गुनगुना पानी या सौंफ का पानी\n• लौकी, तोरी, अनार, सेब, पपीता जैसे हल्के व मीठे फल\n• मूँग दाल, हल्की खिचड़ी, पुराना चावल, देसी गाय का घी\n• दोपहर के भोजन के बाद जीरा-सौंफ युक्त पतली छाछ',
    },
    apathya: {
      gu: '• વધારે તીખું, ખાટું, તળેલું અને મસાલેદાર ભોજન\n• ચા-કોફી (ખાસ કરીને ખાલી પેટે), કોલ્ડડ્રિંક્સ\n• આથો લાવેલા પદાર્થો (ઢોકળા, ઇડલી, બ્રેડ, પીઝા)\n• રાત્રે મોડેથી જમવું અને ભોજન પછી તરત સૂવું',
      en: '• Excessively spicy, sour, fried, and heavy masala foods\n• Tea/coffee (especially empty stomach) and carbonated drinks\n• Fermented & bakery foods (bread, pizza, heavy sour batter items)\n• Late-night dinners and sleeping immediately after eating',
      hi: '• अत्यधिक तीखा, खट्टा, तला हुआ व मसालेदार भोजन\n• चाय-कॉफ़ी (विशेषकर खाली पेट) व कोल्ड ड्रिंक्स\n• खमीर वाले व बेकरी पदार्थ (ब्रेड, पिज़्ज़ा, अत्यधिक खट्टा भोजन)\n• रात में देर से भोजन व खाते ही तुरंत सोना',
    },
    routine: {
      gu: '• રાત્રે 8:00 વાગ્યા પહેલા હળવું ભોજન કરવું\n• બપોરના ભોજન પછી 10 મિનિટ ડાબા પડખે આરામ (વામકુક્ષી)\n• રાત્રે 10:30 વાગ્યા પહેલા ઊંઘવું',
      en: '• Finish a light dinner before 8:00 PM\n• Walk 100 steps after meals; avoid afternoon oversleeping\n• Sleep before 10:30 PM for calm Pitta recovery',
      hi: '• रात 8:00 बजे से पहले हल्का भोजन करें\n• भोजन के बाद 10–15 मिनट टहलें\n• रात 10:30 बजे से पहले सोएँ',
    },
    note: {
      gu: 'દવા ડૉક્ટરના માર્ગદર્શન મુજબ નિયમિત સમયસર લેવી.',
      en: 'Take prescribed herbs regularly as advised by the doctor.',
      hi: 'निर्धारित औषधियाँ डॉक्टर के निर्देशानुसार नियमित लें।',
    },
  },
  {
    id: 'joint-vata',
    label: {
      en: 'Joint Pain / Vata',
      gu: 'સાંધાનો દુખાવો / વાત',
      hi: 'जोड़ों का दर्द / वात',
    },
    title: {
      en: 'Vata Care & Joint Support',
      gu: 'વાત સંતુલન અને સાંધાની સંભાળ',
      hi: 'वात संतुलन एवं जोड़ों की देखभाल',
    },
    pathya: {
      gu: '• તાજું, ગરમ અને હળવું સ્નિગ્ધ ભોજન (ગાયનું ઘી, તલનું તેલ)\n• લસણ, આદુ, મેથી, અજમો, હળદરનો યોગ્ય ઉપયોગ\n• મગ, ખીચડી, દૂધી, સરગવો, ભીંડા\n• દિવસ દરમિયાન હુંફાળું પાણી પીવું',
      en: '• Fresh, warm, nourishing meals with cow ghee or sesame oil\n• Mild warming spices: ginger, turmeric, fenugreek, carom seeds\n• Moong soup, khichdi, drumstick, bottle gourd, cooked veggies\n• Sip warm water through the day',
      hi: '• ताज़ा, गरम और सुपाच्य भोजन (गाय का घी व तिल का तेल)\n• अदरक, हल्दी, मेथी, अजवाइन व लहसुन का संतुलित उपयोग\n• मूँग सूप, खिचड़ी, सहजन, लौकी व पकी हुई सब्ज़ियाँ\n• दिनभर गुनगुना पानी पिएँ',
    },
    apathya: {
      gu: '• ઠંડું પાણી, ફ્રીઝની વસ્તુઓ, આઈસ્ક્રીમ\n• ચણા, વાલ, રાજમા, વટાણા, બટાકા જેવા વાયુ કરનાર કઠોળ/શાક\n• દહીં (ખાસ કરીને રાત્રે), ખાટા ફળો, વધારે કઠણ/સૂકો નાસ્તો\n• ACની સીધી ઠંડી હવા અને અતિશય જાગરણ',
      en: '• Cold water, refrigerated food, ice creams\n• Heavy gas-forming legumes (rajma, chana, dry peas) & potatoes\n• Curd (especially at night), stale or dry packaged snacks\n• Direct cold AC air and late-night waking',
      hi: '• ठंडा पानी, फ़्रिज़ का भोजन व आइसक्रीम\n• राजमा, चना, मटर, आलू जैसे भारी व वातकारक आहार\n• दही (विशेषकर रात में), बासी व सूखे पैकेट वाले स्नैक्स\n• AC की सीधी ठंडी हवा व देर रात तक जागना',
    },
    routine: {
      gu: '• સવારે હળવો ગરમ તલના તેલનો માલિશ (અભ્યંગ) કરી હુંફાળા પાણીથી સ્નાન\n• હળવા સ્ટ્રેચિંગ અને પ્રાણાયામ (અનુલોમ-વિલોમ)\n• દિવસ દરમિયાન સૂવું નહીં',
      en: '• Gentle warm sesame oil massage before a warm bath\n• Light joint mobility stretches & Anulom-Vilom\n• Keep joints warm and avoid daytime napping',
      hi: '• सुबह गुनगुने तिल के तेल से हल्की मालिश व गुनगुने पानी से स्नान\n• हल्का व्यायाम व अनुलोम-विलोम प्राणायाम\n• दिन में न सोएँ व जोड़ों को ठंड से बचाएँ',
    },
    note: {
      gu: 'દુખાવા સાથે સોજો કે જકડન વધે તો તરત ક્લિનિકનો સંપર્ક કરવો.',
      en: 'Avoid lifting heavy weights; contact clinic if swelling increases.',
      hi: 'भारी वज़न न उठाएँ; सूजन बढ़ने पर डॉक्टर से संपर्क करें।',
    },
  },
  {
    id: 'weight-kapha',
    label: {
      en: 'Weight & Sugar / Kapha',
      gu: 'વજન અને ડાયાબિટીસ / કફ',
      hi: 'वज़न व मधुमेह / कफ',
    },
    title: {
      en: 'Metabolic Balance (Kapha Care)',
      gu: 'કફ સંતુલન, વજન અને સુગર પથ્ય',
      hi: 'कफ संतुलन, वज़न एवं शुगर पथ्य',
    },
    pathya: {
      gu: '• સવારે ખાલી પેટે હુંફાળું પાણી (સૂંઠ કે મેથીના પાણી સાથે)\n• જવ, બાજરી, જુવાર, નાગલી જેવા હળવા ધાન્ય\n• કારેલા, મેથી, પાલક, તુરીયા, દૂધી, કાકડી\n• ફણગાવેલા મગ, હળવો સૂપ અને ડૉક્ટરે સૂચવેલ સલાડ',
      en: '• Warm water with dry ginger or soaked fenugreek in the morning\n• Light millets: barley, bajra, jowar, ragi\n• Bitter gourd, fenugreek leaves, spinach, bottle gourd, cucumber\n• Steamed moong sprouts and warm vegetable soups',
      hi: '• सुबह गुनगुना पानी (मेथी या सोंठ के पानी के साथ)\n• जौ, बाजरा, ज्वार, रागी जैसे हल्के अनाज\n• करेला, मेथी, पालक, तोरी, लौकी, खीरा\n• अंकुरित मूँग व गरम सब्ज़ी सूप',
    },
    apathya: {
      gu: '• ખાંડ, ગોળ, મીઠાઈઓ, બેકરી અને મેંદાની વસ્તુઓ\n• બટાકા, સફેદ ભાત, તળેલા નાસ્તા, ચીઝ-પનીરનું અતિસેવન\n• દહીં, ઠંડા પીણાં અને વધારે દૂધની વાનગીઓ\n• બપોરે ઊંઘવું અને સતત બેસી રહેવું',
      en: '• Sugar, sweets, refined flour (maida), bakery snacks\n• Potatoes, excess white rice, fried snacks, heavy cheese\n• Curd, sweet juices, cold drinks, late-night snacking\n• Daytime sleeping and prolonged sitting',
      hi: '• चीनी, मिठाई, मैदा व बेकरी उत्पाद\n• आलू, अधिक सफ़ेद चावल, तले स्नैक्स व भारी चीज़\n• दही, मीठे जूस, कोल्ड ड्रिंक्स व देर रात खाना\n• दिन में सोना व लगातार बैठे रहना',
    },
    routine: {
      gu: '• દરરોજ 35–45 મિનિટ ઝડપી ચાલવું (બ્રિસ્ક વોક) અથવા સૂર્યનમસ્કાર\n• રાત્રે 7:30 પહેલા સાવ હળવું ભોજન\n• ભોજન વચ્ચે વારંવાર નાસ્તો ટાળવો',
      en: '• 35–45 minutes of brisk walking or Surya Namaskar daily\n• Light early dinner before 7:30 PM\n• Avoid frequent snacking between meals',
      hi: '• प्रतिदिन 35–45 मिनट तेज़ चलना या सूर्य नमस्कार\n• रात 7:30 बजे से पहले हल्का भोजन\n• भोजन के बीच बार-बार स्नैकिंग से बचें',
    },
    note: {
      gu: 'દર મહિને વજન / સુગર રિપોર્ટ નોંધી ફોલો-અપમાં સાથે લાવવા.',
      en: 'Track your sugar / weight readings and bring them to follow-up.',
      hi: 'अपना वज़न व शुगर रिपोर्ट नोट करके फ़ॉलो-अप में लाएँ।',
    },
  },
  {
    id: 'digestion-agni',
    label: {
      en: 'Digestion / Agni',
      gu: 'પાચન / ગેસ / કબજિયાત',
      hi: 'पाचन / गैस / कब्ज़',
    },
    title: {
      en: 'Agni Deepana & Digestive Care',
      gu: 'પાચનશક્તિ સુધારણા પથ્ય',
      hi: 'अग्नि दीपन एवं पाचन पथ्य',
    },
    pathya: {
      gu: '• ભૂખ લાગે ત્યારે જ તાજું અને હુંફાળું ભોજન\n• મગની દાળ, ખીચડી, પાલક-દૂધીનું શાક, પપૈયું\n• જમ્યા પહેલા આદુનો નાનો ટુકડો અને ચપટી સિંધવ\n• જીરું-અજમો-વરિયાળીનું હુંફાળું પાણી',
      en: '• Eat freshly cooked warm meals only when genuinely hungry\n• Moong dal, khichdi, cooked bottle gourd, ripe papaya\n• Small slice of ginger with rock salt before meals\n• Warm CCF (cumin-coriander-fennel) water',
      hi: '• सच्ची भूख लगने पर ही ताज़ा व गरम भोजन करें\n• मूँग दाल, खिचड़ी, लौकी, पका पपीता\n• भोजन से पहले थोड़ा अदरक व सेंधा नमक\n• जीरा-धनिया-सौंफ का गुनगुना पानी',
    },
    apathya: {
      gu: '• મેંદો, તળેલું, અત્યંત ભારે અને વાસી ભોજન\n• જમતા સમયે વધારે ઠંડું પાણી પીવું\n• એકસાથે વિરુદ્ધ આહાર (દૂધ + ખાટા ફળ, દૂધ + મીઠું)\n• અનિયમિત સમયે જમવું અને ટીવી/ફોન જોતાં જમવું',
      en: '• Maida, fried, stale, and overly heavy foods\n• Drinking chilled water during or right after meals\n• Incompatible combinations (milk with sour fruits or salt)\n• Irregular meal timings and eating with screens',
      hi: '• मैदा, तला हुआ, बासी व अत्यधिक भारी भोजन\n• भोजन के समय ठंडा पानी पीना\n• विरुद्ध आहार (दूध के साथ खट्टे फल या नमक)\n• अनियमित समय व मोबाइल/TV देखते हुए खाना',
    },
    routine: {
      gu: '• ખોરાક શાંતિથી અને ખૂબ ચાવીને ખાવો\n• રાત્રે જમ્યા પછી 100 પગલાં (શતપાવલી) ચાલવું\n• સવારે નિયમિત સમયે શૌચ ક્રિયાની આદત રાખવી',
      en: '• Chew food thoroughly in a calm setting\n• Walk 100 gentle steps after dinner\n• Maintain fixed wake-up and meal times',
      hi: '• भोजन शांत मन से व अच्छी तरह चबाकर करें\n• रात के भोजन के बाद 100 कदम टहलें\n• सोने-जागने और भोजन का समय निश्चित रखें',
    },
    note: {
      gu: 'ભોજન પછી તરત જ માત્ર 2-3 ઘૂંટડા હુંફાળું પાણી પીવું.',
      en: 'Sip small amounts of warm water with meals rather than gulping cold water.',
      hi: 'भोजन के दौरान ठंडे पानी की जगह थोड़ा-थोड़ा गुनगुना पानी पिएँ।',
    },
  },
  {
    id: 'hair-skin',
    label: {
      en: 'Hair & Skin',
      gu: 'વાળ અને ત્વચા',
      hi: 'बाल व त्वचा',
    },
    title: {
      en: 'Hair & Skin Nourishment Guide',
      gu: 'વાળ અને ત્વચાની આયુર્વેદિક સંભાળ',
      hi: 'बाल और त्वचा पोषण पथ्य',
    },
    pathya: {
      gu: '• આમળા, દાડમ, કાળી દ્રાક્ષ, ખજૂર, બદામ (પલાળેલી)\n• ગાયનું ઘી, મગ, પાલક, બીટ, ગાજર, કાકડી\n• પર્યાપ્ત સ્વચ્છ પાણી અને હુંફાળું નારિયેળ/હર્બલ તેલ માલિશ\n• ત્વચા માટે હળવો સાત્વિક અને તાજો આહાર',
      en: '• Amla, pomegranate, soaked raisins, dates, and soaked almonds\n• Cow ghee, moong, spinach, beetroot, carrot, cucumber\n• Clean hydration and gentle herbal oil scalp massage\n• Fresh, cooling, non-spicy sattvic diet',
      hi: '• आँवला, अनार, भीगी किशमिश, खजूर व भीगे बादाम\n• गाय का घी, मूँग, पालक, चुकंदर, गाजर, खीरा\n• पर्याप्त स्वच्छ पानी व हल्के हर्बल तेल से सिर की मालिश\n• ताज़ा, शीतल व सात्विक आहार',
    },
    apathya: {
      gu: '• વધારે મીઠું, તીખું, ખાટું અને આથો લાવેલું ભોજન\n• ફાસ્ટ ફૂડ, પેકેટ નાસ્તા, સોફ્ટ ડ્રિંક્સ\n• રાત્રે મોડે સુધી જાગવું અને વધુ તણાવ\n• કેમિકલયુક્ત હાર્શ શેમ્પૂ/ક્રીમનો વારંવાર ઉપયોગ',
      en: '• Excess salt, sour, spicy, and fermented foods\n• Fast food, packaged snacks, sugary sodas\n• Late nights and unmanaged stress\n• Frequent harsh chemical shampoos or creams',
      hi: '• अधिक नमक, खट्टा, तीखा व खमीरयुक्त भोजन\n• फ़ास्ट फ़ूड, पैकेट स्नैक्स व कोल्ड ड्रिंक्स\n• देर रात जागना व अधिक तनाव\n• कठोर केमिकल युक्त शैम्पू/क्रीम का बार-बार उपयोग',
    },
    routine: {
      gu: '• 7–8 કલાક શાંત ઊંઘ લેવી\n• સવારે 10 મિનિટ અનુલોમ-વિલોમ અને ભ્રામરી પ્રાણાયામ\n• અઠવાડિયામાં 2 વખત હળવું તેલ માલિશ',
      en: '• Prioritize 7–8 hours of restful sleep\n• Practice Anulom-Vilom & Bhramari for 10 mins daily\n• Oil hair gently twice a week before mild wash',
      hi: '• रोज़ 7–8 घंटे गहरी नींद लें\n• 10 मिनट अनुलोम-विलोम व भ्रामरी प्राणायाम करें\n• सप्ताह में 2 बार हल्के तेल से मालिश करें',
    },
    note: {
      gu: 'ત્વચા/વાળની સમસ્યામાં ધીરજ અને નિયમિત આહારથી કાયમી ફાયદો થાય છે.',
      en: 'Consistency in diet and sleep brings lasting hair & skin results.',
      hi: 'नियमित आहार और नींद से बाल व त्वचा में स्थायी सुधार होता है।',
    },
  },
  {
    id: 'general-immunity',
    label: {
      en: 'Immunity / General',
      gu: 'રોગપ્રતિકારક / સામાન્ય',
      hi: 'इम्युनिटी / सामान्य',
    },
    title: {
      en: 'Daily Wellness & Immunity Advice',
      gu: 'દૈનિક સ્વાસ્થ્ય અને રોગપ્રતિકારક પથ્ય',
      hi: 'दैनिक स्वास्थ्य एवं इम्युनिटी पथ्य',
    },
    pathya: {
      gu: '• તાજું ઘરનું બનાવેલું સાત્વિક ભોજન\n• મોસમી ફળો, શાકભાજી, મગ, ગાયનું ઘી\n• હુંફાળું પાણી, તુલસી-આદુ-હળદરનો હળવો ઉકાળો\n• રાત્રે હુંફાળું દૂધ ચપટી હળદર સાથે (અનુકૂળ હોય તો)',
      en: '• Freshly cooked home meals suited to the season\n• Seasonal fruits, cooked veggies, moong dal, cow ghee\n• Warm water and mild tulsi-ginger-turmeric infusion\n• Warm milk with a pinch of turmeric at night (if suited)',
      hi: '• ताज़ा घर का बना सात्विक भोजन\n• मौसमी फल, पकी सब्ज़ियाँ, मूँग दाल, देसी गाय का घी\n• गुनगुना पानी व तुलसी-अदरक-हल्दी का हल्का काढ़ा\n• रात में हल्दी वाला गुनगुना दूध (यदि अनुकूल हो)',
    },
    apathya: {
      gu: '• વાસી, ફ્રીઝમાં રાખેલું અને પેકેટબંધ જંક ફૂડ\n• અતિશય ઠંડા પીણાં, અનિયમિત ઊંઘ અને તણાવ\n• ભૂખ વિના વારંવાર ખાવું',
      en: '• Stale, refrigerated, and packaged junk food\n• Excessively cold drinks and erratic sleep\n• Overeating or snacking without appetite',
      hi: '• बासी, फ़्रिज़ का व पैकेटबंद जंक फ़ूड\n• बहुत ठंडे पेय पदार्थ व अनियमित नींद\n• बिना भूख के बार-बार खाना',
    },
    routine: {
      gu: '• સૂર્યોદય આસપાસ જાગવું અને 20–30 મિનિટ યોગ/ચાલવું\n• દિવસ દરમિયાન યોગ્ય આરામ અને તણાવમુક્ત દિનચર્યા',
      en: '• Wake early and dedicate 20–30 mins to walking or yoga\n• Eat on time and unwind calmly before bedtime',
      hi: '• सुबह जल्दी जागें व 20–30 मिनट योग/सैर करें\n• समय पर भोजन करें और सोने से पहले मन शांत रखें',
    },
    note: {
      gu: 'આ સલાહ સામાન્ય માર્ગદર્શન માટે છે; ફેરફાર માટે ડૉક્ટરને પૂછવું.',
      en: 'Follow personalized instructions provided during your consultation.',
      hi: 'परामर्श के दौरान बताए गए विशेष निर्देशों का पालन करें।',
    },
  },
];

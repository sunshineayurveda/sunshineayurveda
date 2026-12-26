import { CLINIC_ASSETS, DOCTORS, pickText } from '../data/clinicData';
import type { AppointmentRecord, ClinicConfig, Lang } from '../types';
import { format12Hour, formatDisplayDate, getModeLabel } from './clinicHelpers';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function buildSinglePagePdfFromJpeg(
  jpegBytes: Uint8Array,
  imgWidth: number,
  imgHeight: number
): Blob {
  const encoder = new TextEncoder();
  const pageW = 595.28;
  const pageH = 841.89;
  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  const contentBytes = encoder.encode(contentStream);

  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let bytePos = 0;

  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    bytePos += b.length;
  };
  const pushText = (s: string) => {
    pushBytes(encoder.encode(s));
  };

  pushText('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  // 1: Catalog
  offsets.push(bytePos);
  pushText('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  offsets.push(bytePos);
  pushText('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3: Page
  offsets.push(bytePos);
  pushText(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // 4: JPEG Image XObject
  offsets.push(bytePos);
  pushText(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushText('\nendstream\nendobj\n');

  // 5: Page Content Stream
  offsets.push(bytePos);
  pushText(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushText('endstream\nendobj\n');

  // XRef Table
  const xrefStart = bytePos;
  pushText(`xref\n0 ${offsets.length}\n`);
  pushText('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i++) {
    pushText(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushText(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  );

  const combined = new Uint8Array(bytePos);
  let cursor = 0;
  for (const c of chunks) {
    combined.set(c, cursor);
    cursor += c.length;
  }
  return new Blob([combined], { type: 'application/pdf' });
}

export async function downloadTicketPdf(
  record: AppointmentRecord,
  config: ClinicConfig,
  lang: Lang
): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed cleanly even if fonts API rejects
    }
  }

  const logoImg = await loadImage(CLINIC_ASSETS.logoLight);

  // High-DPI A4 Portrait Canvas (1448 x 2048 px)
  const W = 1448;
  const H = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const fontBody =
    '"Noto Sans Gujarati", "Noto Sans Devanagari", system-ui, -apple-system, sans-serif';
  const fontDisplay = '"Fraunces", Georgia, serif';

  const labels = {
    tagline:
      lang === 'en'
        ? 'Authentic Root-Cause Ayurvedic Healing · Sarthana Jakatnaka, Surat'
        : lang === 'hi'
          ? 'प्रामाणिक जड़-मूल आयुर्वेदिक चिकित्सा · सरथाना जकातनाका, सूरत'
          : 'મૂળમાંથી સચોટ આયુર્વેદિક સારવાર · સરથાણા જકાતનાકા, સુરત',
    ticketTag:
      lang === 'en'
        ? 'APPOINTMENT TICKET'
        : lang === 'hi'
          ? 'अपॉइंटमेंट टिकट'
          : 'એપોઇન્ટમેન્ટ ટિકિટ',
    confirmedTitle:
      lang === 'en'
        ? 'Your Appointment Slot Is Booked!'
        : lang === 'hi'
          ? 'आपका अपॉइंटमेंट स्लॉट बुक हो गया है!'
          : 'તમારો બુકિંગ સ્લોટ બુક થઈ ગયો છે!',
    confirmedSub:
      lang === 'en'
        ? 'Confirmed digital appointment slip · Present this ticket at reception or keep ready for your call.'
        : lang === 'hi'
          ? 'पुष्ट डिजिटल अपॉइंटमेंट स्लिप · क्लिनिक आगमन या ऑनलाइन परामर्श पर यह टिकट साथ रखें।'
          : 'કન્ફર્મ થયેલ ડિજિટલ એપોઇન્ટમેન્ટ ટિકિટ · મુલાકાત સમયે રિસેપ્શન પર આ ટિકિટ બતાવો.',
    feeBadge:
      lang === 'en'
        ? `Fee ₹${config.fee} · Free Nadi Parikshan`
        : lang === 'hi'
          ? `शुल्क ₹${config.fee} · निःशुल्क नाड़ी परीक्षण`
          : `ફી ₹${config.fee} · નિઃશુલ્ક નાડી પરીક્ષણ`,
    bookingSection:
      lang === 'en'
        ? 'PATIENT & APPOINTMENT DETAILS'
        : lang === 'hi'
          ? 'रोगी एवं अपॉइंटमेंट विवरण'
          : 'દર્દી અને એપોઇન્ટમેન્ટની સંપૂર્ણ વિગતો',
    patientName: lang === 'en' ? 'Patient Name' : lang === 'hi' ? 'रोगी का नाम' : 'દર્દીનું નામ',
    mobile: lang === 'en' ? 'Mobile Number' : lang === 'hi' ? 'मोबाइल नंबर' : 'મોબાઇલ નંબર',
    dateSlot:
      lang === 'en'
        ? 'Booked Date & Time Slot'
        : lang === 'hi'
          ? 'बुक तारीख एवं समय'
          : 'બુક કરેલ તારીખ અને સમય',
    mode:
      lang === 'en'
        ? 'Consultation Mode'
        : lang === 'hi'
          ? 'परामर्श प्रकार'
          : 'મુલાકાતનો પ્રકાર',
    doctor:
      lang === 'en'
        ? 'Consulting Physician'
        : lang === 'hi'
          ? 'परामर्श चिकित्सक'
          : 'ડૉક્ટર',
    topic:
      lang === 'en'
        ? 'Consultation Concern'
        : lang === 'hi'
          ? 'सलाह का विषय'
          : 'સલાહનો વિષય',
    reports:
      lang === 'en'
        ? 'Previous Lab Reports'
        : lang === 'hi'
          ? 'पुरानी मेडिकल रिपोर्ट'
          : 'જૂના રિપોર્ટ',
    reportsYes: lang === 'en' ? 'Yes (Bring along)' : lang === 'hi' ? 'हाँ (साथ लाएं)' : 'હા (સાથે લાવવા)',
    reportsNo: lang === 'en' ? 'Not specified' : lang === 'hi' ? 'उल्लेखित नहीं' : 'ઉલ્લેખ નથી',
    status: lang === 'en' ? 'Booking Status' : lang === 'hi' ? 'बुकिंग स्थिति' : 'બુકિંગ સ્થિતિ',
    statusVal:
      lang === 'en'
        ? 'Confirmed · Slot Booked'
        : lang === 'hi'
          ? 'पुष्ट · स्लॉट बुक'
          : 'કન્ફર્મ · સ્લોટ બુક',
    dosha: lang === 'en' ? 'Dosha Self-Check' : lang === 'hi' ? 'दोष जांच विवरण' : 'દોષ / પ્રકૃતિ નોંધ',
    notes: lang === 'en' ? 'Patient Notes' : lang === 'hi' ? 'अतिरिक्त नोट' : 'દર્દીની નોંધ',
    clinicSection:
      lang === 'en'
        ? 'CLINIC INFORMATION & VISIT GUIDE'
        : lang === 'hi'
          ? 'क्लिनिक जानकारी एवं निर्देश'
          : 'ક્લિનિકની વિગતો અને મુલાકાત માર્ગદર્શિકા',
    addressLabel: lang === 'en' ? 'Clinic Address' : lang === 'hi' ? 'क्लिनिक का पता' : 'ક્લિનિકનું સરનામું',
    timingsLabel: lang === 'en' ? 'OPD Timings (IST)' : lang === 'hi' ? 'OPD समय (IST)' : 'OPD નો સમય (IST)',
    helplineLabel:
      lang === 'en' ? 'Phone & WhatsApp' : lang === 'hi' ? 'फ़ोन एवं WhatsApp' : 'ફોન અને WhatsApp',
    tipsTitle:
      lang === 'en'
        ? 'Helpful Guidelines for Your Consultation'
        : lang === 'hi'
          ? 'परामर्श के लिए उपयोगी सुझाव'
          : 'મુલાકાત માટે ઉપયોગી સૂચનાઓ',
    tips:
      lang === 'en'
        ? [
            '1. Please arrive 10 minutes before your slot for smooth registration and Free Nadi Parikshan.',
            '2. Bring recent blood reports, sonography, or current medicine list if available.',
            '3. Need to reschedule? Message us on WhatsApp (+91 95375 31791) with your Ticket Ref.',
          ]
        : lang === 'hi'
          ? [
              '1. सुगम पंजीकरण और निःशुल्क नाड़ी परीक्षण के लिए समय से 10 मिनट पहले पधारें।',
              '2. यदि उपलब्ध हो तो पुरानी जांच रिपोर्ट या वर्तमान दवाइयों की सूची साथ लाएं।',
              '3. समय बदलने के लिए टिकट रेफरेंस के साथ WhatsApp (+91 95375 31791) पर संदेश भेजें।',
            ]
          : [
              '1. નિઃશુલ્ક નાડી પરીક્ષણ અને રજિસ્ટ્રેશન માટે સમયથી 10 મિનિટ વહેલા આવવા વિનંતી.',
              '2. જો કોઈ જૂના રિપોર્ટ, સોનોગ્રાફી કે ચાલુ દવાઓ હોય તો સાથે અવશ્ય લાવશો.',
              '3. સમય બદલવો હોય તો ટિકિટ નંબર સાથે +91 95375 31791 પર WhatsApp કરશો.',
            ],
  };

  // 1. Page Base Background
  ctx.fillStyle = '#fffcf6';
  ctx.fillRect(0, 0, W, H);

  // Subtle Outer Framing Border
  ctx.strokeStyle = '#e2d6bc';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 28);
  ctx.stroke();

  // 2. Emerald Header Band
  ctx.fillStyle = '#103e32';
  drawRoundedRect(ctx, 56, 56, W - 112, 250, 24);
  ctx.fill();

  // White Circular Emblem + Clinic Logo
  const logoCx = 166;
  const logoCy = 181;
  ctx.fillStyle = '#fffcf6';
  ctx.beginPath();
  ctx.arc(logoCx, logoCy, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e3cd99';
  ctx.lineWidth = 4;
  ctx.stroke();

  if (logoImg) {
    const pad = 18;
    const maxDim = 152 - pad * 2;
    const scale = Math.min(maxDim / logoImg.width, maxDim / logoImg.height);
    const dw = logoImg.width * scale;
    const dh = logoImg.height * scale;
    ctx.drawImage(logoImg, logoCx - dw / 2, logoCy - dh / 2, dw, dh);
  }

  // Clinic Name & Tagline in Header
  ctx.fillStyle = '#ffefc8';
  ctx.font = `700 48px ${fontDisplay}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(config.clinicName, 272, 160);

  ctx.fillStyle = '#cfe5d8';
  ctx.font = `500 22px ${fontBody}`;
  const taglineLines = wrapLines(ctx, labels.tagline, 660, 2);
  taglineLines.forEach((line, idx) => {
    ctx.fillText(line, 272, 204 + idx * 30);
  });

  // Right Ticket Ref Pill in Header
  ctx.fillStyle = '#185947';
  drawRoundedRect(ctx, W - 388, 108, 300, 142, 18);
  ctx.fill();
  ctx.strokeStyle = '#c8a665';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#ffdca0';
  ctx.font = `700 18px ${fontBody}`;
  ctx.textAlign = 'center';
  ctx.fillText(labels.ticketTag, W - 238, 150);

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 34px ${fontBody}`;
  ctx.fillText(record.refCode, W - 238, 202);

  ctx.fillStyle = '#bfe0cc';
  ctx.font = `500 17px ${fontBody}`;
  ctx.fillText(`Booked: ${formatDisplayDate(record.date)}`, W - 238, 232);

  // 3. Green Booking Confirmation Banner
  let y = 336;
  ctx.fillStyle = '#ebf6ee';
  drawRoundedRect(ctx, 56, y, W - 112, 142, 20);
  ctx.fill();
  ctx.strokeStyle = '#9ec9ab';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Checkmark Circle
  ctx.fillStyle = '#155340';
  ctx.beginPath();
  ctx.arc(118, y + 71, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(104, y + 71);
  ctx.lineTo(114, y + 81);
  ctx.lineTo(133, y + 60);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#143f34';
  ctx.font = `700 31px ${fontBody}`;
  ctx.fillText(labels.confirmedTitle, 170, y + 58);

  ctx.fillStyle = '#2d5747';
  ctx.font = `500 20px ${fontBody}`;
  const subLines = wrapLines(ctx, labels.confirmedSub, 780, 2);
  subLines.forEach((line, idx) => {
    ctx.fillText(line, 170, y + 96 + idx * 27);
  });

  // Fee Badge Pill on Right of Banner
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, W - 404, y + 34, 320, 74, 14);
  ctx.fill();
  ctx.strokeStyle = '#d3b67a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#8c440e';
  ctx.font = `700 20px ${fontBody}`;
  ctx.textAlign = 'center';
  ctx.fillText(labels.feeBadge, W - 244, y + 78);

  // 4. Patient & Appointment Details Card
  y = 508;
  const detailsHeight = 760;
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, 56, y, W - 112, detailsHeight, 22);
  ctx.fill();
  ctx.strokeStyle = '#d8d2c1';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Section Title Strip
  ctx.fillStyle = '#f8f3e6';
  drawRoundedRect(ctx, 58, y + 2, W - 116, 68, 20);
  ctx.fill();
  ctx.fillStyle = '#143f34';
  ctx.font = `700 22px ${fontBody}`;
  ctx.textAlign = 'left';
  ctx.fillText(labels.bookingSection, 94, y + 45);

  const matchedDoc = DOCTORS.find((d) => d.id === record.doctorId);
  const doctorDisplay = matchedDoc
    ? `${pickText(matchedDoc.name, lang)} (${matchedDoc.degree} · ${matchedDoc.registration})`
    : record.doctorName ||
      (lang === 'en' ? 'Any Available Doctor' : lang === 'hi' ? 'कोई भी उपलब्ध डॉक्टर' : 'કોઈ પણ ઉપલબ્ધ ડૉક્ટર');

  const detailFields: Array<{ label: string; value: string; highlight?: boolean; full?: boolean }> = [
    { label: labels.patientName, value: record.name },
    { label: labels.mobile, value: `+91 ${record.phone}` },
    {
      label: labels.dateSlot,
      value: `${formatDisplayDate(record.date)} · ${format12Hour(record.slot)}`,
      highlight: true,
    },
    { label: labels.mode, value: getModeLabel(record.mode, lang) },
    { label: labels.doctor, value: doctorDisplay, full: true },
    {
      label: labels.topic,
      value:
        record.topic ||
        (lang === 'en' ? 'General Ayurvedic Consultation' : lang === 'hi' ? 'सामान्य आयुर्वेद परामर्श' : 'સામાન્ય આયુર્વેદ સલાહ'),
    },
    { label: labels.status, value: labels.statusVal, highlight: true },
    { label: labels.reports, value: record.hasReports ? labels.reportsYes : labels.reportsNo },
    {
      label: labels.dosha,
      value:
        record.doshaResult ||
        (lang === 'en' ? 'To be assessed during visit' : lang === 'hi' ? 'परामर्श के समय जांच' : 'મુલાકાત સમયે તપાસ'),
    },
  ];

  // Grid Layout inside Details Card
  const colLeftX = 94;
  const colRightX = W / 2 + 24;
  const colW = W / 2 - 140;
  let rowY = y + 108;

  const drawField = (
    x: number,
    fy: number,
    width: number,
    label: string,
    value: string,
    highlight = false
  ) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#62766b';
    ctx.font = `600 18px ${fontBody}`;
    ctx.fillText(label, x, fy);

    ctx.fillStyle = highlight ? '#155340' : '#143f34';
    ctx.font = `700 25px ${fontBody}`;
    const vLines = wrapLines(ctx, value, width, 2);
    vLines.forEach((vl, i) => {
      ctx.fillText(vl, x, fy + 34 + i * 31);
    });
  };

  // Row 1: Name & Mobile
  drawField(colLeftX, rowY, colW, detailFields[0].label, detailFields[0].value);
  drawField(colRightX, rowY, colW, detailFields[1].label, detailFields[1].value);
  rowY += 104;

  // Subtle horizontal divider
  const drawRowRule = (ry: number) => {
    ctx.strokeStyle = '#efe8d8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(94, ry - 26);
    ctx.lineTo(W - 94, ry - 26);
    ctx.stroke();
  };

  drawRowRule(rowY);
  // Row 2: Date & Slot, Mode
  drawField(colLeftX, rowY, colW, detailFields[2].label, detailFields[2].value, true);
  drawField(colRightX, rowY, colW, detailFields[3].label, detailFields[3].value);
  rowY += 104;

  drawRowRule(rowY);
  // Row 3: Doctor (Full width)
  drawField(colLeftX, rowY, W - 188, detailFields[4].label, detailFields[4].value);
  rowY += 100;

  drawRowRule(rowY);
  // Row 4: Topic & Status
  drawField(colLeftX, rowY, colW, detailFields[5].label, detailFields[5].value);
  drawField(colRightX, rowY, colW, detailFields[6].label, detailFields[6].value, true);
  rowY += 104;

  drawRowRule(rowY);
  // Row 5: Reports & Dosha
  drawField(colLeftX, rowY, colW, detailFields[7].label, detailFields[7].value);
  drawField(colRightX, rowY, colW, detailFields[8].label, detailFields[8].value);
  rowY += 104;

  if (record.notes) {
    drawRowRule(rowY);
    drawField(colLeftX, rowY, W - 188, labels.notes, record.notes);
  }

  // 5. Dashed Ticket Perforation Line
  const perfY = y + detailsHeight + 36;
  ctx.save();
  ctx.strokeStyle = '#c4b491';
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 12]);
  ctx.beginPath();
  ctx.moveTo(56, perfY);
  ctx.lineTo(W - 56, perfY);
  ctx.stroke();
  ctx.restore();

  // Left & Right ticket punch notches
  ctx.fillStyle = '#fffcf6';
  ctx.beginPath();
  ctx.arc(36, perfY, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W - 36, perfY, 18, 0, Math.PI * 2);
  ctx.fill();

  // 6. Clinic Details & Helpful Guide Card
  const clinicY = perfY + 36;
  const clinicH = 528;
  ctx.fillStyle = '#f8f4ea';
  drawRoundedRect(ctx, 56, clinicY, W - 112, clinicH, 22);
  ctx.fill();
  ctx.strokeStyle = '#ded4bc';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#8c440e';
  ctx.font = `700 22px ${fontBody}`;
  ctx.fillText(labels.clinicSection, 94, clinicY + 52);

  // Address
  ctx.fillStyle = '#62766b';
  ctx.font = `600 18px ${fontBody}`;
  ctx.fillText(labels.addressLabel, 94, clinicY + 98);
  ctx.fillStyle = '#143f34';
  ctx.font = `600 22px ${fontBody}`;
  const addrLines = wrapLines(ctx, config.addressEn, W - 188, 2);
  addrLines.forEach((al, idx) => {
    ctx.fillText(al, 94, clinicY + 130 + idx * 30);
  });

  // Timings & Helpline row
  const infoRowY = clinicY + 216;
  ctx.fillStyle = '#62766b';
  ctx.font = `600 18px ${fontBody}`;
  ctx.fillText(labels.timingsLabel, 94, infoRowY);
  ctx.fillText(labels.helplineLabel, colRightX, infoRowY);

  ctx.fillStyle = '#143f34';
  ctx.font = `700 23px ${fontBody}`;
  ctx.fillText(
    `${format12Hour(config.morningStart)} – ${format12Hour(config.morningEnd)}  |  ${format12Hour(config.eveningStart)} – ${format12Hour(config.eveningEnd)}`,
    94,
    infoRowY + 36
  );
  ctx.fillText(
    `+91 ${config.primaryPhone}  ·  +91 ${config.secondaryPhone}`,
    colRightX,
    infoRowY + 36
  );

  // Instructions Box
  const tipsY = clinicY + 292;
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, 90, tipsY, W - 180, 214, 16);
  ctx.fill();
  ctx.strokeStyle = '#e5dcc6';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#143f34';
  ctx.font = `700 21px ${fontBody}`;
  ctx.fillText(labels.tipsTitle, 118, tipsY + 40);

  ctx.fillStyle = '#385449';
  ctx.font = `500 18px ${fontBody}`;
  let tipCursorY = tipsY + 78;
  labels.tips.forEach((tip) => {
    const tLines = wrapLines(ctx, tip, W - 240, 2);
    tLines.forEach((tl, idx) => {
      ctx.fillText(tl, idx === 0 ? 118 : 138, tipCursorY);
      tipCursorY += 25;
    });
    tipCursorY += 12;
  });

  // 7. Footer Metadata Bar
  const footY = H - 112;
  ctx.fillStyle = '#143f34';
  ctx.font = `700 21px ${fontDisplay}`;
  ctx.textAlign = 'left';
  ctx.fillText('Sunshine Ayurveda Clinic · Surat', 58, footY);

  ctx.fillStyle = '#5c7265';
  ctx.font = `500 18px ${fontBody}`;
  ctx.textAlign = 'right';
  ctx.fillText(
    'Instagram: @_sunshine_ayurveda_   ·   YouTube: @SunshineAyurveda1',
    W - 58,
    footY
  );

  ctx.fillStyle = '#8c440e';
  ctx.font = `500 17px ${fontBody}`;
  ctx.textAlign = 'left';
  ctx.fillText(`Google Maps: ${config.mapsUrl}`, 58, footY + 34);

  ctx.fillStyle = '#62766b';
  ctx.textAlign = 'right';
  ctx.fillText(
    `Generated: ${new Date().toLocaleDateString('en-IN')}`,
    W - 58,
    footY + 34
  );

  // Convert Canvas -> JPEG -> Spec-Compliant A4 PDF Download
  const dataUrl = canvas.toDataURL('image/jpeg', 0.93);
  const base64 = dataUrl.split(',')[1];
  const binaryStr = atob(base64);
  const jpegBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    jpegBytes[i] = binaryStr.charCodeAt(i);
  }

  const pdfBlob = buildSinglePagePdfFromJpeg(jpegBytes, W, H);
  const blobUrl = URL.createObjectURL(pdfBlob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = `Sunshine-Ayurveda-Ticket-${record.refCode}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
}

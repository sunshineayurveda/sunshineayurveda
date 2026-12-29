// Sunshine Ayurveda Clinic — Standalone Vanilla JavaScript
// 100% identical design and functionality to the React/Tailwind build.
// Zero build step or framework required — simply open index.html in any browser!

(function () {
  'use strict';

  const STORAGE_KEYS = {
    lang: 'sunshine_ayurveda_lang_v1',
    config: 'sunshine_ayurveda_config_v1',
    reviews: 'sunshine_ayurveda_reviews_v1',
    appointments: 'sunshine_ayurveda_appointments_v1',
    activeBooking: 'sunshine_ayurveda_active_booking_v1',
    gallery: 'sunshine_ayurveda_gallery_v2',
  };

  function loadStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota errors gracefully
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function t(obj, lang) {
    if (!obj) return '';
    return obj[lang] || obj.gu || '';
  }

  // Inline SVG icons (exact Lucide equivalents)
  const ICONS = {
    phone: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    phoneSm: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    menu: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
    x: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    xSm: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    mapPin: '<svg class="mt-0.5 h-4 w-4 shrink-0 text-[#a95512]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
    ext: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    extMd: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    copy: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
    check: '<svg class="h-3.5 w-3.5 text-[#155340]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    checkMd: '<svg class="mt-0.5 h-4 w-4 shrink-0 text-[#155340]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    checkWhite: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    checkCircle: '<svg class="h-8 w-8 shrink-0 text-[#155340]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    wa: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
    waSm: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
    cal: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>',
    calMd: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>',
    search: '<svg class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64786c]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    arrowRight: '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    arrowUp: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>',
    leaf: '<svg class="mr-1.5 inline h-4 w-4 text-[#155340]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    rotate: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    clock: '<svg class="h-4 w-4 text-[#a95512]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    fileDown: '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/></svg>',
    fileDownSm: '<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/></svg>',
    history: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
    trash: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
    starFill: '<svg class="h-4 w-4 fill-[#cb8d36] text-[#cb8d36]" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    starLgFill: '<svg class="h-5 w-5 fill-[#cb8d36] text-[#cb8d36]" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    starLgEmpty: '<svg class="h-5 w-5 text-[#dfd6c0]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    chevLeft: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    chevRight: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    chevDown: (open) =>
      `<svg class="h-5 w-5 shrink-0 text-[#8c440e] transition-transform duration-200 ${open ? 'rotate-180' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    upload: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>',
    plus: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
    eye: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>',
    mapPinInline: '<svg class="mr-1 inline h-3.5 w-3.5 text-[#a95512]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
    extSm: '<svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    phoneGreenSm: '<svg class="h-3.5 w-3.5 text-[#155340]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    instagram: '<svg class="h-4 w-4 text-[#c13584]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>',
    youtube: '<svg class="h-4 w-4 text-[#dc2626]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3v6Z"/></svg>',
    lock: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    shieldCheck: '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>',
    shieldAlert: '<svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>',
    logOut: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>',
    arrowLeft: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
    users: '<svg class="h-5 w-5 text-[#155340]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    msgCircle: '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
    calEmpty: '<svg class="mx-auto h-9 w-9 text-[#8ca094]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>',
    verifiedBadge: '<svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    play: '<svg class="h-5 w-5 translate-x-0.5 fill-current" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    download: '<svg class="h-4 w-4 shrink-0 text-[#155340]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
    share: '<svg class="mx-1 inline h-4 w-4 text-[#155340]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>',
    wifiOff: '<svg class="h-3.5 w-3.5 shrink-0 text-[#ffedc8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/></svg>',
    navStar: '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    navLayout: '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>',
    navStethoscope: '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg>',
    navLeaf: '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    navVideo: '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/></svg>',
    navImage: '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
    navHelp: '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>',
    navSliders: '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/></svg>',
    navPalette: '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
    navMinimize: '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" x2="21" y1="10" y2="3"/><line x1="3" x2="10" y1="21" y2="14"/></svg>',
    navUsers: '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    panelClose: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/></svg>',
    panelOpen: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/></svg>',
    chevDownSm: '<svg class="h-3.5 w-3.5 shrink-0 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    chevRightSm: '<svg class="h-3.5 w-3.5 shrink-0 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
  };

  function renderFestivalMotif(themeId, className = 'h-4 w-4') {
    const cls = escapeHtml(className);
    switch (themeId) {
      case 'christmas':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true"><path d="M12 2l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 8l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4L12 2z"/><path d="M12 8l5 6h-3l4 5H6l4-5H7l5-6z"/><path d="M12 19v3"/></svg>`;
      case 'new-year':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true"><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8"/><circle cx="12" cy="12" r="3"/></svg>`;
      case 'uttarayan':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true"><path d="M12 2l8 7-8 9-8-9 8-7z"/><path d="M12 2v16M4 9h16"/><path d="M12 18c1.5 1.5 1 3-1 4"/></svg>`;
      case 'holi':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2a3 3 0 0 1 0 6 3 3 0 0 1 0-6z"/><path d="M12 16a3 3 0 0 1 0 6 3 3 0 0 1 0-6z"/><path d="M2 12a3 3 0 0 1 6 0 3 3 0 0 1-6 0z"/><path d="M16 12a3 3 0 0 1 6 0 3 3 0 0 1-6 0z"/></svg>`;
      case 'rakshabandhan':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true"><path d="M2 12h5M17 12h5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="2"/><path d="M12 7V5M12 19v-2"/></svg>`;
      case 'janmashtami':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true"><path d="M12 21c-4.5-3.5-6-7.5-6-11a6 6 0 1 1 12 0c0 3.5-1.5 7.5-6 11z"/><circle cx="12" cy="9.5" r="2.5"/><path d="M4 20l16-4"/></svg>`;
      case 'navratri':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true"><path d="M5 19L19 5M5 5l14 14"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3"/></svg>`;
      case 'diwali':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true"><path d="M12 3c1.8 2.2 2.5 3.8 2.5 5.2a2.5 2.5 0 0 1-5 0C9.5 6.8 10.2 5.2 12 3z"/><path d="M4 13c0 4.4 3.6 7 8 7s8-2.6 8-7H4z"/><path d="M7 13h10"/></svg>`;
      case 'custom':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/></svg>`;
      default:
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
    }
  }

  function getMotifThemeId(config) {
    const raw = (config && config.festivalTheme) || 'default';
    if (raw === 'custom') {
      return (config && config.customTheme && config.customTheme.motifStyle) || 'diwali';
    }
    return raw;
  }

  function renderCustomThemeBuilder(ct, prefix, paletteInput, msg) {
    const safeCt = sanitizeCustomTheme(ct);
    return `
      <div id="${prefix}-custom-builder" class="mt-3 space-y-3 rounded-2xl border border-[#cfc4aa] bg-[#fcf9f2] p-4">
        <div>
          <h4 class="text-sm font-bold text-[#143f34]">Reference Theme Builder (રેફરન્સ થીમ બિલ્ડર)</h4>
          <p class="mt-0.5 text-xs text-[#5a7165]">Upload any poster, photo, or screenshot to auto-extract colors (and optionally set as hero background), or paste a Coolors link / hex codes.</p>
        </div>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div class="rounded-xl border border-[#dfd5be] bg-white p-3">
            <p class="text-xs font-bold text-[#143f34]">1. Upload Reference Image / Screenshot</p>
            <label class="mt-2 inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-[#155340] bg-[#eef7f1] px-3 text-xs font-semibold text-[#155340] hover:bg-[#e1f1e6]">
              ${ICONS.upload} Choose Image
              <input id="${prefix}-ref-image-input" type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" />
            </label>
            ${safeCt.heroImageDataUrl ? `
              <div class="mt-2.5 flex items-center gap-2.5">
                <img src="${safeCt.heroImageDataUrl}" alt="Reference preview" class="h-12 w-20 rounded-lg border border-[#dfd5be] object-cover" />
                <button type="button" id="${prefix}-clear-ref-img" class="inline-flex items-center gap-1 rounded-lg border border-[#e3c8c2] bg-[#fff5f2] px-2.5 py-1.5 text-[11px] font-semibold text-[#8f2d14] hover:bg-[#fcebe6]">${ICONS.xSm} Remove</button>
              </div>
            ` : ''}
          </div>
          <div class="rounded-xl border border-[#dfd5be] bg-white p-3">
            <p class="text-xs font-bold text-[#143f34]">2. Or Paste Coolors Link / Hex Colors</p>
            <div class="mt-2 flex gap-2">
              <input id="${prefix}-palette-input" type="text" value="${escapeHtml(paletteInput || '')}" placeholder="coolors.co/... or #1a4d2e #d97706" class="min-h-[38px] min-w-0 flex-1 rounded-lg border border-[#bdcec3] bg-white px-2.5 text-xs" />
              <button type="button" id="${prefix}-apply-palette-btn" class="min-h-[38px] shrink-0 rounded-lg bg-[#155340] px-3 text-xs font-semibold text-white hover:bg-[#103e32]">Apply</button>
            </div>
          </div>
        </div>
        ${msg ? `<p class="text-xs font-medium text-[#155340]">${escapeHtml(msg)}</p>` : ''}
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label class="block text-xs font-semibold text-[#143f34]">Theme Label
            <input name="customLabel" type="text" maxlength="60" value="${escapeHtml(safeCt.label)}" class="mt-1 min-h-[38px] w-full rounded-lg border border-[#bdcec3] bg-white px-3 text-xs font-normal" />
          </label>
          <label class="block text-xs font-semibold text-[#143f34]">Decorative Element Style
            <select name="customMotifStyle" class="mt-1 min-h-[38px] w-full rounded-lg border border-[#bdcec3] bg-white px-3 text-xs font-normal">
              ${VALID_FESTIVAL_MOTIFS.map((mId) => {
                const m = getFestivalTheme(mId);
                return `<option value="${mId}" ${safeCt.motifStyle === mId ? 'selected' : ''}>${escapeHtml(m.label.en)} (${escapeHtml(m.label.gu)})</option>`;
              }).join('')}
            </select>
          </label>
        </div>
        <label class="block text-xs font-semibold text-[#143f34]">Greeting Banner Message
          <input name="customGreeting" type="text" maxlength="260" value="${escapeHtml(safeCt.greeting)}" class="mt-1 min-h-[38px] w-full rounded-lg border border-[#bdcec3] bg-white px-3 text-xs font-normal" />
        </label>
        <div class="grid grid-cols-3 gap-2.5">
          <label class="flex items-center gap-2 rounded-lg border border-[#dfd5be] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#143f34]">
            <input name="customPrimaryColor" type="color" value="${safeCt.primaryColor}" class="h-7 w-8 cursor-pointer rounded border border-[#dfd5be] bg-transparent p-0" />
            <span class="truncate">Primary</span>
          </label>
          <label class="flex items-center gap-2 rounded-lg border border-[#dfd5be] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#143f34]">
            <input name="customAccentColor" type="color" value="${safeCt.accentColor}" class="h-7 w-8 cursor-pointer rounded border border-[#dfd5be] bg-transparent p-0" />
            <span class="truncate">Accent</span>
          </label>
          <label class="flex items-center gap-2 rounded-lg border border-[#dfd5be] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#143f34]">
            <input name="customBgPage" type="color" value="${safeCt.bgPage}" class="h-7 w-8 cursor-pointer rounded border border-[#dfd5be] bg-transparent p-0" />
            <span class="truncate">Background</span>
          </label>
        </div>
        <label class="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#143f34]">
          <input name="customUseHeroImage" type="checkbox" ${safeCt.useHeroImage ? 'checked' : ''} class="h-4 w-4 accent-[#155340]" />
          Use uploaded reference image as Hero background
        </label>
      </div>
    `;
  }

  function renderFestivalRichElement(themeId, variant = 0, className = 'h-12 w-12') {
    const cls = escapeHtml(className);
    switch (themeId) {
      case 'diwali':
        return variant % 2 === 0
          ? `<svg viewBox="0 0 64 64" fill="none" class="${cls}" aria-hidden="true"><path d="M32 8C37 15 39 20 39 24.5C39 28.6 35.9 32 32 32C28.1 32 25 28.6 25 24.5C25 20 27 15 32 8Z" fill="#F59E0B"/><path d="M32 14C34.8 18.2 36 21 36 23.8C36 26.2 34.2 28 32 28C29.8 28 28 26.2 28 23.8C28 21 29.2 18.2 32 14Z" fill="#FEF08A"/><path d="M10 34C10 47 19.5 55 32 55C44.5 55 54 47 54 34H10Z" fill="#9A3412"/><path d="M14 34C16 40 23 43 32 43C41 43 48 40 50 34H14Z" fill="#D97706" opacity="0.65"/><ellipse cx="32" cy="34" rx="22" ry="4" fill="#B45309"/></svg>`
          : `<svg viewBox="0 0 64 64" fill="none" class="${cls}" aria-hidden="true"><path d="M32 6L36 26L56 30L36 34L32 54L28 34L8 30L28 26L32 6Z" fill="#F59E0B"/><circle cx="32" cy="30" r="5" fill="#FEF3C7"/></svg>`;
      case 'uttarayan': {
        const fills = ['#EA580C', '#0284C7', '#D97706', '#DC2626'];
        const c = fills[variant % fills.length];
        return `<svg viewBox="0 0 64 64" fill="none" class="${cls}" aria-hidden="true"><path d="M32 6L54 26L32 48L10 26L32 6Z" fill="${c}" fill-opacity="0.88"/><path d="M32 6V48M10 26C19 21 45 21 54 26" stroke="#FEF9C3" stroke-width="2"/><path d="M27 48L32 44L37 48L34 55H30L27 48Z" fill="#F59E0B"/><path d="M32 55C36 58 31 61 27 63" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/></svg>`;
      }
      case 'christmas':
        return variant % 2 === 0
          ? `<svg viewBox="0 0 64 64" fill="none" class="${cls}" aria-hidden="true"><path d="M32 8L46 25H38L50 40H39L53 54H11L25 40H14L26 25H18L32 8Z" fill="#15803D"/><rect x="29" y="54" width="6" height="6" rx="1" fill="#78350F"/><circle cx="32" cy="7" r="3" fill="#FBBF24"/><circle cx="28" cy="30" r="2.5" fill="#DC2626"/><circle cx="37" cy="37" r="2.5" fill="#FBBF24"/><circle cx="24" cy="46" r="2.5" fill="#DC2626"/></svg>`
          : `<svg viewBox="0 0 64 64" fill="none" class="${cls}" aria-hidden="true"><path d="M32 8V56M11 20L53 44M53 20L11 44" stroke="#0F766E" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/><circle cx="32" cy="32" r="5" fill="#DC2626" opacity="0.65"/></svg>`;
      case 'new-year':
        return `<svg viewBox="0 0 64 64" fill="none" class="${cls}" aria-hidden="true"><path d="M32 6L36.5 24.5L55 29L36.5 33.5L32 52L27.5 33.5L9 29L27.5 24.5L32 6Z" fill="#D97706"/><circle cx="16" cy="14" r="3" fill="#0F766E"/><circle cx="50" cy="46" r="3.5" fill="#F59E0B"/><circle cx="48" cy="14" r="2" fill="#B45309"/></svg>`;
      case 'holi': {
        const c1 = variant % 2 === 0 ? '#DB2777' : '#9333EA';
        const c2 = variant % 2 === 0 ? '#F59E0B' : '#0EA5E9';
        return `<svg viewBox="0 0 64 64" fill="none" class="${cls}" aria-hidden="true"><circle cx="32" cy="32" r="14" fill="${c1}" fill-opacity="0.65"/><circle cx="20" cy="20" r="8" fill="${c2}" fill-opacity="0.65"/><circle cx="46" cy="22" r="6" fill="#10B981" fill-opacity="0.55"/><circle cx="44" cy="44" r="7" fill="#F59E0B" fill-opacity="0.65"/><circle cx="16" cy="42" r="4" fill="#EC4899" fill-opacity="0.6"/></svg>`;
      }
      case 'rakshabandhan':
        return `<svg viewBox="0 0 64 64" fill="none" class="${cls}" aria-hidden="true"><path d="M6 32H20M44 32H58" stroke="#991B1B" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="32" r="12" fill="#B91C1C"/><circle cx="32" cy="32" r="8" fill="#F59E0B"/><circle cx="32" cy="32" r="4" fill="#FEF3C7"/><circle cx="17" cy="32" r="2.5" fill="#FBBF24"/><circle cx="47" cy="32" r="2.5" fill="#FBBF24"/></svg>`;
      case 'janmashtami':
        return `<svg viewBox="0 0 64 64" fill="none" class="${cls}" aria-hidden="true"><path d="M32 56C18 46 14 34 14 23C14 13.5 22 7 32 7C42 7 50 13.5 50 23C50 34 46 46 32 56Z" fill="#0F766E" fill-opacity="0.75"/><ellipse cx="32" cy="23" rx="10" ry="12" fill="#1D4ED8"/><ellipse cx="32" cy="24" rx="6" ry="7" fill="#F59E0B"/><circle cx="32" cy="25" r="3" fill="#1E1B4B"/><path d="M12 52L52 42" stroke="#D97706" stroke-width="3" stroke-linecap="round"/></svg>`;
      case 'navratri':
        return variant % 2 === 0
          ? `<svg viewBox="0 0 64 64" fill="none" class="${cls}" aria-hidden="true"><path d="M14 50L50 14" stroke="#B91C1C" stroke-width="5" stroke-linecap="round"/><path d="M14 14L50 50" stroke="#D97706" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="32" r="6" fill="#FDE68A" stroke="#9A3412" stroke-width="2"/></svg>`
          : `<svg viewBox="0 0 64 64" fill="none" class="${cls}" aria-hidden="true"><circle cx="32" cy="32" r="14" fill="#EA580C" fill-opacity="0.78"/><circle cx="32" cy="32" r="9" fill="#F59E0B"/><circle cx="32" cy="32" r="4" fill="#7C2D12"/></svg>`;
      default:
        return '';
    }
  }

  function renderFestivalHeroBackdrop(festivalTheme, isFestivalActive) {
    if (!isFestivalActive || !festivalTheme.heroImage) {
      return `<img src="${CLINIC_ASSETS.herbsHero}" alt="" aria-hidden="true" decoding="async" referrerpolicy="no-referrer" class="pointer-events-none absolute right-0 top-0 -z-10 h-full w-full object-cover opacity-[0.13] md:w-[62%]" style="mask-image: linear-gradient(90deg, transparent 0%, black 42%); -webkit-mask-image: linear-gradient(90deg, transparent 0%, black 42%);" />`;
    }
    return `
      <div aria-hidden="true" class="pointer-events-none absolute right-0 top-0 -z-10 h-full w-full md:w-[68%]" style="mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.48) 36%, black 74%); -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.48) 36%, black 74%);">
        <img src="${escapeHtml(festivalTheme.heroImage)}" alt="" decoding="async" referrerpolicy="no-referrer" class="h-full w-full object-cover opacity-[0.34] sm:opacity-[0.38] md:opacity-[0.46]" />
      </div>
    `;
  }

  function renderFestivalOrbFrame(themeId) {
    if (!themeId || themeId === 'default') return '';
    const paletteMap = {
      diwali: { primary: '#D97706', secondary: '#B45309', dot: '#FEF08A' },
      uttarayan: { primary: '#0284C7', secondary: '#EA580C', dot: '#FDE68A' },
      holi: { primary: '#DB2777', secondary: '#9333EA', dot: '#F59E0B' },
      navratri: { primary: '#DC2626', secondary: '#D97706', dot: '#FED7AA' },
      christmas: { primary: '#15803D', secondary: '#B91C1C', dot: '#FBBF24' },
      janmashtami: { primary: '#1D4ED8', secondary: '#0F766E', dot: '#FDE68A' },
      rakshabandhan: { primary: '#991B1B', secondary: '#D97706', dot: '#FDE68A' },
      'new-year': { primary: '#0F766E', secondary: '#D97706', dot: '#FEF3C7' },
    };
    const pal = paletteMap[themeId] || paletteMap.diwali;
    const spokes = [];
    for (let idx = 0; idx < 16; idx++) {
      const angle = idx * 22.5;
      const shape = idx % 2 === 0
        ? `<path d="M120 5 L123.5 11.5 L120 18 L116.5 11.5 Z" fill="${pal.primary}" opacity="0.92" />`
        : `<circle cx="120" cy="11.5" r="3" fill="${pal.secondary}" opacity="0.88" />`;
      spokes.push(`<g transform="rotate(${angle} 120 120)">${shape}<circle cx="120" cy="11.5" r="1.2" fill="${pal.dot}" /></g>`);
    }
    return `
      <svg viewBox="0 0 240 240" aria-hidden="true" class="fest-orb-spin pointer-events-none absolute inset-0 h-full w-full max-w-none">
        <circle cx="120" cy="120" r="112" fill="none" stroke="${pal.primary}" stroke-width="1.6" stroke-dasharray="6 6" opacity="0.72" />
        <circle cx="120" cy="120" r="105" fill="none" stroke="${pal.secondary}" stroke-width="1.2" opacity="0.52" />
        ${spokes.join('')}
      </svg>
    `;
  }

  function renderFestivalTopGarland(themeId) {
    if (!themeId || themeId === 'default') return '';
    const cells = [];
    for (let i = 0; i < 12; i++) {
      cells.push(`<div class="fest-sway flex shrink-0 items-center justify-center ${i >= 6 ? 'hidden sm:flex' : ''}" style="animation-delay: ${(i % 4) * 0.45}s;">${renderFestivalRichElement(themeId, i, 'h-6 w-6 sm:h-7 sm:w-7 drop-shadow-xs')}</div>`);
    }
    return `
      <div aria-hidden="true" class="pointer-events-none relative w-full overflow-hidden pt-1 pb-2">
        <svg viewBox="0 0 1200 18" preserveAspectRatio="none" class="absolute inset-x-0 top-0 h-3.5 w-full opacity-75">
          <path d="M0 3 Q 75 16, 150 3 T 300 3 T 450 3 T 600 3 T 750 3 T 900 3 T 1050 3 T 1200 3" fill="none" stroke="var(--fest-btn-border, #cb8d36)" stroke-width="2.2" />
        </svg>
        <div class="relative mx-auto flex max-w-[1220px] items-center justify-around gap-3 px-2 pt-1.5 opacity-95">${cells.join('')}</div>
      </div>
    `;
  }

  function renderFestivalAmbientLayer(themeId) {
    if (!themeId || themeId === 'default') return '';
    return `
      <div aria-hidden="true" class="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        <div class="fest-float absolute left-3 top-[22%] opacity-[0.26] sm:left-6 sm:opacity-[0.36]">${renderFestivalRichElement(themeId, 0, 'h-10 w-10 sm:h-12 sm:w-12')}</div>
        <div class="fest-sway absolute right-3 top-[32%] opacity-[0.26] sm:right-8 sm:opacity-[0.36]" style="animation-delay: 1.1s;">${renderFestivalRichElement(themeId, 1, 'h-10 w-10 sm:h-14 sm:w-14')}</div>
        <div class="fest-twinkle absolute left-4 top-[58%] hidden opacity-[0.32] md:block" style="animation-delay: 0.6s;">${renderFestivalRichElement(themeId, 2, 'h-11 w-11')}</div>
        <div class="fest-float absolute right-5 top-[66%] hidden opacity-[0.32] md:block" style="animation-delay: 1.8s;">${renderFestivalRichElement(themeId, 3, 'h-11 w-11')}</div>
        <div class="fest-sway absolute bottom-[14%] left-3 opacity-[0.24] sm:left-7 sm:opacity-[0.32]" style="animation-delay: 2.2s;">${renderFestivalRichElement(themeId, 1, 'h-9 w-9 sm:h-11 sm:w-11')}</div>
      </div>
    `;
  }

  function renderFestivalSectionDivider(themeId) {
    if (!themeId || themeId === 'default') return '';
    return `
      <div aria-hidden="true" class="pointer-events-none flex items-center justify-center gap-3 py-2.5 opacity-90">
        <span class="h-px w-20 sm:w-36" style="background: linear-gradient(90deg, transparent, var(--fest-btn-border, var(--fest-border)));"></span>
        ${renderFestivalRichElement(themeId, 0, 'h-6 w-6 shrink-0')}
        ${renderFestivalRichElement(themeId, 1, 'h-5 w-5 shrink-0')}
        ${renderFestivalRichElement(themeId, 2, 'h-6 w-6 shrink-0')}
        <span class="h-px w-20 sm:w-36" style="background: linear-gradient(270deg, transparent, var(--fest-btn-border, var(--fest-border)));"></span>
      </div>
    `;
  }

  // Helpers
  function parseMinutes(hhmm) {
    const parts = String(hhmm).split(':').map(Number);
    return parts[0] * 60 + (parts[1] || 0);
  }

  function format12Hour(hhmm) {
    const parts = String(hhmm || '10:00').split(':').map(Number);
    const period = parts[0] >= 12 ? 'PM' : 'AM';
    const h12 = parts[0] % 12 === 0 ? 12 : parts[0] % 12;
    return `${h12}:${String(parts[1] || 0).padStart(2, '0')} ${period}`;
  }

  function getTodayISO() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  function generateRefCode() {
    const d = new Date();
    const num = Math.floor(1000 + Math.random() * 9000);
    return `SA-${String(d.getDate()).padStart(2, '0')}${String(d.getMonth() + 1).padStart(2, '0')}-${num}`;
  }

  function getClinicLiveStatus(config) {
    const ist = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
    const [h, m] = ist.split(':').map(Number);
    const mins = h * 60 + m;
    const mStart = parseMinutes(config.morningStart);
    const mEnd = parseMinutes(config.morningEnd);
    const eStart = parseMinutes(config.eveningStart);
    const eEnd = parseMinutes(config.eveningEnd);

    if (mins >= mStart && mins < mEnd) {
      return {
        label: { gu: 'હવે ખુલ્લું છે', en: 'Open Now', hi: 'अभी खुला है' },
        nextInfo: {
          gu: `સવારની OPD · ${config.morningEnd} વાગ્યા સુધી`,
          en: `Morning OPD · Until ${format12Hour(config.morningEnd)}`,
          hi: `सुबह की OPD · ${format12Hour(config.morningEnd)} तक`,
        },
      };
    }
    if (mins >= eStart && mins < eEnd) {
      return {
        label: { gu: 'હવે ખુલ્લું છે', en: 'Open Now', hi: 'अभी खुला है' },
        nextInfo: {
          gu: `સાંજની OPD · ${config.eveningEnd} વાગ્યા સુધી`,
          en: `Evening OPD · Until ${format12Hour(config.eveningEnd)}`,
          hi: `शाम की OPD · ${format12Hour(config.eveningEnd)} तक`,
        },
      };
    }
    if (mins < mStart) {
      return {
        label: { gu: 'હાલ બંધ છે', en: 'Currently Closed', hi: 'अभी बंद है' },
        nextInfo: {
          gu: `આજે સવારે ${format12Hour(config.morningStart)} વાગ્યે ખુલશે`,
          en: `Opens today at ${format12Hour(config.morningStart)}`,
          hi: `आज सुबह ${format12Hour(config.morningStart)} बजे खुलेगा`,
        },
      };
    }
    if (mins < eStart) {
      return {
        label: { gu: 'બપોરનો વિરામ', en: 'Afternoon Break', hi: 'दोपहर का विराम' },
        nextInfo: {
          gu: `આજે બપોરે ${format12Hour(config.eveningStart)} વાગ્યે ખુલશે`,
          en: `Reopens today at ${format12Hour(config.eveningStart)}`,
          hi: `आज दोपहर ${format12Hour(config.eveningStart)} बजे पुनः खुलेगा`,
        },
      };
    }
    return {
      label: { gu: 'આજની OPD પૂર્ણ', en: 'Closed for Today', hi: 'आज की OPD समाप्त' },
      nextInfo: {
        gu: `આવતીકાલે સવારે ${format12Hour(config.morningStart)} વાગ્યે ખુલશે`,
        en: `Opens tomorrow at ${format12Hour(config.morningStart)}`,
        hi: `कल सुबह ${format12Hour(config.morningStart)} बजे खुलेगा`,
      },
    };
  }

  function getModeLabel(mode, lang) {
    const map = {
      clinic: { gu: 'ક્લિનિકમાં મુલાકાત', en: 'In-Clinic Visit', hi: 'क्लिनिक में परामर्श' },
      online: { gu: 'ઑનલાઇન કન્સલ્ટેશન', en: 'Online Consultation', hi: 'ऑनलाइन परामर्श' },
      call: { gu: 'મને કૉલ કરો', en: 'Request Callback', hi: 'मुझे कॉल करें' },
    };
    return map[mode][lang];
  }

  function buildWhatsAppBookingUrl(rec, lang) {
    const lines = [
      lang === 'en'
        ? 'Namaste, I would like to request an appointment at Sunshine Ayurveda Clinic.'
        : lang === 'hi'
          ? 'नमस्ते, मैं सनशाइन आयुर्वेद क्लिनिक में अपॉइंटमेंट बुक करना चाहता/चाहती हूँ।'
          : 'નમસ્તે, સનશાઇન આયુર્વેદા ક્લિનિકમાં મુલાકાત માટે સમય જોઈએ છે.',
      `Ref: ${rec.refCode}`,
      `Name: ${rec.name}`,
      `Mobile: ${rec.phone}`,
      rec.doctorName ? `Doctor: ${rec.doctorName}` : '',
      rec.topic ? `Topic: ${rec.topic}` : '',
      `Mode: ${getModeLabel(rec.mode, lang)}`,
      rec.date ? `Preferred Date: ${rec.date}` : '',
      rec.hasReports ? 'Previous Reports: Yes' : '',
      rec.doshaResult ? `Dosha Self-Check: ${rec.doshaResult}` : '',
      rec.notes ? `Notes: ${rec.notes}` : '',
    ].filter(Boolean);
    return `https://wa.me/91${rec.whatsappTarget}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function openWhatsAppUrl(url) {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate || !isoDate.includes('-')) return isoDate;
    const [y, m, d] = isoDate.split('-');
    return `${d}/${m}/${y}`;
  }

  function loadImgForPdf(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function drawRoundedRectPdf(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function wrapPdfLines(ctx, text, maxWidth, maxLines = 4) {
    const words = String(text || '').trim().split(/\s+/);
    const lines = [];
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

  function buildSinglePagePdfFromJpeg(jpegBytes, imgW, imgH) {
    const encoder = new TextEncoder();
    const pageW = 595.28;
    const pageH = 841.89;
    const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
    const contentBytes = encoder.encode(contentStream);
    const chunks = [];
    const offsets = [0];
    let bytePos = 0;

    const pushBytes = (b) => { chunks.push(b); bytePos += b.length; };
    const pushText = (s) => { pushBytes(encoder.encode(s)); };

    pushText('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');
    offsets.push(bytePos);
    pushText('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    offsets.push(bytePos);
    pushText('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
    offsets.push(bytePos);
    pushText(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);
    offsets.push(bytePos);
    pushText(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
    pushBytes(jpegBytes);
    pushText('\nendstream\nendobj\n');
    offsets.push(bytePos);
    pushText(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
    pushBytes(contentBytes);
    pushText('endstream\nendobj\n');

    const xrefStart = bytePos;
    pushText(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
    for (let i = 1; i < offsets.length; i++) {
      pushText(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
    }
    pushText(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

    const combined = new Uint8Array(bytePos);
    let cursor = 0;
    for (const c of chunks) {
      combined.set(c, cursor);
      cursor += c.length;
    }
    return new Blob([combined], { type: 'application/pdf' });
  }

  async function downloadTicketPdf(record, config, lang) {
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch {}
    }
    const logoImg = await loadImgForPdf(CLINIC_ASSETS.logoLight);

    const W = 1448;
    const H = 2048;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const fontBody = '"Noto Sans Gujarati", "Noto Sans Devanagari", system-ui, -apple-system, sans-serif';
    const fontDisplay = '"Fraunces", Georgia, serif';

    const labels = {
      tagline: lang === 'en' ? 'Authentic Root-Cause Ayurvedic Healing · Sarthana Jakatnaka, Surat' : lang === 'hi' ? 'प्रामाणिक जड़-मूल आयुर्वेदिक चिकित्सा · सरथाना जकातनाका, सूरत' : 'મૂળમાંથી સચોટ આયુર્વેદિક સારવાર · સરથાણા જકાતનાકા, સુરત',
      ticketTag: lang === 'en' ? 'APPOINTMENT TICKET' : lang === 'hi' ? 'अपॉइंटमेंट टिकट' : 'એપોઇન્ટમેન્ટ ટિકિટ',
      confirmedTitle: lang === 'en' ? 'Your Appointment Request Is Booked!' : lang === 'hi' ? 'आपका अपॉइंटमेंट बुक हो गया है!' : 'તમારી એપોઇન્ટમેન્ટ બુક થઈ ગઈ છે!',
      confirmedSub: lang === 'en' ? 'Digital appointment slip · Our clinic team will confirm your exact time via WhatsApp or call.' : lang === 'hi' ? 'डिजिटल अपॉइंटमेंट स्लिप · क्लिनिक टीम WhatsApp या कॉल पर आपका सटीक समय कन्फर्म करेगी।' : 'ડિજિટલ એપોઇન્ટમેન્ટ ટિકિટ · ક્લિનિક ટીમ WhatsApp અથવા કૉલ દ્વારા ચોક્કસ સમય જણાવશે.',
      feeBadge: lang === 'en' ? `Consultation Fee: ₹${config.fee}` : lang === 'hi' ? `परामर्श शुल्क: ₹${config.fee}` : `કન્સલ્ટેશન ફી: ₹${config.fee}`,
      bookingSection: lang === 'en' ? 'PATIENT & APPOINTMENT DETAILS' : lang === 'hi' ? 'रोगी एवं अपॉइंटमेंट विवरण' : 'દર્દી અને એપોઇન્ટમેન્ટની સંપૂર્ણ વિગતો',
      patientName: lang === 'en' ? 'Patient Name' : lang === 'hi' ? 'रोगी का नाम' : 'દર્દીનું નામ',
      mobile: lang === 'en' ? 'Mobile Number' : lang === 'hi' ? 'मोबाइल नंबर' : 'મોબાઇલ નંબર',
      dateSlot: lang === 'en' ? 'Preferred Date' : lang === 'hi' ? 'मुलाकात की तारीख' : 'મુલાકાતની તારીખ',
      mode: lang === 'en' ? 'Consultation Mode' : lang === 'hi' ? 'परामर्श प्रकार' : 'મુલાકાતનો પ્રકાર',
      doctor: lang === 'en' ? 'Consulting Physician' : lang === 'hi' ? 'परामर्श चिकित्सक' : 'ડૉક્ટર',
      topic: lang === 'en' ? 'Consultation Concern' : lang === 'hi' ? 'सलाह का विषय' : 'સલાહનો વિષય',
      reports: lang === 'en' ? 'Previous Lab Reports' : lang === 'hi' ? 'पुरानी मेडिकल रिपोर्ट' : 'જૂના રિપોર્ટ',
      reportsYes: lang === 'en' ? 'Yes (Bring along)' : lang === 'hi' ? 'हाँ (साथ लाएं)' : 'હા (સાથે લાવવા)',
      reportsNo: lang === 'en' ? 'Not specified' : lang === 'hi' ? 'उल्लेखित नहीं' : 'ઉલ્લેખ નથી',
      status: lang === 'en' ? 'Booking Status' : lang === 'hi' ? 'बुकिंग स्थिति' : 'બુકિંગ સ્થિતિ',
      statusVal: lang === 'en' ? 'Confirmed' : lang === 'hi' ? 'बुक हो गया' : 'બુક થઈ ગયું',
      dosha: lang === 'en' ? 'Dosha Self-Check' : lang === 'hi' ? 'दोष जांच विवरण' : 'દોષ / પ્રકૃતિ નોંધ',
      notes: lang === 'en' ? 'Patient Notes' : lang === 'hi' ? 'अतिरिक्त नोट' : 'દર્દીની નોંધ',
      clinicSection: lang === 'en' ? 'CLINIC INFORMATION & VISIT GUIDE' : lang === 'hi' ? 'क्लिनिक जानकारी एवं निर्देश' : 'ક્લિનિકની વિગતો અને મુલાકાત માર્ગદર્શિકા',
      addressLabel: lang === 'en' ? 'Clinic Address' : lang === 'hi' ? 'क्लिनिक का पता' : 'ક્લિનિકનું સરનામું',
      timingsLabel: lang === 'en' ? 'OPD Timings (IST)' : lang === 'hi' ? 'OPD समय (IST)' : 'OPD નો સમય (IST)',
      helplineLabel: lang === 'en' ? 'Phone & WhatsApp' : lang === 'hi' ? 'फ़ोन एवं WhatsApp' : 'ફોન અને WhatsApp',
      tipsTitle: lang === 'en' ? 'Helpful Guidelines for Your Consultation' : lang === 'hi' ? 'परामर्श के लिए उपयोगी सुझाव' : 'મુલાકાત માટે ઉપયોગી સૂચનાઓ',
      tips: lang === 'en'
        ? [
            '1. Our clinic team will confirm your exact consultation time on WhatsApp or call.',
            '2. Bring recent blood reports, sonography, or current medicine list if available.',
            '3. Need to update your visit date? Message us on WhatsApp (+91 95375 31791) with your Ticket Ref.',
          ]
        : lang === 'hi'
          ? [
              '1. क्लिनिक टीम WhatsApp या कॉल पर आपका सटीक परामर्श समय कन्फर्म करेगी।',
              '2. यदि उपलब्ध हो तो पुरानी जांच रिपोर्ट या वर्तमान दवाइयों की सूची साथ लाएं।',
              '3. तारीख बदलने के लिए टिकट रेफरेंस के साथ WhatsApp (+91 95375 31791) पर संदेश भेजें।',
            ]
          : [
              '1. ક્લિનિક ટીમ WhatsApp અથવા કૉલ દ્વારા તમારો ચોક્કસ મુલાકાત સમય કન્ફર્મ કરશે.',
              '2. જો કોઈ જૂના રિપોર્ટ, સોનોગ્રાફી કે ચાલુ દવાઓ હોય તો સાથે અવશ્ય લાવશો.',
              '3. તારીખ બદલવી હોય તો ટિકિટ નંબર સાથે +91 95375 31791 પર WhatsApp કરશો.',
            ],
    };

    ctx.fillStyle = '#fffcf6';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#e2d6bc';
    ctx.lineWidth = 4;
    drawRoundedRectPdf(ctx, 36, 36, W - 72, H - 72, 28);
    ctx.stroke();

    ctx.fillStyle = '#103e32';
    drawRoundedRectPdf(ctx, 56, 56, W - 112, 250, 24);
    ctx.fill();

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
      const maxDim = 116;
      const sc = Math.min(maxDim / logoImg.width, maxDim / logoImg.height);
      const dw = logoImg.width * sc;
      const dh = logoImg.height * sc;
      ctx.drawImage(logoImg, logoCx - dw / 2, logoCy - dh / 2, dw, dh);
    }

    ctx.fillStyle = '#ffefc8';
    ctx.font = `700 48px ${fontDisplay}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(config.clinicName, 272, 160);

    ctx.fillStyle = '#cfe5d8';
    ctx.font = `500 22px ${fontBody}`;
    wrapPdfLines(ctx, labels.tagline, 660, 2).forEach((line, idx) => {
      ctx.fillText(line, 272, 204 + idx * 30);
    });

    ctx.fillStyle = '#185947';
    drawRoundedRectPdf(ctx, W - 388, 108, 300, 142, 18);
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

    let y = 336;
    ctx.fillStyle = '#ebf6ee';
    drawRoundedRectPdf(ctx, 56, y, W - 112, 142, 20);
    ctx.fill();
    ctx.strokeStyle = '#9ec9ab';
    ctx.lineWidth = 2.5;
    ctx.stroke();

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
    wrapPdfLines(ctx, labels.confirmedSub, 780, 2).forEach((line, idx) => {
      ctx.fillText(line, 170, y + 96 + idx * 27);
    });

    ctx.fillStyle = '#ffffff';
    drawRoundedRectPdf(ctx, W - 404, y + 34, 320, 74, 14);
    ctx.fill();
    ctx.strokeStyle = '#d3b67a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#8c440e';
    ctx.font = `700 20px ${fontBody}`;
    ctx.textAlign = 'center';
    ctx.fillText(labels.feeBadge, W - 244, y + 78);

    y = 508;
    const detailsHeight = 760;
    ctx.fillStyle = '#ffffff';
    drawRoundedRectPdf(ctx, 56, y, W - 112, detailsHeight, 22);
    ctx.fill();
    ctx.strokeStyle = '#d8d2c1';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#f8f3e6';
    drawRoundedRectPdf(ctx, 58, y + 2, W - 116, 68, 20);
    ctx.fill();
    ctx.fillStyle = '#143f34';
    ctx.font = `700 22px ${fontBody}`;
    ctx.textAlign = 'left';
    ctx.fillText(labels.bookingSection, 94, y + 45);

    const matchedDoc = (state.teamContent?.doctors || DOCTORS).find((d) => d.id === record.doctorId) || DOCTORS.find((d) => d.id === record.doctorId);
    const doctorDisplay = matchedDoc
      ? `${t(matchedDoc.name, lang)} (${matchedDoc.degree} · ${matchedDoc.registration})`
      : record.doctorName || (lang === 'en' ? 'Any Available Doctor' : lang === 'hi' ? 'कोई भी उपलब्ध डॉक्टर' : 'કોઈ પણ ઉપલબ્ધ ડૉક્ટર');

    const colLeftX = 94;
    const colRightX = W / 2 + 24;
    const colW = W / 2 - 140;
    let rowY = y + 108;

    const drawField = (x, fy, width, label, value, highlight = false) => {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#62766b';
      ctx.font = `600 18px ${fontBody}`;
      ctx.fillText(label, x, fy);
      ctx.fillStyle = highlight ? '#155340' : '#143f34';
      ctx.font = `700 25px ${fontBody}`;
      wrapPdfLines(ctx, value, width, 2).forEach((vl, i) => {
        ctx.fillText(vl, x, fy + 34 + i * 31);
      });
    };

    const drawRowRule = (ry) => {
      ctx.strokeStyle = '#efe8d8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(94, ry - 26);
      ctx.lineTo(W - 94, ry - 26);
      ctx.stroke();
    };

    drawField(colLeftX, rowY, colW, labels.patientName, record.name);
    drawField(colRightX, rowY, colW, labels.mobile, `+91 ${record.phone}`);
    rowY += 104;

    drawRowRule(rowY);
    drawField(colLeftX, rowY, colW, labels.dateSlot, formatDisplayDate(record.date), true);
    drawField(colRightX, rowY, colW, labels.mode, getModeLabel(record.mode, lang));
    rowY += 104;

    drawRowRule(rowY);
    drawField(colLeftX, rowY, W - 188, labels.doctor, doctorDisplay);
    rowY += 100;

    drawRowRule(rowY);
    drawField(colLeftX, rowY, colW, labels.topic, record.topic || (lang === 'en' ? 'General Ayurvedic Consultation' : lang === 'hi' ? 'सामान्य आयुर्वेद परामर्श' : 'સામાન્ય આયુર્વેદ સલાહ'));
    drawField(colRightX, rowY, colW, labels.status, labels.statusVal, true);
    rowY += 104;

    drawRowRule(rowY);
    drawField(colLeftX, rowY, colW, labels.reports, record.hasReports ? labels.reportsYes : labels.reportsNo);
    drawField(colRightX, rowY, colW, labels.dosha, record.doshaResult || (lang === 'en' ? 'To be assessed during visit' : lang === 'hi' ? 'परामर्श के समय जांच' : 'મુલાકાત સમયે તપાસ'));
    rowY += 104;

    if (record.notes) {
      drawRowRule(rowY);
      drawField(colLeftX, rowY, W - 188, labels.notes, record.notes);
    }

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

    ctx.fillStyle = '#fffcf6';
    ctx.beginPath();
    ctx.arc(36, perfY, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W - 36, perfY, 18, 0, Math.PI * 2);
    ctx.fill();

    const clinicY = perfY + 36;
    const clinicH = 528;
    ctx.fillStyle = '#f8f4ea';
    drawRoundedRectPdf(ctx, 56, clinicY, W - 112, clinicH, 22);
    ctx.fill();
    ctx.strokeStyle = '#ded4bc';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#8c440e';
    ctx.font = `700 22px ${fontBody}`;
    ctx.fillText(labels.clinicSection, 94, clinicY + 52);

    ctx.fillStyle = '#62766b';
    ctx.font = `600 18px ${fontBody}`;
    ctx.fillText(labels.addressLabel, 94, clinicY + 98);
    ctx.fillStyle = '#143f34';
    ctx.font = `600 22px ${fontBody}`;
    wrapPdfLines(ctx, config.addressEn, W - 188, 2).forEach((al, idx) => {
      ctx.fillText(al, 94, clinicY + 130 + idx * 30);
    });

    const infoRowY = clinicY + 216;
    ctx.fillStyle = '#62766b';
    ctx.font = `600 18px ${fontBody}`;
    ctx.fillText(labels.timingsLabel, 94, infoRowY);
    ctx.fillText(labels.helplineLabel, colRightX, infoRowY);

    ctx.fillStyle = '#143f34';
    ctx.font = `700 23px ${fontBody}`;
    ctx.fillText(`${format12Hour(config.morningStart)} – ${format12Hour(config.morningEnd)}  |  ${format12Hour(config.eveningStart)} – ${format12Hour(config.eveningEnd)}`, 94, infoRowY + 36);
    ctx.fillText(`+91 ${config.primaryPhone}  ·  +91 ${config.secondaryPhone}`, colRightX, infoRowY + 36);

    const tipsY = clinicY + 292;
    ctx.fillStyle = '#ffffff';
    drawRoundedRectPdf(ctx, 90, tipsY, W - 180, 214, 16);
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
      wrapPdfLines(ctx, tip, W - 240, 2).forEach((tl, idx) => {
        ctx.fillText(tl, idx === 0 ? 118 : 138, tipCursorY);
        tipCursorY += 25;
      });
      tipCursorY += 12;
    });

    const footY = H - 112;
    ctx.fillStyle = '#143f34';
    ctx.font = `700 21px ${fontDisplay}`;
    ctx.textAlign = 'left';
    ctx.fillText('Sunshine Ayurveda Clinic · Surat', 58, footY);

    ctx.fillStyle = '#5c7265';
    ctx.font = `500 18px ${fontBody}`;
    ctx.textAlign = 'right';
    ctx.fillText('Instagram: @_sunshine_ayurveda_   ·   YouTube: @SunshineAyurveda1', W - 58, footY);

    ctx.fillStyle = '#8c440e';
    ctx.font = `500 17px ${fontBody}`;
    ctx.textAlign = 'left';
    ctx.fillText(`Google Maps: ${config.mapsUrl}`, 58, footY + 34);

    ctx.fillStyle = '#62766b';
    ctx.textAlign = 'right';
    ctx.fillText(`Generated: ${new Date().toLocaleDateString('en-IN')}`, W - 58, footY + 34);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.93);
    const base64 = dataUrl.split(',')[1];
    const binaryStr = atob(base64);
    const jpegBytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) jpegBytes[i] = binaryStr.charCodeAt(i);

    const pdfBlob = buildSinglePagePdfFromJpeg(jpegBytes, W, H);
    const blobUrl = URL.createObjectURL(pdfBlob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `Sunshine-Ayurveda-Ticket-${record.refCode}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
  }

  function calcIndianBmi(h, w) {
    if (!h || !w || h < 80 || h > 240 || w < 15 || w > 250) return null;
    const m = h / 100;
    const bmi = Number((w / (m * m)).toFixed(1));
    if (bmi < 18.5) return { bmi, categoryKey: 'under', color: '#3b6ea5' };
    if (bmi < 23) return { bmi, categoryKey: 'ideal', color: '#155340' };
    if (bmi < 25) return { bmi, categoryKey: 'over', color: '#b86814' };
    return { bmi, categoryKey: 'obese', color: '#a23b26' };
  }

  // Application State
  const state = {
    lang: loadStorage(STORAGE_KEYS.lang, 'gu'),
    config: DEFAULT_CLINIC_CONFIG,
    siteContent: cloneDefaultSiteContent(),
    hasCustomSiteOverride: false,
    teamContent: cloneDefaultTeamContent(),
    hasCustomTeamOverride: false,
    customGalleryItems: [],
    gallerySettings: cloneDefaultGallerySettings(),
    hasCustomGalleryOverride: false,
    faqs: cloneDefaultFaqs(),
    hasCustomFaqsOverride: false,
    treatments: cloneDefaultTreatments(),
    hasCustomTreatmentsOverride: false,
    guideVideos: cloneDefaultGuideVideos(),
    hasCustomGuideVideosOverride: false,
    reviews: loadStorage(STORAGE_KEYS.reviews, INITIAL_REVIEWS),
    appointments: loadStorage(STORAGE_KEYS.appointments, []),
    activeBookingId: loadStorage(STORAGE_KEYS.activeBooking, null),
    gallery: loadStorage(STORAGE_KEYS.gallery, INITIAL_GALLERY),

    mobileMenuOpen: false,
    bannerDismissed: false,
    returnedFromWhatsApp: false,
    leftForWhatsApp: false,
    pdfDownloading: false,
    addressCopied: false,

    activeTreatmentId: null,
    bodyMapZoneId: 'digestion',
    bodyMapViewSide: 'front',

    wellnessTab: 'dosha',
    doshaStep: 0,
    doshaAnswers: {},
    bmiHeight: '165',
    bmiWeight: '68',

    form: {
      name: '',
      phone: '',
      doctorId: '',
      topic: '',
      mode: 'clinic',
      date: getTodayISO(),
      whatsappTarget: '9537531791',
      hasReports: false,
      notes: '',
      doshaResult: '',
    },
    bookingError: '',
    bookingSubmitting: false,
    historyOpen: false,

    showcasePanel: 'videos',
    guideIndex: 0,
    playingGuideId: null,
    guideThumbScrollLeft: 0,
    shouldScrollGuideThumb: false,
    videoErrors: {},
    reviewIndex: 0,

    openFaqId: FAQS[0].id,
    lightboxId: null,

    studioOpen: false,
    studioTab: 'bookings',
    studioNotice: '',
    studioDraftPhotoTitle: '',
    studioDraftPhotoCaption: '',
    studioDraftTheme: null,
    studioDraftCustomTheme: null,
    studioCustomPaletteInput: '',
    studioRefImgMsg: '',

    pwa: {
      deferredPrompt: null,
      isInstalled:
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true,
      isIOS:
        /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase()) &&
        !window.MSStream,
      iosGuideOpen: false,
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    },

    admin: {
      authReady: false,
      user: null,
      isAdmin: false,
      isOwner: false,
      authError: '',
      signingIn: false,
      loginEmail: '',
      loginPassword: '',
      showPassword: false,
      emailSigningIn: false,
      verifyMsg: '',
      verifyBusy: false,
      activeNav: 'bookings',
      openGroups: { operations: true, content: true, appearance: true, tools: true, security: true },
      mobileSidebarOpen: false,
      sidebarCollapsed: false,
      appointments: [],
      reviews: [],
      adminEmails: [],
      dataError: '',
      searchQuery: '',
      statusFilter: 'all',
      dateFilterMode: 'all',
      customDate: getTodayISO(),
      confirmDeleteId: null,
      busyAptId: null,
      pdfDownloadingId: null,
      settingsSavedMsg: '',
      draftFee: null,
      draftBannerOn: null,
      draftBannerGu: null,
      draftBannerEn: null,
      draftBannerHi: null,
      draftFestivalElements: null,
      draftFestivalTheme: null,
      draftCustomTheme: null,
      customPaletteInput: '',
      refImgMsg: '',
      adminMsg: '',
      newAdminEmail: '',
      reviewAuthor: '',
      reviewStars: 5,
      reviewBody: '',
      reviewSaving: false,
      reviewMsg: '',
      reviewError: '',
      contentDraft: cloneDefaultSiteContent(),
      contentEditLang: 'gu',
      contentSaving: false,
      contentStatus: '',
      contentError: '',
      contentHasBackup: false,
      contentConfirmResetAll: false,
      // Phase 2: Doctors & Founders
      doctorsDraft: cloneDefaultTeamContent(),
      doctorsEditLang: 'gu',
      doctorsSaving: false,
      doctorsStatus: '',
      doctorsError: '',
      doctorsHasBackup: false,
      doctorsConfirmResetAll: false,
      // Phase 2: Gallery
      galleryDraft: cloneDefaultGallerySettings(),
      gallerySaving: false,
      galleryStatus: '',
      galleryError: '',
      galleryHasBackup: false,
      galleryConfirmResetAll: false,
      galleryNewTitle: '',
      galleryNewCaption: '',
      galleryNewUrl: '',
      galleryCustomEdits: {},
      galleryConfirmDeleteId: null,
      // Phase 2: FAQs
      faqsDraft: cloneDefaultFaqs(),
      faqsEditLang: 'gu',
      faqsSaving: false,
      faqsStatus: '',
      faqsError: '',
      faqsHasBackup: false,
      faqsConfirmResetAll: false,
      // Phase 3: Treatments
      treatmentsDraft: cloneDefaultTreatments(),
      treatmentsEditLang: 'gu',
      treatmentsExpandedId: null,
      treatmentsSaving: false,
      treatmentsStatus: '',
      treatmentsError: '',
      treatmentsHasBackup: false,
      treatmentsConfirmResetAll: false,
      // Phase 3: Guide Videos
      videosDraft: cloneDefaultGuideVideos(),
      videosEditLang: 'gu',
      videosExpandedId: null,
      videosSaving: false,
      videosStatus: '',
      videosError: '',
      videosHasBackup: false,
      videosConfirmResetAll: false,
      // Media Compressor
      mcMode: 'image',
      mcImgFile: null,
      mcImgPreset: 'balanced',
      mcImgMaxWidth: 960,
      mcImgQuality: 74,
      mcImgFormat: 'image/webp',
      mcImgBusy: false,
      mcImgResult: null,
      mcImgError: '',
      mcVidFile: null,
      mcVidPreset: 'balanced',
      mcVidBusy: false,
      mcVidProgress: 0,
      mcVidResult: null,
      mcVidError: '',
      mcVidAbort: null,
      mcPosterBusy: false,
      mcPosterResult: null,
    },
  };

  function getEffectiveConfig() {
    return mergeConfigWithSiteContent(state.config, state.siteContent);
  }

  function getEffectiveGallery() {
    return buildEffectiveGallery(INITIAL_GALLERY, state.customGalleryItems, state.gallerySettings);
  }

  function isAdminRoute() {
    const h = (window.location.hash || '').replace(/\/+$/, '').toLowerCase();
    const p = (window.location.pathname || '').replace(/\/+$/, '').toLowerCase();
    return h === '#/admin' || h === '#admin' || p.endsWith('/admin');
  }

  function exitAdminRoute() {
    try {
      if (window.location.hash.toLowerCase().includes('admin')) {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#home`);
      } else if (window.location.pathname.toLowerCase().endsWith('/admin')) {
        window.history.replaceState(null, '', './');
      }
    } catch {
      window.location.hash = '#home';
    }
    syncAdminPanelLifecycle();
    render();
  }

  function getActiveBooking() {
    return state.appointments.find((a) => a.id === state.activeBookingId && a.status !== 'cancelled') || null;
  }

  function getUpcomingBooking() {
    const today = getTodayISO();
    return state.appointments.find((a) => a.status !== 'cancelled' && a.date >= today) || null;
  }

  function persistAll() {
    document.documentElement.lang = state.lang;
    saveStorage(STORAGE_KEYS.lang, state.lang);
    saveStorage(STORAGE_KEYS.config, state.config);
    saveStorage(STORAGE_KEYS.reviews, state.reviews);
    saveStorage(STORAGE_KEYS.appointments, state.appointments);
    saveStorage(STORAGE_KEYS.activeBooking, state.activeBookingId);
    saveStorage(STORAGE_KEYS.gallery, state.gallery);
  }

  function scrollToId(id) {
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 30);
  }

  // Render Templates
  function renderHeaderHero() {
    const { lang, siteContent } = state;
    const config = getEffectiveConfig();
    const heroText = siteContent.hero || cloneDefaultHeroContent();
    const status = getClinicLiveStatus(config);
    const waDirect = `https://wa.me/91${config.primaryPhone}?text=${encodeURIComponent(
      lang === 'en'
        ? 'Namaste, I would like to know available appointment timings at Sunshine Ayurveda Clinic.'
        : lang === 'hi'
          ? 'नमस्ते, मुझे सनशाइन आयुर्वेद क्लिनिक में अपॉइंटमेंट के समय की जानकारी चाहिए।'
          : 'નમસ્તે, મુલાકાત માટે સમય જાણવો છે'
    )}`;

    const upcomingBooking = getUpcomingBooking();
    const bannerText = upcomingBooking
      ? lang === 'en'
        ? `<strong>Appointment Booked:</strong> ${escapeHtml(formatDisplayDate(upcomingBooking.date))} (Ticket: <strong class="text-[#8c440e] tabular-nums">${escapeHtml(upcomingBooking.refCode)}</strong>)`
        : lang === 'hi'
          ? `<strong>आपका अपॉइंटमेंट बुक हो गया है:</strong> ${escapeHtml(formatDisplayDate(upcomingBooking.date))} (टिकट: <strong class="text-[#8c440e] tabular-nums">${escapeHtml(upcomingBooking.refCode)}</strong>)`
          : `<strong>તમારી એપોઇન્ટમેન્ટ બુક થઈ ગઈ છે:</strong> ${escapeHtml(formatDisplayDate(upcomingBooking.date))} (ટિકિટ: <strong class="text-[#8c440e] tabular-nums">${escapeHtml(upcomingBooking.refCode)}</strong>)`
      : '';

    const festivalTheme = getFestivalTheme(config.festivalTheme, config.customTheme);
    const motifThemeId = getMotifThemeId(config);
    const isFestivalActive = festivalTheme.id !== 'default';

    return `
      ${isFestivalActive ? `
        <div class="px-4 py-2 text-center text-[13px] font-medium" style="background-color: ${festivalTheme.bannerBg}; color: ${festivalTheme.bannerText};">
          <div class="mx-auto flex max-w-[1220px] items-center justify-center gap-2.5">
            ${renderFestivalMotif(motifThemeId, 'h-4 w-4 shrink-0 opacity-95')}
            <span class="leading-snug">${escapeHtml(t(festivalTheme.greeting, lang))}</span>
            ${renderFestivalMotif(motifThemeId, 'hidden h-4 w-4 shrink-0 opacity-95 sm:inline-block')}
          </div>
        </div>
      ` : ''}
      ${config.announcementEnabled ? `<div class="bg-[#103e32] px-4 py-1.5 text-center text-[13px] font-medium text-[#ffedc8]">${escapeHtml(t(config.announcement, lang))}</div>` : ''}
      ${upcomingBooking && !state.bannerDismissed ? `
        <div role="status" class="border-b border-[#c5dccb] bg-[#ebf6ee] px-3.5 py-2 text-[#143f34]">
          <div class="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div class="flex min-w-0 flex-1 items-center gap-2">
              <svg class="h-4 w-4 shrink-0 text-[#155340]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
              <p class="min-w-0 font-medium leading-snug">${bannerText}</p>
            </div>
            <div class="flex shrink-0 items-center gap-2">
              <button type="button" data-action="view-ticket" data-id="${escapeHtml(upcomingBooking.id)}" class="rounded-lg bg-[#155340] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#103e32]">${lang === 'en' ? 'View Ticket' : lang === 'hi' ? 'टिकट देखें' : 'ટિકિટ જુઓ'}</button>
              <button type="button" data-action="dismiss-booking-banner" aria-label="Dismiss booking notice" class="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#355348] hover:bg-[#d9ecde]">${ICONS.xSm}</button>
            </div>
          </div>
        </div>
      ` : ''}
      <header class="sticky top-0 z-40 border-b bg-white/95 backdrop-blur-md" style="border-bottom-color: ${festivalTheme.headerBorder};${isFestivalActive ? ` border-top: 2px solid ${festivalTheme.bannerBg};` : ''}">
        <div class="mx-auto flex max-w-[1220px] items-center justify-between gap-2 px-3.5 py-2.5 sm:gap-4 sm:px-5 md:px-8 lg:gap-6 lg:py-2.5">
          <a href="#home" class="flex min-w-0 items-center gap-2 focus-visible:rounded-md sm:gap-2.5 lg:shrink-0">
            <img src="${CLINIC_ASSETS.logoLight}" alt="Sunshine Ayurveda" class="h-8 w-10 shrink-0 object-contain sm:h-10 sm:w-12" />
            <span class="truncate font-display text-[17px] font-semibold tracking-tight text-[#143f34] sm:text-xl lg:text-2xl">Sunshine Ayurveda</span>
          </a>
          <nav aria-label="Primary navigation" class="hidden items-center gap-7 text-[15px] font-medium text-[#355348] lg:flex">
            <a href="#home" class="whitespace-nowrap shrink-0 transition-colors hover:text-[#a95512] hover:underline hover:underline-offset-8">${t(UI_STRINGS.nav.home, lang)}</a>
            <a href="#team" class="whitespace-nowrap shrink-0 transition-colors hover:text-[#a95512] hover:underline hover:underline-offset-8">${t(UI_STRINGS.nav.team, lang)}</a>
            <a href="#care" class="whitespace-nowrap shrink-0 transition-colors hover:text-[#a95512] hover:underline hover:underline-offset-8">${t(UI_STRINGS.nav.care, lang)}</a>
            <a href="#book" class="whitespace-nowrap shrink-0 transition-colors hover:text-[#a95512] hover:underline hover:underline-offset-8">${t(UI_STRINGS.nav.book, lang)}</a>
            <a href="#reviews" class="whitespace-nowrap shrink-0 transition-colors hover:text-[#a95512] hover:underline hover:underline-offset-8">${t(UI_STRINGS.nav.reviews, lang)}</a>
          </nav>
          <div class="flex shrink-0 items-center gap-2 sm:gap-2.5">
            ${renderPWAInstallBtn('header')}
            <a href="tel:+91${config.primaryPhone}" aria-label="${escapeHtml(t(UI_STRINGS.nav.call, lang))}" class="fest-cta-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#155340] px-3 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#103e32] sm:min-h-[42px] sm:gap-2 sm:px-4 sm:text-sm">
              ${isFestivalActive ? renderFestivalMotif(motifThemeId, 'h-3.5 w-3.5 shrink-0 text-[#fde68a]') : ''}${ICONS.phone}<span class="hidden min-[380px]:inline">${t(UI_STRINGS.nav.call, lang)}</span>
            </a>
            <button type="button" data-action="toggle-menu" aria-label="Toggle menu" class="inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl border border-[#d6ccb4] bg-[#fffcf6] text-[#143f34] sm:h-[42px] sm:w-[42px] lg:hidden">
              ${state.mobileMenuOpen ? ICONS.x : ICONS.menu}
            </button>
          </div>
        </div>
        ${state.mobileMenuOpen ? `
          <div class="border-t border-[#eadfca] bg-[#fffcf6] px-5 py-4 lg:hidden">
            <nav class="flex flex-col gap-1 text-[15px] font-medium text-[#143f34]">
              <a href="#home" data-action="close-menu" class="min-h-[44px] flex items-center rounded-lg px-2 hover:bg-[#f2ebda]">${t(UI_STRINGS.nav.home, lang)}</a>
              <a href="#team" data-action="close-menu" class="min-h-[44px] flex items-center rounded-lg px-2 hover:bg-[#f2ebda]">${t(UI_STRINGS.nav.team, lang)}</a>
              <a href="#care" data-action="close-menu" class="min-h-[44px] flex items-center rounded-lg px-2 hover:bg-[#f2ebda]">${t(UI_STRINGS.nav.care, lang)}</a>
              <a href="#wellness" data-action="close-menu" class="min-h-[44px] flex items-center rounded-lg px-2 hover:bg-[#f2ebda]">${t(UI_STRINGS.wellness.doshaTab, lang)}</a>
              <a href="#book" data-action="close-menu" class="min-h-[44px] flex items-center rounded-lg px-2 hover:bg-[#f2ebda]">${t(UI_STRINGS.nav.book, lang)}</a>
              <a href="#reviews" data-action="close-menu" class="min-h-[44px] flex items-center rounded-lg px-2 hover:bg-[#f2ebda]">${t(UI_STRINGS.nav.reviews, lang)}</a>
              <a href="#faq" data-action="close-menu" class="min-h-[44px] flex items-center rounded-lg px-2 hover:bg-[#f2ebda]">${t(UI_STRINGS.faq.heading, lang)}</a>
            </nav>
            ${renderPWAInstallBtn('drawer')}
          </div>
        ` : ''}
      </header>

      <main id="home" class="relative isolate overflow-hidden border-b" style="background: ${festivalTheme.heroBackground}; border-color: ${festivalTheme.headerBorder};">
        ${renderFestivalHeroBackdrop(festivalTheme, isFestivalActive)}
        ${isFestivalActive && config.festivalElements !== false ? `
          ${renderFestivalTopGarland(motifThemeId)}
          <div aria-hidden="true" class="fest-float pointer-events-none absolute right-6 top-10 -z-10 opacity-[0.28] md:right-12 md:opacity-[0.38]">
            ${renderFestivalRichElement(motifThemeId, 0, 'h-16 w-16 md:h-24 md:w-24')}
          </div>
          <div aria-hidden="true" class="fest-sway pointer-events-none absolute bottom-5 right-[42%] -z-10 hidden opacity-[0.28] lg:block" style="animation-delay: 0.9s;">
            ${renderFestivalRichElement(motifThemeId, 1, 'h-14 w-14')}
          </div>
        ` : ''}
        <div class="mx-auto grid max-w-[1220px] grid-cols-1 items-center gap-6 px-4 py-6 sm:px-5 sm:py-7 md:px-8 md:py-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-10 lg:py-10">
          <div class="min-w-0">
            <div class="mb-3.5 flex flex-wrap items-center justify-between gap-3">
              <div class="flex flex-wrap items-center gap-2 text-[13px] text-[#3f594e]">
                <span class="font-semibold text-[#143f34]">${status.label[lang]}</span>
                <span aria-hidden="true" class="text-[#9e8a64]">·</span>
                <span class="tabular-nums">${status.nextInfo[lang]}</span>
              </div>
              <div role="group" aria-label="Language selector" class="inline-flex items-center gap-1 rounded-lg border border-[#dfd5be] bg-white/80 p-0.5">
                ${[{ id: 'gu', l: 'ગુજરાતી' }, { id: 'en', l: 'EN' }, { id: 'hi', l: 'हिंदी' }].map((o) => `
                  <button type="button" data-action="set-lang" data-lang="${o.id}" class="min-h-[30px] rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${lang === o.id ? 'bg-[#103e32] text-white' : 'text-[#39554a] hover:text-[#103e32]'}">${o.l}</button>
                `).join('')}
              </div>
            </div>

            <div class="relative mx-auto mb-5 mt-1 flex h-32 w-32 items-center justify-center rounded-full border bg-white p-3.5 hero-orb-ring lg:hidden" style="border-color: ${festivalTheme.orbBorder};">
              ${isFestivalActive && config.festivalElements !== false ? renderFestivalOrbFrame(motifThemeId) : ''}
              <img src="${CLINIC_ASSETS.logoLight}" alt="Sunshine Ayurveda Clinic" class="relative z-10 h-full w-full object-contain" />
            </div>

            <div class="flex flex-wrap items-center gap-2.5">
              <p class="font-display text-xl font-semibold text-[#143f34] sm:text-2xl">${escapeHtml(config.clinicName)}</p>
              ${isFestivalActive ? `
                <span class="inline-flex items-center gap-1.5 text-xs font-semibold sm:text-sm" style="color: ${festivalTheme.accentColor};">
                  ${renderFestivalMotif(motifThemeId, 'h-4 w-4 shrink-0')}
                  ${escapeHtml(t(festivalTheme.label, lang))}
                </span>
              ` : ''}
            </div>

            <div class="fest-card mt-2.5 max-w-xl rounded-2xl border border-[#e5dac2] bg-white/85 p-3.5 backdrop-blur-sm">
              <div class="flex items-start gap-2.5 text-[14px] leading-relaxed text-[#2c4a3f]">
                ${ICONS.mapPin}
                <div class="min-w-0 flex-1">
                  <p lang="en">${escapeHtml(config.addressEn)}</p>
                  <div class="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-semibold">
                    <a href="${config.mapsUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[#93511d] underline underline-offset-4 hover:text-[#6f3b12]">${t(UI_STRINGS.hero.mapLink, lang)} ${ICONS.ext}</a>
                    <button type="button" data-action="copy-address" class="inline-flex items-center gap-1 text-[#355348] hover:text-[#103e32]">
                      ${state.addressCopied ? ICONS.check : ICONS.copy}
                      ${state.addressCopied ? t(UI_STRINGS.hero.copiedAddress, lang) : lang === 'en' ? 'Copy address' : lang === 'hi' ? 'पता कॉपी करें' : 'સરનામું કૉપી કરો'}
                    </button>
                  </div>
                </div>
              </div>
              <div class="mt-2.5 border-t border-[#e8dec7] pt-2.5">
                <p class="text-[13px] font-semibold text-[#143f34]">${escapeHtml(t(heroText.hoursTitle, lang))}</p>
                <div class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-[#355348] tabular-nums">
                  <span>${escapeHtml(t(heroText.morning, lang))}</span>
                  <span aria-hidden="true" class="hidden text-[#b39d76] sm:inline">·</span>
                  <span>${escapeHtml(t(heroText.evening, lang))}</span>
                </div>
              </div>
            </div>

            <h1 class="mt-4 max-w-2xl text-[clamp(1.85rem,5.2vw,3.75rem)] font-bold leading-[1.18] tracking-[-0.015em] text-[#143f34] break-words">
              ${escapeHtml(t(heroText.titleLine1, lang))}<br />
              <span style="color: ${festivalTheme.accentColor};">${escapeHtml(t(heroText.titleLine2, lang))}</span>
            </h1>
            <p class="mt-2.5 max-w-xl text-[15px] leading-[1.65] text-[#3f594e] sm:text-[17px]">${escapeHtml(t(heroText.subtitle, lang))}</p>

            <div class="mt-4 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <a href="#book" class="fest-cta-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#155340] px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#103e32] sm:min-h-[48px] sm:px-6 sm:text-[15px]">
                ${isFestivalActive ? renderFestivalMotif(motifThemeId, 'h-4 w-4 shrink-0 text-[#fde68a]') : ''}${escapeHtml(t(heroText.bookBtn, lang))} ${ICONS.extMd}
              </a>
              <a href="${waDirect}" target="_blank" rel="noopener noreferrer" class="fest-outline-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#b7c8bc] bg-white/90 px-4 py-3 text-sm font-semibold text-[#155340] whitespace-nowrap shrink-0 transition-colors hover:border-[#155340] hover:bg-white sm:min-h-[48px] sm:px-5 sm:text-[15px]">
                ${ICONS.wa} WhatsApp
              </a>
              <button type="button" data-action="open-dosha" class="inline-flex min-h-[46px] items-center px-2 text-sm font-semibold text-[#8c440e] underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors hover:text-[#663109] sm:min-h-[48px] sm:px-3 sm:text-[15px]">
                ${escapeHtml(t(heroText.doshaBtn, lang))} →
              </button>
            </div>

            <div class="mt-4 flex flex-wrap items-center gap-2.5 text-[15px] text-[#355348] tabular-nums">
              <span>${escapeHtml(t(heroText.feeLine, lang))} <strong class="text-[19px] font-bold" style="color: ${festivalTheme.accentColor};">₹${config.fee}</strong></span>
            </div>
          </div>

          <div class="hidden items-center justify-center lg:flex">
            <div class="relative flex aspect-square w-full max-w-[340px] items-center justify-center overflow-hidden rounded-full border bg-white/95 p-8 hero-orb-ring" style="border-color: ${festivalTheme.orbBorder};">
              ${isFestivalActive && config.festivalElements !== false ? renderFestivalOrbFrame(motifThemeId) : ''}
              <img src="${CLINIC_ASSETS.logoLight}" alt="Sunshine Ayurveda Clinic emblem" class="relative z-10 h-full w-full object-contain" />
            </div>
          </div>
        </div>
      </main>
    `;
  }

  function renderTeam() {
    const { lang, config } = state;
    const festivalTheme = getFestivalTheme(config.festivalTheme, config.customTheme);
    const motifThemeId = getMotifThemeId(config);
    const isFestivalActive = festivalTheme.id !== 'default';
    const showFestElements = isFestivalActive && config.festivalElements !== false;
    const liveFounders = (state.teamContent && state.teamContent.founders && state.teamContent.founders.length >= 2)
      ? state.teamContent.founders
      : FOUNDERS;
    const liveDoctors = (state.teamContent && Array.isArray(state.teamContent.doctors) && state.teamContent.doctors.length)
      ? state.teamContent.doctors
      : DOCTORS;
    return `
      <section id="team" class="px-4 py-9 text-center text-white md:px-8 md:py-11" style="background: var(--fest-team-bg, radial-gradient(ellipse at 50% 0%, #1a5142 0%, #0a372e 72%));">
        <div class="mx-auto max-w-[1060px]">
          <div class="mx-auto max-w-[740px]">
            <p class="font-display text-sm tracking-[0.18em]" style="color: var(--fest-team-gold, #ebce94);">Sunshine Ayurveda</p>
            <p class="mt-2 text-base font-medium text-[#ffedc8]">${t(UI_STRINGS.team.founderLabel, lang)}</p>
            <div lang="en" class="mt-2.5 grid grid-cols-2 items-center font-display text-[clamp(0.88rem,3.4vw,1.85rem)] font-medium leading-snug text-[#fffdf7] break-words">
              <span class="pr-2 sm:pr-6">${escapeHtml(liveFounders[0])}</span>
              <span class="border-l border-[#e5c488]/60 pl-2 sm:pl-6">${escapeHtml(liveFounders[1])}</span>
            </div>
            <div class="mt-3.5 flex items-center justify-center gap-3" style="color: var(--fest-team-gold, #e2bf7b);" aria-hidden="true">
              <span class="h-px w-[38%] bg-gradient-to-r from-transparent to-current opacity-65"></span>
              ${showFestElements ? renderFestivalRichElement(motifThemeId, 0, 'h-6 w-6 shrink-0') : '<span class="h-2 w-2 rotate-45 bg-current"></span>'}
              <span class="h-px w-[38%] bg-gradient-to-l from-transparent to-current opacity-65"></span>
            </div>
          </div>

          <h2 class="mt-5 text-[clamp(1.7rem,3vw,2.45rem)] font-bold text-white">${t(UI_STRINGS.team.heading, lang)}</h2>

          <div class="mx-auto mt-5 grid max-w-[820px] grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            ${liveDoctors.map((doc, idx) => `
              <article class="fest-card relative group flex h-full flex-row items-center gap-3.5 rounded-2xl bg-white p-3.5 text-left text-[#143f34] sm:flex-col sm:gap-3 sm:p-4 sm:text-center">
                ${showFestElements ? `<div aria-hidden="true" class="pointer-events-none absolute right-2.5 top-2.5 opacity-80 sm:right-3 sm:top-3">${renderFestivalRichElement(motifThemeId, idx, 'h-6 w-6')}</div>` : ''}
                <div class="fest-photo-frame aspect-square w-20 shrink-0 overflow-hidden rounded-xl bg-[#f3f0e8] min-[380px]:w-24 sm:w-full">
                  <img src="${escapeHtml(resolveDoctorPhoto(doc.teamPhoto, doc.id))}" alt="${escapeHtml(doc.displayName)}" loading="lazy" decoding="async" class="h-full w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]" />
                </div>
                <div class="flex min-w-0 flex-1 flex-col sm:w-full sm:items-center sm:pt-2 sm:pb-1">
                  <h3 class="font-display text-base font-bold leading-snug break-words text-[#143f34] min-[380px]:text-lg sm:text-2xl">${escapeHtml(doc.firstName)} <span class="italic font-semibold">${escapeHtml(doc.lastName || '')}</span></h3>
                  <p class="mt-1 text-xs font-medium break-words text-[#52685a] tabular-nums sm:text-sm">${escapeHtml(doc.degree)}${doc.registration ? ` · <span class="text-[#924811]">${escapeHtml(doc.registration)}</span>` : ''}</p>
                  <div class="mt-3 flex items-center sm:mt-4 sm:w-full sm:justify-center">
                    <button type="button" data-action="book-doctor" data-id="${escapeHtml(doc.id)}" class="fest-cta-btn inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#155340] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#103e32] sm:w-full sm:max-w-[230px] sm:px-5 sm:text-sm">
                      ${isFestivalActive ? renderFestivalMotif(motifThemeId, 'h-3.5 w-3.5 shrink-0 text-[#fde68a]') : ''}${ICONS.cal} ${t(UI_STRINGS.team.bookWith, lang)}
                    </button>
                  </div>
                </div>
              </article>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderTreatments() {
    const { lang } = state;
    const activeTreatments = state.treatments && state.treatments.length ? state.treatments : TREATMENTS;
    const core = activeTreatments.filter((tItem) => tItem.isCoreCard);
    const extended = activeTreatments.filter((tItem) => !tItem.isCoreCard);

    return `
      <section id="care" class="fest-section-pattern bg-[#fffdf8] px-4 py-9 md:px-8 md:py-11">
        <div class="mx-auto max-w-[1220px]">
          <div class="mx-auto max-w-2xl text-center">
            <h2 class="text-[clamp(1.7rem,3vw,2.45rem)] font-bold leading-tight text-[#143f34]">${t(UI_STRINGS.care.heading, lang)}</h2>
            <p class="mt-2 text-[15px] leading-relaxed text-[#496157]">${t(UI_STRINGS.care.subheading, lang)}</p>
          </div>
          ${core.length ? `
            <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-4">
              ${core.map((item) => {
                const idx = item.spriteIndex || 0;
                const px = `${(idx % 3) * 50}%`;
                const py = `${Math.floor(idx / 3) * 100}%`;
                return `
                  <button type="button" data-action="view-treatment" data-id="${item.id}" class="fest-card group flex flex-col items-center rounded-2xl border border-[#ede4d1] bg-white p-3 pb-4 text-center transition-all duration-200 hover:-translate-y-1 hover:border-[#cb8d36]">
                    ${item.image
                      ? `<img src="${item.image}" alt="${escapeHtml(t(item.title, lang))}" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="fest-photo-frame aspect-square w-full rounded-xl bg-[#fff7eb] object-cover" />`
                      : `<div class="fest-photo-frame treatment-sprite aspect-square w-full rounded-xl bg-[#fff7eb]" style="background-image: url(${CLINIC_ASSETS.careSprite}); background-position: ${px} ${py};" aria-hidden="true"></div>`}
                    <span class="mt-3 text-[15px] font-semibold leading-snug text-[#143f34] group-hover:text-[#a95512]">${t(item.title, lang)}</span>
                    <span class="mt-1 text-xs font-medium text-[#708074]">${lang === 'en' ? 'View guide →' : lang === 'hi' ? 'विवरण देखें →' : 'માહિતી જુઓ →'}</span>
                  </button>
                `;
              }).join('')}
            </div>
          ` : ''}
          ${extended.length ? `
            <div class="mt-4 grid grid-cols-1 gap-3 md:gap-4">
              ${extended.map((item) => `
                <button type="button" data-action="view-treatment" data-id="${item.id}" class="fest-card group flex h-full flex-col justify-between rounded-2xl border border-[#e6decb] bg-[#f8f5ec] p-4 text-left transition-colors hover:border-[#cb8d36] hover:bg-white">
                  <div>
                    <div class="flex items-center justify-between gap-2">
                      <h3 class="text-[17px] font-bold text-[#143f34] group-hover:text-[#a95512]">${t(item.title, lang)}</h3>
                      <span class="text-[#8c440e]">${ICONS.arrowRight}</span>
                    </div>
                    <p class="mt-2 text-sm leading-relaxed text-[#496157]">${t(item.shortDesc, lang)}</p>
                  </div>
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  function renderBodyMap() {
    const { lang, bodyMapZoneId, bodyMapViewSide } = state;
    const effConfig = getEffectiveConfig();
    const motifThemeId = getMotifThemeId(effConfig);
    const showFestElements = (effConfig.festivalTheme || 'default') !== 'default' && effConfig.festivalElements !== false;
    const activeZone = BODY_MAP_ZONES.find((z) => z.id === bodyMapZoneId) || BODY_MAP_ZONES[0];
    const side = bodyMapViewSide === 'back' ? 'back' : 'front';
    const activePinPoint = activeZone.coords[side];
    const visiblePins = BODY_MAP_ZONES.map((z) => (z.coords[side] ? { zone: z, pt: z.coords[side] } : null)).filter(Boolean);

    const copy = {
      eyebrow: { gu: 'શરીરનો પંચકર્મ નકશો', en: 'Interactive Panchakarma Guide', hi: 'इंटरैक्टिव पंचकर्म मानचित्र' },
      heading: { gu: 'તકલીફ ક્યાં છે? શરીર પર ક્લિક કરીને સારવાર જાણો', en: 'Tap Where It Hurts to See Ayurvedic Care', hi: 'समस्या कहाँ है? शरीर पर क्लिक कर उपचार जानें' },
      subheading: { gu: 'શરીરના ભાગ અથવા નીચેના બટન પસંદ કરો — તરત યોગ્ય પંચકર્મ ચિકિત્સા, દોષ અને ઘરેલું કાળજી જુઓ.', en: 'Select any body zone on the diagram or quick tabs to explore root-cause Panchakarma therapies and home guidance.', hi: 'शरीर के हिस्से या नीचे दिए बटन चुनें — तुरंत सही पंचकर्म चिकित्सा, दोष और घरेलू देखभाल देखें।' },
      frontBtn: { gu: 'આગળનો ભાગ', en: 'Front View', hi: 'सामने का भाग' },
      backBtn: { gu: 'પાછળનો ભાગ', en: 'Back View', hi: 'पीछे का भाग' },
      quickSelectLabel: { gu: 'ઝડપથી ભાગ પસંદ કરો', en: 'Quick select zone', hi: 'त्वरित भाग चुनें' },
      doshaPrefix: { gu: 'સંબંધિત દોષ', en: 'Associated Dosha', hi: 'संबंधित दोष' },
      therapiesTitle: { gu: 'સૂચવેલી પંચકર્મ અને આયુર્વેદિક સારવાર', en: 'Recommended Panchakarma Therapies', hi: 'सुझाई गई पंचकर्म एवं आयुर्वेदिक चिकित्सा' },
      symptomsTitle: { gu: 'આ તકલીફોમાં ખાસ ઉપયોગી', en: 'Helpful For Symptoms Like', hi: 'इन लक्षणों में विशेष उपयोगी' },
      homeTipTitle: { gu: 'ઘરેલું કાળજી (વૈદ્યકીય સલાહ)', en: 'Daily Home Care Guidance', hi: 'दैनिक घरेलू देखभाल सलाह' },
      bookCta: { gu: 'આ સારવાર માટે મુલાકાત બુક કરો', en: 'Book Consultation for This', hi: 'इस उपचार के लिए अपॉइंटमेंट बुक करें' },
      backViewHint: { gu: 'કમર અને કરોડરજ્જુ માટે પાછળનો ભાગ જુઓ', en: 'Switch to Back View for Spine & Sciatica', hi: 'कमर व रीढ़ के लिए पीछे का भाग देखें' },
    };

    const interiorSvg = side === 'front'
      ? `<g stroke="#155340" stroke-opacity="0.22" fill="none" stroke-width="1.3">
          <line x1="160" y1="98" x2="160" y2="275" stroke-dasharray="3 4" />
          <path d="M 118 117 Q 138 124 156 118" />
          <path d="M 202 117 Q 182 124 164 118" />
          <path d="M 122 162 Q 160 176 198 162" stroke-dasharray="2 3" />
          <circle cx="160" cy="215" r="2.2" fill="#155340" fill-opacity="0.22" />
          <path d="M 121 384 Q 132 390 143 384" />
          <path d="M 177 384 Q 188 390 199 384" />
        </g>`
      : `<g stroke="#155340" stroke-opacity="0.26" fill="none" stroke-width="1.3">
          <line x1="160" y1="92" x2="160" y2="262" stroke-dasharray="4 3" />
          ${[120, 140, 160, 180, 200, 220, 240].map((vy) => `<line x1="154" y1="${vy}" x2="166" y2="${vy}" />`).join('')}
          <path d="M 120 128 Q 138 148 134 176" />
          <path d="M 200 128 Q 182 148 186 176" />
          <path d="M 134 234 Q 160 246 186 234" stroke-dasharray="2 3" />
          <path d="M 121 385 L 143 385" />
          <path d="M 177 385 L 199 385" />
        </g>`;

    return `
      <section id="bodymap" class="fest-section-pattern border-t border-[#eadfca] bg-[#fffcf6] px-4 py-9 md:px-8 md:py-11">
        <div class="mx-auto max-w-[1220px]">
          <div class="mx-auto max-w-2xl text-center">
            <div class="flex items-center justify-center gap-2 text-sm font-semibold text-[#a95512]">
              ${showFestElements ? renderFestivalMotif(motifThemeId, 'h-4 w-4 shrink-0') : ''}
              <span>${t(copy.eyebrow, lang)}</span>
            </div>
            <h2 class="mt-1.5 text-[clamp(1.7rem,3vw,2.45rem)] font-bold leading-tight text-[#143f34]" style="text-wrap:balance;">
              ${t(copy.heading, lang)}
            </h2>
            <p class="mt-2 text-[15px] leading-relaxed text-[#496157]">${t(copy.subheading, lang)}</p>
          </div>

          <div class="mt-7 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
            <div class="fest-card flex flex-col justify-between rounded-2xl border border-[#e3d9c3] bg-[#f7f3e8] p-4 sm:p-6 lg:col-span-5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div role="tablist" aria-label="Body perspective toggle" class="inline-flex items-center gap-1 rounded-xl border border-[#ded3ba] bg-white p-1">
                  <button type="button" data-action="bm-set-view" data-side="front" class="min-h-[38px] whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${side === 'front' ? 'bg-[#155340] text-white' : 'text-[#3f594e] hover:text-[#143f34]'}">${t(copy.frontBtn, lang)}</button>
                  <button type="button" data-action="bm-set-view" data-side="back" class="min-h-[38px] whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${side === 'back' ? 'bg-[#155340] text-white' : 'text-[#3f594e] hover:text-[#143f34]'}">${t(copy.backBtn, lang)}</button>
                </div>
                <button type="button" data-action="bm-toggle-view" class="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap shrink-0 text-xs font-semibold text-[#a95512] underline underline-offset-4 hover:text-[#155340]">
                  ${ICONS.rotate}
                  <span>${t(side === 'front' ? copy.backBtn : copy.frontBtn, lang)}</span>
                </button>
              </div>

              <div class="relative mx-auto my-4 w-full max-w-[290px] select-none">
                <div class="relative aspect-[320/520] w-full">
                  <svg viewBox="0 0 320 520" class="h-full w-full overflow-visible" role="img" aria-label="Interactive human body silhouette">
                    <defs>
                      <radialGradient id="bodyMapAura" cx="50%" cy="46%" r="52%">
                        <stop offset="0%" stop-color="#155340" stop-opacity="0.08" />
                        <stop offset="100%" stop-color="#155340" stop-opacity="0" />
                      </radialGradient>
                      <linearGradient id="bodyFillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stop-color="#ffffff" />
                        <stop offset="100%" stop-color="#f0e9d7" />
                      </linearGradient>
                    </defs>
                    <ellipse cx="160" cy="250" rx="135" ry="230" fill="url(#bodyMapAura)" />
                    <ellipse cx="160" cy="50" rx="25" ry="31" fill="url(#bodyFillGrad)" stroke="#8fa699" stroke-width="1.8" />
                    <path d="M 146 79 L 145 96 C 145 101, 110 105, 95 117 C 82 128, 72 186, 61 242 C 58 258, 63 272, 72 272 C 80 272, 84 256, 87 240 L 104 156 C 107 175, 110 198, 108 220 C 106 239, 103 259, 108 286 L 114 374 L 116 468 C 116 483, 122 496, 134 496 C 144 496, 148 483, 148 468 L 150 374 L 155 292 C 157 285, 163 285, 165 292 L 170 374 L 172 468 C 172 483, 176 496, 186 496 C 198 496, 204 483, 204 468 L 206 374 L 212 286 C 217 259, 214 239, 212 220 C 210 198, 213 175, 216 156 L 233 240 C 236 256, 240 272, 248 272 C 257 272, 262 258, 259 242 C 248 186, 238 128, 225 117 C 210 105, 175 101, 175 96 L 174 79 Z" fill="url(#bodyFillGrad)" stroke="#8fa699" stroke-width="1.8" stroke-linejoin="round" />
                    ${interiorSvg}
                    ${activePinPoint ? `<g pointer-events="none"><circle cx="${(activePinPoint.x / 100) * 320}" cy="${(activePinPoint.y / 100) * 520}" r="22" fill="#a95512" fill-opacity="0.1" stroke="#a95512" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="3 3" /></g>` : ''}
                  </svg>
                  ${visiblePins.map(({ zone, pt }) => {
                    const isAct = zone.id === activeZone.id;
                    const lbl = escapeHtml(t(zone.shortLabel, lang));
                    return `
                      <button type="button" data-action="bm-select-zone" data-zone="${zone.id}" aria-label="${lbl}" aria-pressed="${isAct ? 'true' : 'false'}" style="left:${pt.x}%;top:${pt.y}%;transform:translate(-50%,-50%)" class="group absolute z-10 flex h-11 w-11 items-center justify-center rounded-full focus:outline-none">
                        <span class="flex items-center justify-center rounded-full border-2 transition-transform duration-150 ${isAct ? 'h-6 w-6 scale-110 border-white bg-[#a95512] shadow-md' : 'h-4 w-4 border-white bg-[#155340] group-hover:scale-125 group-hover:bg-[#a95512]'}">
                          <span class="rounded-full bg-white ${isAct ? 'h-2 w-2' : 'h-1.5 w-1.5'}"></span>
                        </span>
                        <span class="pointer-events-none absolute left-1/2 top-full mt-0.5 -translate-x-1/2 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold shadow-sm transition-opacity duration-150 ${isAct ? 'bg-[#143f34] text-white opacity-100' : 'bg-white/95 text-[#143f34] opacity-0 group-hover:opacity-100'}">${lbl}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>

              <div class="border-t border-[#e0d6be] pt-3.5">
                <p class="text-xs font-medium text-[#5a7165]">
                  ${t(copy.quickSelectLabel, lang)}
                  ${side === 'front' ? `<span aria-hidden="true"> · </span><span class="text-[#a95512]">${t(copy.backViewHint, lang)}</span>` : ''}
                </p>
                <div class="mt-2.5 flex flex-wrap gap-1.5">
                  ${BODY_MAP_ZONES.map((z) => {
                    const isAct = z.id === activeZone.id;
                    return `<button type="button" data-action="bm-select-zone" data-zone="${z.id}" class="min-h-[38px] whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${isAct ? 'border-[#155340] bg-[#155340] text-white' : 'border-[#ddd2b8] bg-white text-[#234b3f] hover:border-[#155340] hover:bg-[#edf5f0]'}">${escapeHtml(t(z.shortLabel, lang))}</button>`;
                  }).join('')}
                </div>
              </div>
            </div>

            <div class="fest-card flex flex-col justify-between rounded-2xl border border-[#e3d9c3] bg-white p-5 sm:p-7 lg:col-span-7">
              <div>
                <div class="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#a95512]">
                  <span>${escapeHtml(t(activeZone.shortLabel, lang))}</span>
                  <span aria-hidden="true" class="text-[#b8aa8d]">·</span>
                  <span class="text-[#155340]">${escapeHtml(t(copy.doshaPrefix, lang))}: ${escapeHtml(t(activeZone.dosha, lang))}</span>
                  <span aria-hidden="true" class="text-[#b8aa8d]">·</span>
                  <span class="text-[#5a7165]">${escapeHtml(t(activeZone.defaultView === 'back' ? copy.backBtn : copy.frontBtn, lang))}</span>
                </div>
                <h3 class="mt-2 text-2xl font-bold leading-snug text-[#143f34] sm:text-[1.75rem]">${escapeHtml(t(activeZone.title, lang))}</h3>
                <p class="mt-1.5 text-[15px] leading-relaxed text-[#466055]">${escapeHtml(t(activeZone.subtitle, lang))}</p>

                <div class="mt-6 border-t border-[#ece5d5] pt-5">
                  <h4 class="text-sm font-bold text-[#143f34]">${escapeHtml(t(copy.therapiesTitle, lang))}</h4>
                  <div class="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    ${activeZone.therapies.map((th, i) => `
                      <div class="rounded-xl border border-[#e7decb] bg-[#fbf8f0] p-4">
                        <div class="flex items-baseline justify-between gap-2">
                          <p class="text-sm font-bold text-[#143f34]"><span class="mr-1.5 font-display text-[#a95512] tabular-nums">0${i + 1}.</span>${escapeHtml(t(th.name, lang))}</p>
                          <span class="whitespace-nowrap shrink-0 text-xs font-medium text-[#5a7165] tabular-nums">${escapeHtml(t(th.duration, lang))}</span>
                        </div>
                        <p class="mt-2 text-[13px] leading-relaxed text-[#455e53]">${escapeHtml(t(th.description, lang))}</p>
                      </div>
                    `).join('')}
                  </div>
                </div>

                <div class="mt-6 border-t border-[#ece5d5] pt-5">
                  <h4 class="text-sm font-bold text-[#143f34]">${escapeHtml(t(copy.symptomsTitle, lang))}</h4>
                  <ul class="mt-2.5 space-y-2">
                    ${activeZone.symptoms.map((sym) => `<li class="flex items-start gap-2.5 text-sm leading-relaxed text-[#355046]">${ICONS.checkMd}<span>${escapeHtml(t(sym, lang))}</span></li>`).join('')}
                  </ul>
                </div>

                <div class="mt-5 rounded-xl border border-[#dce6dc] bg-[#f3f8f4] p-4">
                  <p class="text-xs font-bold text-[#155340]">${escapeHtml(t(copy.homeTipTitle, lang))}</p>
                  <p class="mt-1 text-sm leading-relaxed text-[#2d4a3f]">${escapeHtml(t(activeZone.homeTip, lang))}</p>
                </div>
              </div>

              <div class="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ece5d5] pt-5">
                <button type="button" data-action="bm-book-zone" class="fest-cta-btn inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#155340] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#103e32]">
                  <span>${escapeHtml(t(copy.bookCta, lang))}</span>
                  ${ICONS.arrowRight}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderPulse() {
    const { lang } = state;
    return `
      <section id="pulse" class="fest-section-pattern border-y border-[#eadfca] bg-[#f7f3e8] px-4 py-9 md:px-8 md:py-11">
        <div class="mx-auto grid max-w-[1220px] grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-9">
          <div class="fest-photo-frame relative overflow-hidden rounded-2xl border border-[#e3d9c3] bg-white">
            <img src="${CLINIC_ASSETS.pulseImg}" alt="Traditional Ayurvedic Nadi Parikshan" loading="lazy" decoding="async" class="h-full w-full object-cover aspect-[3/2] lg:aspect-auto" />
          </div>
          <div class="flex flex-col justify-center">
            <p class="text-sm font-semibold text-[#a95512]">${t(UI_STRINGS.pulse.eyebrow, lang)}</p>
            <h2 class="mt-1.5 text-[clamp(1.7rem,3vw,2.45rem)] font-bold leading-tight text-[#143f34]">${t(UI_STRINGS.pulse.heading, lang)}</h2>
            <p class="mt-3 text-[15px] leading-[1.7] text-[#3f594e] sm:text-[16px]">${t(UI_STRINGS.pulse.p1, lang)}</p>
            <p class="mt-2.5 text-[15px] leading-[1.7] text-[#3f594e] sm:text-[16px]">${t(UI_STRINGS.pulse.p2, lang)}</p>
            <div class="mt-4 grid grid-cols-3 gap-2 border-t border-[#e0d6be] pt-4 text-left sm:gap-4">
              <div class="min-w-0"><p class="font-display text-xl font-bold text-[#143f34] tabular-nums sm:text-2xl">01.</p><p class="mt-1 text-xs font-medium leading-snug text-[#4a6256] break-words sm:text-[13px]">${lang === 'en' ? 'Symptoms & Habits' : lang === 'hi' ? 'लक्षण व दिनचर्या' : 'તકલીફ અને આદતો'}</p></div>
              <div class="min-w-0"><p class="font-display text-xl font-bold text-[#143f34] tabular-nums sm:text-2xl">02.</p><p class="mt-1 text-xs font-medium leading-snug text-[#4a6256] break-words sm:text-[13px]">${lang === 'en' ? 'Nadi Check' : lang === 'hi' ? 'नाड़ी जांच' : 'નાડી પરીક્ષણ'}</p></div>
              <div class="min-w-0"><p class="font-display text-xl font-bold text-[#143f34] tabular-nums sm:text-2xl">03.</p><p class="mt-1 text-xs font-medium leading-snug text-[#4a6256] break-words sm:text-[13px]">${lang === 'en' ? 'Diet & Care Plan' : lang === 'hi' ? 'आहार-उपचार योजना' : 'આહાર અને સારવાર'}</p></div>
            </div>
            <div class="mt-4">
              <a href="#book" class="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-[#155340] underline underline-offset-4 transition-colors hover:text-[#a95512]">${t(UI_STRINGS.pulse.cta, lang)} ${ICONS.arrowRight}</a>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderWellness() {
    const { lang, wellnessTab, doshaStep, doshaAnswers, bmiHeight, bmiWeight } = state;
    const answeredCount = Object.keys(doshaAnswers).length;
    const quizComplete = answeredCount === DOSHA_QUESTIONS.length;
    const curQ = DOSHA_QUESTIONS[doshaStep];

    const counts = { vata: 0, pitta: 0, kapha: 0 };
    Object.values(doshaAnswers).forEach((d) => { counts[d] += 1; });
    const ranked = ['vata', 'pitta', 'kapha']
      .map((k) => ({ key: k, count: counts[k], pct: Math.round((counts[k] / Math.max(1, answeredCount)) * 100) }))
      .sort((a, b) => b.count - a.count);
    const dom = DOSHA_PROFILES[ranked[0].key];

    const bmi = calcIndianBmi(Number(bmiHeight), Number(bmiWeight));
    const bmiMap = {
      under: { gu: ['ઓછું વજન (Underweight)', 'પોષક અને વાત-શાંત આહાર તેમજ બળવર્ધક સલાહ માટે ડૉક્ટરને મળો.'], en: ['Underweight', 'Consider a nourishing, Vata-balancing meal plan guided by our doctors.'], hi: ['कम वजन (Underweight)', 'पोषक एवं बलवर्धक आयुर्वेदिक आहार योजना के लिए परामर्श लें।'] },
      ideal: { gu: ['સંતુલિત વજન (Healthy Range)', 'તમારું વજન ભારતીય માપદંડ મુજબ આદર્શ છે. દિનચર્યા અને પાચન જાળવી રાખો.'], en: ['Healthy Indian Range', 'Your weight is within the recommended Asian-Indian range (18.5–22.9).'], hi: ['संतुलित वजन (Healthy Range)', 'आपका वजन भारतीय मानदंड (18.5–22.9) के अनुसार आदर्श है।'] },
      over: { gu: ['સામાન્યથી વધુ (Overweight)', 'હળવો ગરમ આહાર અને નિયમિત ચાલવાથી સરળતાથી સંતુલન લાવી શકાય.'], en: ['Above Ideal Range', 'Gentle metabolism-friendly meals and brisk walking can restore balance.'], hi: ['सामान्य से अधिक (Overweight)', 'हल्के गर्म भोजन और नियमित टहलने से संतुलन लाया जा सकता है।'] },
      obese: { gu: ['વજન નિયંત્રણની જરૂર (Elevated)', 'ક્રેશ ડાયેટ વગર સુરક્ષિત અને ટકાઉ આયુર્વેદિક વજન નિયંત્રણ સલાહ લો.'], en: ['Needs Guided Balance', 'Explore our sustainable Ayurvedic weight-balance plan without crash diets.'], hi: ['वजन नियंत्रण आवश्यक', 'क्रैश डाइट के बिना स्थायी आयुर्वेदिक वजन नियंत्रण परामर्श लें।'] },
    };

    return `
      <section id="wellness" class="fest-section-pattern bg-[#fffcf6] px-4 py-9 md:px-8 md:py-11">
        <div class="mx-auto max-w-[1060px]">
          <div class="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 class="text-[clamp(1.7rem,3vw,2.35rem)] font-bold text-[#143f34]">${t(UI_STRINGS.wellness.heading, lang)}</h2>
              <p class="mt-1.5 max-w-xl text-[15px] text-[#496157]">${lang === 'en' ? 'Quick self-checks before your clinic visit. Note: these are educational tools, not a medical diagnosis.' : lang === 'hi' ? 'मुलाकात से पहले त्वरित स्व-जाँच। यह केवल जानकारी के लिए है।' : 'ક્લિનિક મુલાકાત પહેલા પ્રાથમિક સમજ માટે સરળ સ્વ-તપાસ (આ મેડિકલ નિદાન નથી).'}</p>
            </div>
            <div class="inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-[#e3d9c3] bg-[#f4efe2] p-1 sm:shrink-0 sm:flex-nowrap">
              <button type="button" data-action="set-wellness-tab" data-tab="dosha" class="min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:px-4 sm:text-sm ${wellnessTab === 'dosha' ? 'bg-white text-[#103e32] shadow-xs' : 'text-[#4c6256] hover:text-[#103e32]'}">${t(UI_STRINGS.wellness.doshaTab, lang)}</button>
              <button type="button" data-action="set-wellness-tab" data-tab="bmi" class="min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:px-4 sm:text-sm ${wellnessTab === 'bmi' ? 'bg-white text-[#103e32] shadow-xs' : 'text-[#4c6256] hover:text-[#103e32]'}">${t(UI_STRINGS.wellness.bmiTab, lang)}</button>
            </div>
          </div>

          ${wellnessTab === 'dosha' ? `
            <div class="fest-card mt-5 rounded-2xl border border-[#e5dac2] bg-white p-4 sm:p-6">
              ${!quizComplete ? `
                <div>
                  <div class="flex items-center justify-between gap-4 text-sm text-[#4f675b]">
                    <span class="font-semibold text-[#143f34] tabular-nums">${lang === 'en' ? `Question ${doshaStep + 1} of ${DOSHA_QUESTIONS.length}` : lang === 'hi' ? `प्रश्न ${doshaStep + 1} / ${DOSHA_QUESTIONS.length}` : `પ્રશ્ન ${doshaStep + 1} / ${DOSHA_QUESTIONS.length}`}</span>
                    <span class="tabular-nums">${Math.round((answeredCount / DOSHA_QUESTIONS.length) * 100)}%</span>
                  </div>
                  <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#efe8d8]">
                    <div class="h-full rounded-full bg-[#155340] transition-all duration-200" style="width: ${((doshaStep + 1) / DOSHA_QUESTIONS.length) * 100}%"></div>
                  </div>
                  <h3 class="mt-4 text-lg font-bold text-[#143f34] sm:text-xl">${t(curQ.question, lang)}</h3>
                  <div class="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-3 md:gap-3">
                    ${curQ.options.map((opt) => {
                      const sel = doshaAnswers[curQ.id] === opt.dosha;
                      return `<button type="button" data-action="answer-dosha" data-q="${curQ.id}" data-dosha="${opt.dosha}" class="flex min-h-[66px] flex-col items-start justify-center rounded-xl border p-3.5 text-left text-[15px] leading-snug transition-colors ${sel ? 'border-[#155340] bg-[#eef4eb] font-semibold text-[#103e32]' : 'border-[#e0d7c3] bg-[#fffdf8] text-[#355348] hover:border-[#cb8d36] hover:bg-white'}">${t(opt.label, lang)}</button>`;
                    }).join('')}
                  </div>
                  <div class="mt-4 flex items-center justify-between gap-4 border-t border-[#eee7d8] pt-3">
                    <button type="button" data-action="dosha-prev" ${doshaStep === 0 ? 'disabled' : ''} class="min-h-[40px] rounded-lg px-3 text-sm font-medium text-[#355348] disabled:opacity-40 hover:bg-[#f4efe2]">← ${lang === 'en' ? 'Previous' : lang === 'hi' ? 'पिछला' : 'પાછળ'}</button>
                    <div class="flex items-center gap-2">
                      ${DOSHA_QUESTIONS.map((q, idx) => `<button type="button" data-action="dosha-jump" data-idx="${idx}" aria-label="Question ${idx + 1}" class="h-2.5 w-2.5 rounded-full transition-colors ${idx === doshaStep ? 'bg-[#a95512]' : doshaAnswers[q.id] ? 'bg-[#155340]' : 'bg-[#dfd7c5]'}"></button>`).join('')}
                    </div>
                    <button type="button" data-action="dosha-next" ${doshaStep === DOSHA_QUESTIONS.length - 1 ? 'disabled' : ''} class="min-h-[40px] rounded-lg px-3 text-sm font-medium text-[#355348] disabled:opacity-40 hover:bg-[#f4efe2]">${lang === 'en' ? 'Next' : lang === 'hi' ? 'अगला' : 'આગળ'} →</button>
                  </div>
                </div>
              ` : `
                <div class="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                  <div>
                    <p class="text-xs font-semibold text-[#8c440e]">${t(dom.element, lang)}</p>
                    <h3 class="mt-1 text-2xl font-bold text-[#143f34] sm:text-3xl">${t(dom.name, lang)}</h3>
                    <p class="mt-2 text-[15px] leading-relaxed text-[#3f594e]">${t(dom.summary, lang)}</p>
                    <div class="mt-4 space-y-1.5 border-t border-[#eee7d8] pt-3 text-sm text-[#2c4a3e]">
                      <p class="font-bold text-[#143f34]">${lang === 'en' ? 'Suggested Daily Habits' : lang === 'hi' ? 'दैनिक सुझाव' : 'દિનચર્યા માટે સૂચનો'}</p>
                      ${dom.tips.map((tip, i) => `<p class="leading-relaxed">${i + 1}. ${t(tip, lang)}</p>`).join('')}
                    </div>
                    <div class="mt-4 flex flex-wrap items-center gap-3">
                      <button type="button" data-action="attach-dosha" class="fest-cta-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103e32]">
                        ${(state.config.festivalTheme || 'default') !== 'default' ? renderFestivalMotif(getMotifThemeId(state.config), 'h-4 w-4 shrink-0 text-[#fde68a]') : ''}${lang === 'en' ? 'Attach Result to Booking' : lang === 'hi' ? 'परिणाम बुकिंग में जोड़ें' : 'પરિણામ બુકિંગમાં જોડો'} ${ICONS.arrowRight}
                      </button>
                      <button type="button" data-action="reset-dosha" class="fest-outline-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#d6ccb4] px-4 py-2 text-sm font-medium text-[#355348] hover:bg-[#f4efe2]">
                        ${ICONS.rotate} ${lang === 'en' ? 'Retake Quiz' : lang === 'hi' ? 'फिर से जांचें' : 'ફરીથી કરો'}
                      </button>
                    </div>
                  </div>
                  <div class="flex flex-col justify-center rounded-xl border border-[#e7deca] bg-[#fbf8f0] p-5">
                    <p class="text-sm font-bold text-[#143f34]">${lang === 'en' ? 'Dosha Balance Breakdown' : lang === 'hi' ? 'दोष संतुलन अनुपात' : 'ત્રિદોષનું પ્રમાણ'}</p>
                    <div class="mt-4 space-y-4">
                      ${ranked.map((r) => {
                        const info = DOSHA_PROFILES[r.key];
                        return `<div><div class="flex items-center justify-between text-sm"><span class="font-semibold text-[#143f34]">${t(info.name, lang)}</span><span class="font-semibold text-[#496157] tabular-nums">${r.pct}%</span></div><div class="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#e9e1cf]"><div class="h-full rounded-full transition-all duration-300" style="width:${r.pct}%;background-color:${info.color}"></div></div></div>`;
                      }).join('')}
                    </div>
                    <p class="mt-5 text-xs leading-relaxed text-[#5c7166]">${lang === 'en' ? 'Your exact Prakriti is confirmed during Nadi Parikshan at the clinic.' : lang === 'hi' ? 'सटीक प्रकृति की पुष्टि क्लिनिक में नाड़ी परीक्षण से होती है।' : 'ચોક્કસ પ્રકૃતિની ખાતરી ક્લિનિકમાં નાડી પરીક્ષણ દ્વારા થાય છે.'}</p>
                  </div>
                </div>
              `}
            </div>
          ` : `
            <div class="fest-card mt-5 grid grid-cols-1 gap-5 rounded-2xl border border-[#e5dac2] bg-white p-4 sm:p-6 md:grid-cols-2">
              <div class="space-y-3">
                <h3 class="text-xl font-bold text-[#143f34]">${lang === 'en' ? 'Asian-Indian BMI Wellness Check' : lang === 'hi' ? 'भारतीय मानदंड अनुसार BMI जांच' : 'ભારતીય માપદંડ મુજબ BMI તપાસ'}</h3>
                <p class="text-sm leading-relaxed text-[#496157]">${lang === 'en' ? 'Standard healthy range for Indian adults is 18.5 to 22.9 kg/m².' : lang === 'hi' ? 'भारतीय वयस्कों के लिए स्वस्थ BMI सीमा 18.5 से 22.9 kg/m² है।' : 'ભારતીય વયસ્કો માટે આદર્શ BMI સીમા 18.5 થી 22.9 kg/m² ગણાય છે.'}</p>
                <div class="grid grid-cols-2 gap-4 pt-1">
                  <label class="block text-sm font-medium text-[#143f34]">${lang === 'en' ? 'Height (cm)' : lang === 'hi' ? 'ऊंचाई (cm)' : 'ઊંચાઈ (સેમી)'}
                    <input id="bmi-height" type="number" min="80" max="240" value="${escapeHtml(bmiHeight)}" class="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#c9d4cb] bg-white px-3.5 text-base font-medium tabular-nums focus:border-[#155340] focus:outline-none" />
                  </label>
                  <label class="block text-sm font-medium text-[#143f34]">${lang === 'en' ? 'Weight (kg)' : lang === 'hi' ? 'वजन (kg)' : 'વજન (કિગ્રા)'}
                    <input id="bmi-weight" type="number" min="15" max="250" value="${escapeHtml(bmiWeight)}" class="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#c9d4cb] bg-white px-3.5 text-base font-medium tabular-nums focus:border-[#155340] focus:outline-none" />
                  </label>
                </div>
              </div>
              <div class="flex flex-col justify-between rounded-xl border border-[#e7deca] bg-[#fbf8f0] p-4 sm:p-5">
                ${bmi ? `
                  <div>
                    <p class="text-xs font-semibold text-[#5b7166]">${lang === 'en' ? 'Your Calculated BMI' : lang === 'hi' ? 'आपका BMI' : 'તમારો BMI આંક'}</p>
                    <p class="mt-1 font-display text-5xl font-bold tabular-nums" style="color:${bmi.color}">${bmi.bmi}</p>
                    <p class="mt-2 text-base font-bold text-[#143f34]">${bmiMap[bmi.categoryKey][lang][0]}</p>
                    <p class="mt-1.5 text-sm leading-relaxed text-[#496157]">${bmiMap[bmi.categoryKey][lang][1]}</p>
                  </div>
                  <button type="button" data-action="book-weight" class="fest-cta-btn mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#155340] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103e32]">
                    ${(state.config.festivalTheme || 'default') !== 'default' ? renderFestivalMotif(getMotifThemeId(state.config), 'h-4 w-4 shrink-0 text-[#fde68a]') : ''}${lang === 'en' ? 'Consult for Healthy Weight Plan' : lang === 'hi' ? 'स्वस्थ वजन योजना हेतु परामर्श लें' : 'વજન નિયંત્રણ માટે સલાહ બુક કરો'} ${ICONS.arrowRight}
                  </button>
                ` : `<p class="text-sm text-[#5d7367]">Enter valid height (80–240 cm) and weight (15–250 kg).</p>`}
              </div>
            </div>
          `}
        </div>
      </section>
    `;
  }

  function renderBooking() {
    const { lang, form, bookingError, appointments, returnedFromWhatsApp } = state;
    const config = getEffectiveConfig();
    const activeBooking = getActiveBooking();
    const upcomingBooking = getUpcomingBooking();
    const bookedTag = lang === 'en' ? 'Booked' : lang === 'hi' ? 'बुक' : 'બુક';

    return `
      <section id="book" class="fest-section-pattern border-t border-[#dde6da] bg-[#e9efe7] px-4 py-9 md:px-8 md:py-11">
        <div class="mx-auto grid max-w-[1220px] grid-cols-1 items-start gap-6 lg:grid-cols-[0.95fr_1.15fr] lg:gap-10">
          <div class="min-w-0">
            <h2 class="text-[clamp(1.65rem,3vw,2.45rem)] font-bold leading-tight text-[#143f34]">${t(UI_STRINGS.book.heading, lang)}</h2>
            <div class="mt-4 grid max-w-[420px] grid-cols-2 gap-3">
              <div class="fest-photo-frame overflow-hidden rounded-2xl border border-[#d6dfd2] bg-white p-1.5"><img src="${CLINIC_ASSETS.chandrikaCard}" alt="Dr. Chandrika Ladumor" loading="lazy" decoding="async" class="aspect-square w-full object-contain" /></div>
              <div class="fest-photo-frame overflow-hidden rounded-2xl border border-[#d6dfd2] bg-white p-1.5"><img src="${CLINIC_ASSETS.feniCard}" alt="Dr. Feni Mavani" loading="lazy" decoding="async" class="aspect-square w-full object-contain" /></div>
            </div>
            <p class="mt-3.5 max-w-md text-[15px] leading-relaxed text-[#39554a]">${t(UI_STRINGS.book.sub, lang)}</p>
            <div class="fest-card mt-4 space-y-2.5 rounded-2xl border border-[#d2dccf] bg-white/80 p-4">
              <p class="font-display text-lg font-bold text-[#143f34]">${escapeHtml(config.clinicName)}</p>
              <a href="${config.mapsUrl}" target="_blank" rel="noopener noreferrer" class="flex items-start gap-2.5 text-sm leading-relaxed text-[#2e4c40] break-words hover:text-[#103e32]">
                ${ICONS.mapPin}
                <span class="min-w-0"><span lang="en">${escapeHtml(config.addressEn)}</span> <span class="font-semibold text-[#8c440e] underline underline-offset-4">${t(UI_STRINGS.hero.mapLink, lang)} ↗</span></span>
              </a>
              <div class="border-t border-[#e1e7de] pt-3 text-sm text-[#355348]">
                <p class="font-semibold text-[#143f34]">${escapeHtml(t(state.siteContent.hero.hoursTitle, lang))}</p>
                <p class="mt-1 tabular-nums">${escapeHtml(t(state.siteContent.hero.morning, lang))} · ${escapeHtml(t(state.siteContent.hero.evening, lang))}</p>
              </div>
              <div class="flex flex-wrap items-center gap-4 border-t border-[#e1e7de] pt-3 text-sm font-semibold tabular-nums">
                <a href="tel:+91${config.primaryPhone}" class="text-[#155340] underline underline-offset-4">${config.primaryPhone}</a>
                <a href="tel:+91${config.secondaryPhone}" class="text-[#155340] underline underline-offset-4">${config.secondaryPhone}</a>
              </div>
            </div>
            ${appointments.length ? `
              <button type="button" data-action="open-history" class="fest-outline-btn mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#b9c7b6] bg-white px-4 py-2 text-sm font-semibold text-[#143f34] hover:border-[#155340]">
                ${ICONS.history} ${t(UI_STRINGS.book.historyBtn, lang)} (${appointments.length})
              </button>
            ` : ''}
          </div>

          <div class="fest-card min-w-0 rounded-2xl border border-[#d6dfd2] bg-white p-4 sm:p-6">
            ${activeBooking ? `
              <div class="space-y-4">
                <div class="rounded-xl border border-[#b8dac3] bg-[#edf8f0] p-4">
                  <div class="flex items-start gap-3">
                    ${ICONS.checkCircle}
                    <div class="min-w-0 flex-1">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <h3 class="text-lg font-bold text-[#143f34] sm:text-xl">${lang === 'en' ? 'Your Appointment Is Booked!' : lang === 'hi' ? 'आपका अपॉइंटमेंट बुक हो गया है!' : 'તમારી એપોઇન્ટમેન્ટ બુક થઈ ગઈ છે!'}</h3>
                        <span class="rounded-md bg-[#155340] px-2.5 py-0.5 text-xs font-semibold text-white">${bookedTag}</span>
                      </div>
                      <p class="mt-1 text-sm text-[#2c5243]">
                        ${returnedFromWhatsApp
                          ? (lang === 'en'
                            ? `Welcome back! Ticket ${escapeHtml(activeBooking.refCode)} for ${escapeHtml(formatDisplayDate(activeBooking.date))} is saved here. Our clinic team will confirm your exact time via WhatsApp or call.`
                            : lang === 'hi'
                              ? `वापस आने के लिए धन्यवाद! आपका टिकट ${escapeHtml(activeBooking.refCode)} (${escapeHtml(formatDisplayDate(activeBooking.date))}) यहाँ सेव हो गया है। क्लिनिक टीम WhatsApp या कॉल पर सटीक समय बताएगी।`
                              : `પાછા આવવા બદલ આભાર! તમારી ટિકિટ ${escapeHtml(activeBooking.refCode)} (${escapeHtml(formatDisplayDate(activeBooking.date))}) અહીં સુરક્ષિત છે. ક્લિનિક ટીમ WhatsApp અથવા કૉલ દ્વારા ચોક્કસ સમય જણાવશે.`)
                          : (lang === 'en'
                            ? `Ticket ${escapeHtml(activeBooking.refCode)} is generated and shared to WhatsApp. Our clinic team will confirm your exact consultation time shortly.`
                            : lang === 'hi'
                              ? `टिकट ${escapeHtml(activeBooking.refCode)} बन गया है और WhatsApp पर शेयर किया गया है। क्लिनिक टीम जल्द ही आपका सटीक समय कन्फर्म करेगी।`
                              : `ટિકિટ ${escapeHtml(activeBooking.refCode)} બની ગઈ છે અને WhatsApp પર મેસેજ શેર થઈ ગયો છે. ક્લિનિક ટીમ ટૂંક સમયમાં તમારો ચોક્કસ સમય કન્ફર્મ કરશે.`)}
                      </p>
                    </div>
                  </div>
                </div>

                <div class="rounded-xl border border-dashed border-[#c9b996] bg-[#fbf8f0] p-4">
                  <div class="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#e6decb] pb-2.5 text-xs">
                    <span class="font-semibold uppercase tracking-wide text-[#5a7165]">${lang === 'en' ? 'Appointment Ticket' : lang === 'hi' ? 'अपॉइंटमेंट टिकट' : 'એપોઇન્ટમેન્ટ ટિકિટ'}</span>
                    <span class="font-bold text-[#a95512] tabular-nums">Ref: ${escapeHtml(activeBooking.refCode)}</span>
                  </div>
                  <dl class="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div><dt class="text-xs text-[#64786c]">${lang === 'en' ? 'Patient Name' : lang === 'hi' ? 'रोगी का नाम' : 'દર્દીનું નામ'}</dt><dd class="font-semibold text-[#143f34]">${escapeHtml(activeBooking.name)}</dd></div>
                    <div><dt class="text-xs text-[#64786c]">${lang === 'en' ? 'Mobile Number' : lang === 'hi' ? 'मोबाइल नंबर' : 'મોબાઇલ નંબર'}</dt><dd class="font-semibold text-[#143f34] tabular-nums">${escapeHtml(activeBooking.phone)}</dd></div>
                    <div><dt class="text-xs text-[#64786c]">${lang === 'en' ? 'Preferred Date' : lang === 'hi' ? 'मुलाकात की तारीख' : 'મુલાકાતની તારીખ'}</dt><dd class="font-semibold text-[#155340] tabular-nums">${escapeHtml(formatDisplayDate(activeBooking.date))}</dd></div>
                    <div><dt class="text-xs text-[#64786c]">${lang === 'en' ? 'Consultation Mode' : lang === 'hi' ? 'परामर्श प्रकार' : 'મુલાકાતનો પ્રકાર'}</dt><dd class="font-semibold text-[#143f34]">${getModeLabel(activeBooking.mode, lang)}</dd></div>
                    ${activeBooking.doctorName ? `<div><dt class="text-xs text-[#64786c]">${lang === 'en' ? 'Doctor' : lang === 'hi' ? 'डॉक्टर' : 'ડૉક્ટર'}</dt><dd class="font-semibold text-[#143f34]">${escapeHtml(activeBooking.doctorName)}</dd></div>` : ''}
                    ${activeBooking.topic ? `<div><dt class="text-xs text-[#64786c]">${lang === 'en' ? 'Concern' : lang === 'hi' ? 'समस्या' : 'સલાહનો વિષય'}</dt><dd class="font-semibold text-[#143f34]">${escapeHtml(activeBooking.topic)}</dd></div>` : ''}
                    ${activeBooking.notes ? `<div class="sm:col-span-2"><dt class="text-xs text-[#64786c]">${lang === 'en' ? 'Notes' : lang === 'hi' ? 'विवरण' : 'નોંધ'}</dt><dd class="text-sm text-[#355348]">${escapeHtml(activeBooking.notes)}</dd></div>` : ''}
                  </dl>
                  <div class="mt-3 border-t border-[#e6decb] pt-2.5 text-xs text-[#5a7165]">
                    ${lang === 'en' ? `Consultation Fee: ₹${config.fee}` : lang === 'hi' ? `परामर्श शुल्क: ₹${config.fee}` : `કન્સલ્ટેશન ફી: ₹${config.fee}`}
                  </div>
                </div>

                <div class="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                  <button type="button" ${state.pdfDownloading ? 'disabled' : ''} data-action="download-pdf" data-id="${escapeHtml(activeBooking.id)}" class="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#a95512] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8c440e] disabled:opacity-60">
                    ${ICONS.fileDown} ${state.pdfDownloading ? (lang === 'en' ? 'Preparing PDF...' : lang === 'hi' ? 'PDF बन रही है...' : 'PDF બની રહી છે...') : (lang === 'en' ? 'Download Ticket PDF' : lang === 'hi' ? 'टिकट PDF डाउनलोड करें' : 'ટિકિટ PDF ડાઉનલોડ કરો')}
                  </button>
                  <a href="${buildWhatsAppBookingUrl(activeBooking, lang)}" target="_blank" rel="noopener noreferrer" data-action="mark-wa-sent" class="fest-cta-btn inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#155340] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#103e32]">
                    ${ICONS.wa} ${lang === 'en' ? 'Resend on WhatsApp' : lang === 'hi' ? 'WhatsApp पर भेजें' : 'WhatsApp પર મોકલો'} ${ICONS.ext}
                  </a>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-3 border-t border-[#e8e3d6] pt-3">
                  <button type="button" data-action="new-booking" class="text-sm font-semibold text-[#155340] underline underline-offset-4 hover:text-[#103e32]">${lang === 'en' ? '+ Book another appointment' : lang === 'hi' ? '+ दूसरा अपॉइंटमेंट बुक करें' : '+ બીજી એપોઇન્ટમેન્ટ બુક કરો'}</button>
                  <button type="button" data-action="cancel-apt" data-id="${escapeHtml(activeBooking.id)}" class="inline-flex items-center gap-1 text-xs font-semibold text-[#8f2d14] hover:underline">${ICONS.trash} ${lang === 'en' ? 'Cancel this booking' : lang === 'hi' ? 'यह बुकिंग रद्द करें' : 'આ બુકિંગ રદ કરો'}</button>
                </div>
              </div>
            ` : `
              <form id="booking-form" class="space-y-3.5" novalidate>
                ${upcomingBooking ? `
                  <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#b8dac3] bg-[#edf8f0] px-3.5 py-2.5 text-xs text-[#143f34]">
                    <span class="flex items-center gap-1.5 font-medium">
                      <svg class="h-4 w-4 shrink-0 text-[#155340]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                      ${lang === 'en'
                        ? `Appointment booked: ${escapeHtml(formatDisplayDate(upcomingBooking.date))} (${escapeHtml(upcomingBooking.refCode)})`
                        : lang === 'hi'
                          ? `बुक अपॉइंटमेंट: ${escapeHtml(formatDisplayDate(upcomingBooking.date))} (${escapeHtml(upcomingBooking.refCode)})`
                          : `બુક થયેલ એપોઇન્ટમેન્ટ: ${escapeHtml(formatDisplayDate(upcomingBooking.date))} (${escapeHtml(upcomingBooking.refCode)})`}
                    </span>
                    <button type="button" data-action="view-ticket" data-id="${escapeHtml(upcomingBooking.id)}" class="font-semibold text-[#155340] underline underline-offset-4">${lang === 'en' ? 'View Ticket' : lang === 'hi' ? 'टिकट देखें' : 'ટિકિટ જુઓ'}</button>
                  </div>
                ` : ''}
                ${form.doshaResult ? `
                  <div class="flex items-center justify-between gap-2 rounded-xl border border-[#d6dfd2] bg-[#f3f7f1] px-3.5 py-2.5 text-xs text-[#143f34]">
                    <span><strong>Dosha:</strong> ${escapeHtml(form.doshaResult)}</span>
                    <button type="button" data-action="clear-dosha" aria-label="Remove" class="rounded p-1 hover:bg-white">${ICONS.xSm}</button>
                  </div>
                ` : ''}
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label class="block text-sm font-medium text-[#143f34]">${lang === 'en' ? 'Your Name *' : lang === 'hi' ? 'आपका नाम *' : 'તમારું નામ *'}
                    <input name="name" type="text" maxlength="60" value="${escapeHtml(form.name)}" placeholder="${lang === 'en' ? 'Full name' : lang === 'hi' ? 'पूरा नाम' : 'પૂરું નામ'}" class="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-[15px] focus:border-[#155340] focus:outline-none" />
                  </label>
                  <label class="block text-sm font-medium text-[#143f34]">${lang === 'en' ? 'Mobile Number *' : lang === 'hi' ? 'मोबाइल नंबर *' : 'મોબાઇલ નંબર *'}
                    <input name="phone" type="tel" inputmode="numeric" maxlength="10" value="${escapeHtml(form.phone)}" placeholder="${lang === 'en' ? '10-digit number' : lang === 'hi' ? '10 अंकों का नंबर' : '10 અંકનો નંબર'}" class="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-[15px] tabular-nums focus:border-[#155340] focus:outline-none" />
                  </label>
                </div>
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label class="block text-sm font-medium text-[#143f34]">${lang === 'en' ? 'Preferred Doctor' : lang === 'hi' ? 'डॉक्टर चुनें (वैकल्पिक)' : 'ડૉક્ટર પસંદ કરો (વૈકલ્પિક)'}
                    <select name="doctorId" class="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-[15px] focus:border-[#155340] focus:outline-none">
                      <option value="">${lang === 'en' ? 'Any Doctor' : lang === 'hi' ? 'कोई भी डॉक्टर' : 'કોઈ પણ ડૉક્ટર'}</option>
                      ${(state.teamContent?.doctors || DOCTORS).map((d) => `<option value="${escapeHtml(d.id)}" ${form.doctorId === d.id ? 'selected' : ''}>${escapeHtml(t(d.name, lang))}</option>`).join('')}
                    </select>
                  </label>
                  <label class="block text-sm font-medium text-[#143f34]">${lang === 'en' ? 'Consultation Topic' : lang === 'hi' ? 'सलाह का विषय' : 'સલાહનો વિષય (વૈકલ્પિક)'}
                    <select name="topic" class="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-[15px] focus:border-[#155340] focus:outline-none">
                      <option value="">${lang === 'en' ? 'Select topic' : lang === 'hi' ? 'विषय चुनें' : 'વિષય પસંદ કરો'}</option>
                      ${(state.treatments && state.treatments.length ? state.treatments : TREATMENTS).map((tr) => {
                        const val = t(tr.title, lang);
                        return `<option value="${escapeHtml(val)}" ${form.topic === val ? 'selected' : ''}>${escapeHtml(val)}</option>`;
                      }).join('')}
                      <option value="Other">${lang === 'en' ? 'Other' : lang === 'hi' ? 'अन्य' : 'અન્ય'}</option>
                    </select>
                  </label>
                </div>
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label class="block text-sm font-medium text-[#143f34]">${lang === 'en' ? 'Consultation Mode' : lang === 'hi' ? 'मुलाकात का प्रकार' : 'મુલાકાતનો પ્રકાર'}
                    <select name="mode" class="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-[15px] focus:border-[#155340] focus:outline-none">
                      <option value="clinic" ${form.mode === 'clinic' ? 'selected' : ''}>${getModeLabel('clinic', lang)}</option>
                      <option value="online" ${form.mode === 'online' ? 'selected' : ''}>${getModeLabel('online', lang)}</option>
                      <option value="call" ${form.mode === 'call' ? 'selected' : ''}>${getModeLabel('call', lang)}</option>
                    </select>
                  </label>
                  <label class="block text-sm font-medium text-[#143f34]">${lang === 'en' ? 'Preferred Date' : lang === 'hi' ? 'तारीख चुनें' : 'મુલાકાતની તારીખ'}
                    <input name="date" type="date" min="${getTodayISO()}" value="${escapeHtml(form.date)}" class="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-[15px] tabular-nums focus:border-[#155340] focus:outline-none" />
                  </label>
                </div>
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label class="block text-sm font-medium text-[#143f34]">${lang === 'en' ? 'Clinic WhatsApp Number' : lang === 'hi' ? 'क्लिनिक WhatsApp नंबर' : 'ક્લિનિકનો WhatsApp નંબર'}
                    <select name="whatsappTarget" class="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-[15px] tabular-nums focus:border-[#155340] focus:outline-none">
                      <option value="9537531791" ${form.whatsappTarget === '9537531791' ? 'selected' : ''}>${config.primaryPhone}</option>
                      <option value="9429621753" ${form.whatsappTarget === '9429621753' ? 'selected' : ''}>${config.secondaryPhone}</option>
                    </select>
                  </label>
                  <label class="flex min-h-[44px] cursor-pointer items-center gap-2.5 self-end rounded-xl border border-[#dce4db] bg-[#f6f9f4] px-3.5 py-2 text-sm text-[#2c4a3f]">
                    <input name="hasReports" type="checkbox" ${form.hasReports ? 'checked' : ''} class="h-4 w-4 accent-[#155340]" />
                    <span>${lang === 'en' ? 'I have previous reports' : lang === 'hi' ? 'मेरे पास पुरानी रिपोर्ट हैं' : 'મારી પાસે જૂના રિપોર્ટ છે'}</span>
                  </label>
                </div>
                <label class="block text-sm font-medium text-[#143f34]">${lang === 'en' ? 'Brief note (optional)' : lang === 'hi' ? 'संक्षिप्त विवरण (वैकल्पिक)' : 'વધુ વિગત (વૈકલ્પિક)'}
                  <textarea name="notes" rows="2" maxlength="240" class="mt-1.5 w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 py-2.5 text-sm focus:border-[#155340] focus:outline-none">${escapeHtml(form.notes)}</textarea>
                </label>
                ${bookingError ? `<p role="alert" class="rounded-lg bg-[#fbece7] px-3.5 py-2.5 text-sm font-medium text-[#8f2d14]">${escapeHtml(bookingError)}</p>` : ''}
                <button type="submit" ${state.bookingSubmitting ? 'disabled' : ''} class="fest-cta-btn inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#155340] px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#103e32] disabled:opacity-60">
                  ${(config.festivalTheme || 'default') !== 'default' ? renderFestivalMotif(getMotifThemeId(config), 'h-4 w-4 shrink-0 text-[#fde68a]') : ''}${ICONS.calMd} ${state.bookingSubmitting ? (lang === 'en' ? 'Booking...' : lang === 'hi' ? 'बुक हो रहा है...' : 'બુક થઈ રહ્યું છે...') : (lang === 'en' ? 'Book Appointment & Send on WhatsApp' : lang === 'hi' ? 'बुक करें और WhatsApp पर भेजें' : 'બુક કરો અને WhatsApp પર મોકલો')}
                </button>
                <p class="text-xs leading-relaxed text-[#52685a]">${lang === 'en' ? 'Our clinic team will confirm your exact consultation time on WhatsApp or call after you submit.' : lang === 'hi' ? 'बुकिंग के बाद हमारी क्लिनिक टीम WhatsApp या कॉल पर आपका सटीक समय कन्फर्म करेगी।' : 'બુકિંગ પછી અમારી ક્લિનિક ટીમ WhatsApp અથવા કૉલ દ્વારા તમારો ચોક્કસ મુલાકાત સમય કન્ફર્મ કરશે.'}</p>
              </form>
            `}
          </div>
        </div>
      </section>
    `;
  }

  function renderReviewsShowcase() {
    const { lang, showcasePanel, guideIndex, reviewIndex } = state;
    const visible = state.reviews.filter((r) => r.approved);
    const avg = visible.length ? (visible.reduce((s, r) => s + (r.stars || 5), 0) / visible.length).toFixed(1) : '0';
    const videos = Array.isArray(state.guideVideos) ? state.guideVideos : GUIDE_VIDEOS;
    const safeGuideIdx = videos.length ? guideIndex % videos.length : 0;
    const curGuide = videos[safeGuideIdx];
    const curPoster = curGuide
      ? curGuide.poster || getYouTubeThumbUrl(curGuide.videoUrl) || CLINIC_ASSETS.logoLight
      : CLINIC_ASSETS.logoLight;
    const curYtEmbed = curGuide ? getYouTubeEmbedUrl(curGuide.videoUrl) : null;
    const safeIdx = visible.length ? reviewIndex % visible.length : 0;
    const curRev = visible[safeIdx];

    return `
      <section id="reviews" class="section-cv px-4 py-9 md:px-8 md:py-11" style="background: var(--fest-reviews-bg, linear-gradient(115deg, #f4eddc 0%, #ecf4eb 100%));">
        <div class="mx-auto max-w-[940px]">
          <div class="fest-card grid grid-cols-1 items-center gap-5 rounded-[22px] border border-[#e3d3b2] bg-white p-4 sm:rounded-[26px] sm:gap-6 sm:p-6 lg:grid-cols-2 lg:p-6">
            <div class="flex min-w-0 flex-col items-center text-center">
              <img src="${CLINIC_ASSETS.logoLight}" alt="Sunshine Ayurveda" loading="lazy" decoding="async" class="w-24 max-w-[136px] sm:w-32" />
              <h2 class="mt-2.5 text-[clamp(1.5rem,3vw,2.25rem)] font-bold text-[#143f34]">${t(UI_STRINGS.reviews.heading, lang)}</h2>
              ${visible.length ? `<div class="mt-1.5 flex items-center gap-2 text-sm text-[#4f675b] tabular-nums"><span class="inline-flex items-center gap-1 font-bold text-[#a95512]">${ICONS.starFill} ${avg} / 5</span><span>·</span><span>${visible.length} ${lang === 'en' ? 'reviews' : lang === 'hi' ? 'रिव्यू' : 'રિવ્યૂ'}</span></div>` : ''}
              <div class="mt-4 inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl bg-[#edf3ef] p-1 sm:rounded-full sm:flex-nowrap">
                <button type="button" data-action="set-showcase" data-panel="videos" class="min-h-[38px] rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:min-h-[40px] sm:px-4 sm:text-sm ${showcasePanel === 'videos' ? 'bg-[#155340] text-white' : 'text-[#174638] hover:bg-white/60'}">${t(UI_STRINGS.reviews.videosTab, lang)}</button>
                <button type="button" data-action="set-showcase" data-panel="reviews" class="min-h-[38px] rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:min-h-[40px] sm:px-4 sm:text-sm ${showcasePanel === 'reviews' ? 'bg-[#155340] text-white' : 'text-[#174638] hover:bg-white/60'}">${t(UI_STRINGS.reviews.reviewsTab, lang)}</button>
              </div>
              <p class="mt-3 max-w-xs text-sm leading-relaxed text-[#4f675b]">${lang === 'en' ? 'Watch real patient recovery videos or read verified clinic reviews.' : lang === 'hi' ? 'मरीज़ों के वास्तविक अनुभव वीडियो देखें या सत्यापित क्लिनिक रिव्यू पढ़ें।' : 'દર્દીઓના સાચા અનુભવના વિડિયો જુઓ અથવા ક્લિનિકના ચકાસાયેલા રિવ્યૂ વાંચો.'}</p>
            </div>

            <div class="min-w-0">
              ${showcasePanel === 'videos' ? (!curGuide ? `
                <div class="rounded-2xl border border-[#e6decb] bg-[#fffdf8] p-10 text-center text-sm text-[#4f675b]">
                  ${lang === 'en' ? 'Guide videos will appear here once added.' : lang === 'hi' ? 'गाइड वीडियो जोड़े जाने पर यहाँ दिखाई देंगे।' : 'માર્ગદર્શન વિડિયો ઉમેર્યા પછી અહીં દેખાશે.'}
                </div>
              ` : `
                <div>
                  <div class="fest-photo-frame mx-auto max-w-[205px] overflow-hidden rounded-2xl border border-[#e3d3b2]/70 sm:max-w-[225px] ${curGuide.thumbPosition === 'center' ? 'bg-white' : 'bg-[#103e32]'}">
                    ${state.videoErrors[curGuide.id] && !curYtEmbed ? `
                      <div class="relative aspect-[9/16] w-full">
                        <img src="${escapeHtml(curPoster)}" alt="${escapeHtml(t(curGuide.title, lang))}" loading="lazy" decoding="async" class="h-full w-full object-contain" />
                        <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 text-white">
                          <p class="text-base font-bold">${t(curGuide.title, lang)}</p>
                          <p class="mt-1 text-xs text-white/85">${t(curGuide.summary, lang)}</p>
                        </div>
                      </div>
                    ` : state.playingGuideId === curGuide.id ? (curYtEmbed ? `
                      <iframe src="${escapeHtml(curYtEmbed)}" title="${escapeHtml(t(curGuide.title, lang))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" class="block aspect-[9/16] w-full border-0 bg-black"></iframe>
                    ` : `
                      <video id="guide-video" autoplay controls playsinline preload="auto" poster="${escapeHtml(curPoster)}" src="${escapeHtml(curGuide.videoUrl)}" class="block aspect-[9/16] w-full ${curGuide.thumbPosition === 'center' ? 'bg-white' : 'bg-[#103e32]'} object-contain"></video>
                    `) : `
                      <button type="button" data-action="play-guide-video" data-id="${escapeHtml(curGuide.id)}" aria-label="${lang === 'en' ? 'Play video' : lang === 'hi' ? 'वीडियो चलाएं' : 'વિડિયો જુઓ'}: ${escapeHtml(t(curGuide.title, lang))}" class="group relative block aspect-[9/16] w-full overflow-hidden text-left focus:outline-none">
                        <img src="${escapeHtml(curPoster)}" alt="${escapeHtml(t(curGuide.title, lang))}" loading="lazy" decoding="async" class="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]" />
                        <div class="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/30">
                          <span class="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#103e32] shadow-lg transition-transform duration-200 group-hover:scale-105">${ICONS.play}</span>
                        </div>
                        <div class="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3 pt-6 pb-2.5 text-[11px] font-semibold text-white">
                          <span>${lang === 'en' ? 'Tap to play' : lang === 'hi' ? 'चलाने के लिए दबाएं' : 'વિડિયો પ્લે કરો'}</span>
                          <span class="rounded bg-black/55 px-1.5 py-0.5 tabular-nums">${escapeHtml(curGuide.duration)}</span>
                        </div>
                      </button>
                    `}
                  </div>
                  <div class="mt-3 text-center">
                    <p class="text-sm font-bold text-[#143f34]">${t(curGuide.title, lang)}</p>
                    <p class="mt-0.5 text-xs text-[#536a5e]">${t(curGuide.summary, lang)}</p>
                  </div>
                  ${videos.length > 1 ? `
                    <div class="mt-3 flex items-center justify-center gap-4">
                      <button type="button" data-action="guide-prev" aria-label="Previous video" class="fest-cta-btn inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#155340] text-white hover:bg-[#103e32]">${ICONS.chevLeft}</button>
                      <span class="text-sm font-semibold text-[#143f34] tabular-nums">${safeGuideIdx + 1} / ${videos.length}</span>
                      <button type="button" data-action="guide-next" aria-label="Next video" class="fest-cta-btn inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#155340] text-white hover:bg-[#103e32]">${ICONS.chevRight}</button>
                    </div>
                    <div id="guide-thumb-strip" class="thumb-strip relative mx-auto mt-3 flex max-w-[300px] flex-nowrap gap-2 overflow-x-auto pb-1.5 scroll-smooth snap-x snap-mandatory sm:max-w-[320px]">
                      ${videos.map((g, i) => {
                        const thumbSrc = g.poster || getYouTubeThumbUrl(g.videoUrl) || CLINIC_ASSETS.logoLight;
                        return `<button type="button" data-action="guide-set" data-idx="${i}" data-thumb-idx="${i}" class="w-[calc((100%-2rem)/5)] shrink-0 snap-start overflow-hidden rounded-xl border-2 p-0.5 transition-colors ${i === safeGuideIdx ? 'border-[#bd842f]' : 'border-transparent opacity-75 hover:opacity-100'}"><img src="${escapeHtml(thumbSrc)}" alt="" loading="lazy" decoding="async" class="aspect-square w-full rounded-lg object-cover ${g.thumbPosition === 'center' ? 'object-center' : 'object-top'}" /></button>`;
                      }).join('')}
                    </div>
                  ` : ''}
                </div>
              `) : `
                <div>
                  ${curRev ? `
                    <article class="flex min-h-[230px] flex-col justify-between rounded-2xl border border-[#e6decb] bg-[#fffdf8] p-5 text-center sm:p-6">
                      <div>
                        <div class="flex justify-center gap-0.5">${Array.from({ length: 5 }).map((_, i) => i < curRev.stars ? ICONS.starLgFill : ICONS.starLgEmpty).join('')}</div>
                        <p class="mt-5 text-[18px] leading-[1.7] text-[#143f34]">“${escapeHtml(curRev.body)}”</p>
                        ${curRev.picture ? `<img src="${curRev.picture}" alt="Patient review" class="mx-auto mt-4 max-h-52 rounded-xl object-contain" />` : ''}
                      </div>
                      <div class="mt-6 border-t border-[#eee7d8] pt-4">
                        <p class="font-display text-lg font-bold text-[#143f34]">${escapeHtml(curRev.author)}</p>
                        <p class="mt-0.5 text-xs text-[#64786c]">${curRev.topic ? `${escapeHtml(curRev.topic)} · ` : ''}${curRev.verifiedByClinic ? (lang === 'en' ? 'Verified Clinic Review' : lang === 'hi' ? 'सत्यापित रिव्यू' : 'ક્લિનિક ચકાસાયેલ રિવ્યૂ') : (lang === 'en' ? 'Patient Submission' : lang === 'hi' ? 'मरीज़ द्वारा साझा' : 'દર્દી દ્વારા શેર કરેલ')}</p>
                      </div>
                    </article>
                  ` : `<div class="rounded-2xl border border-[#e6decb] bg-[#fffdf8] p-10 text-center text-sm text-[#4f675b]">${lang === 'en' ? 'Share your experience here.' : 'તમારી મુલાકાતનો અનુભવ અહીં શેર કરો.'}</div>`}
                  ${visible.length ? `
                    <div class="mt-4 flex items-center justify-center gap-4">
                      <button type="button" data-action="rev-prev" ${visible.length < 2 ? 'disabled' : ''} class="fest-cta-btn inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#155340] text-white disabled:opacity-40 hover:bg-[#103e32]">${ICONS.chevLeft}</button>
                      <span class="text-sm font-semibold text-[#143f34] tabular-nums">${safeIdx + 1} / ${visible.length}</span>
                      <button type="button" data-action="rev-next" ${visible.length < 2 ? 'disabled' : ''} class="fest-cta-btn inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#155340] text-white disabled:opacity-40 hover:bg-[#103e32]">${ICONS.chevRight}</button>
                    </div>
                  ` : ''}
                </div>
              `}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderGallerySection() {
    const { lang } = state;
    const gallery = getEffectiveGallery();
    const rowOneIds = [
      'gal-exhibition-team',
      'gal-exterior',
      'gal-doctor-desk',
      'gal-treatments-banner',
      'gal-reception',
    ];
    const rowTwoIds = [
      'gal-nadi-pariksha-camp',
      'gal-team-desk',
      'gal-exhibition-guests',
      'gal-consultation-office',
    ];
    const byId = new Map(gallery.map((p) => [p.id, p]));
    const rowOne = rowOneIds.map((id) => byId.get(id)).filter(Boolean);
    const rowTwoRaw = rowTwoIds.map((id) => byId.get(id)).filter(Boolean);
    gallery.forEach((p, idx) => {
      if (!rowOneIds.includes(p.id) && !rowTwoIds.includes(p.id)) {
        if (idx % 2 === 0) rowOne.push(p);
        else rowTwoRaw.push(p);
      }
    });
    const rowTwoHalf = rowTwoRaw.length ? [...rowTwoRaw, ...rowTwoRaw] : [];
    const renderCard = (p) => `
      <button type="button" data-action="open-lightbox" data-id="${escapeHtml(p.id)}" aria-label="${escapeHtml(p.title)}" class="group block h-[190px] shrink-0 overflow-hidden rounded-2xl border border-[#e3d9c3] bg-white p-1.5 transition-colors hover:border-[#cb8d36] sm:h-[235px] sm:p-2 md:h-[265px]">
        <div class="h-full ${p.aspectClass || 'aspect-[4/5]'} overflow-hidden rounded-xl bg-[#f3efe5]">
          <img src="${escapeHtml(p.src)}" alt="${escapeHtml(p.title)}" loading="lazy" decoding="async" class="h-full w-full object-cover ${p.objectPositionClass || 'object-center'} transition-transform duration-300 group-hover:scale-[1.04]" />
        </div>
      </button>
    `;
    return `
      <section id="gallery" class="fest-section-pattern section-cv overflow-x-clip bg-[#f7f3e8] py-9 md:py-11">
        <div class="mx-auto max-w-[1220px] px-4 md:px-8">
          <h2 class="text-center text-[clamp(1.7rem,3vw,2.35rem)] font-bold text-[#143f34]">${t(UI_STRINGS.gallery.heading, lang)}</h2>
        </div>
        <div class="relative mt-5 space-y-3 sm:space-y-4">
          <div aria-hidden="true" class="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#f7f3e8] to-transparent sm:w-16 md:w-24"></div>
          <div aria-hidden="true" class="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#f7f3e8] to-transparent sm:w-16 md:w-24"></div>
          ${rowOne.length ? `
            <div class="gallery-marquee-row overflow-hidden">
              <div class="gallery-marquee-track gallery-marquee-left">
                <div class="flex shrink-0 items-stretch gap-3 pr-3 sm:gap-4 sm:pr-4">${rowOne.map(renderCard).join('')}</div>
                <div aria-hidden="true" class="flex shrink-0 items-stretch gap-3 pr-3 sm:gap-4 sm:pr-4">${rowOne.map(renderCard).join('')}</div>
              </div>
            </div>
          ` : ''}
          ${rowTwoHalf.length ? `
            <div class="gallery-marquee-row overflow-hidden">
              <div class="gallery-marquee-track gallery-marquee-right">
                <div class="flex shrink-0 items-stretch gap-3 pr-3 sm:gap-4 sm:pr-4">${rowTwoHalf.map(renderCard).join('')}</div>
                <div aria-hidden="true" class="flex shrink-0 items-stretch gap-3 pr-3 sm:gap-4 sm:pr-4">${rowTwoHalf.map(renderCard).join('')}</div>
              </div>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  function renderFaqSection() {
    const { lang, openFaqId } = state;
    const liveFaqs = Array.isArray(state.faqs) ? state.faqs : FAQS;
    return `
      <section id="faq" class="fest-section-pattern section-cv bg-[#fffcf6] px-4 py-9 md:px-8 md:py-11">
        <div class="mx-auto max-w-[820px]">
          <h2 class="text-center text-[clamp(1.7rem,3vw,2.35rem)] font-bold text-[#143f34]">${t(UI_STRINGS.faq.heading, lang)}</h2>
          <div class="fest-card mt-5 divide-y divide-[#e5dac2] rounded-2xl border border-[#e5dac2] bg-white">
            ${liveFaqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return `
                <div>
                  <button type="button" data-action="toggle-faq" data-id="${escapeHtml(item.id)}" aria-expanded="${isOpen}" class="flex min-h-[52px] w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-[15px] font-semibold text-[#143f34] transition-colors hover:bg-[#fcf9f2] sm:px-5">
                    <span>${escapeHtml(t(item.question, lang))}</span>
                    ${ICONS.chevDown(isOpen)}
                  </button>
                  ${isOpen ? `<div class="px-4 pb-4 text-[14px] leading-relaxed text-[#435b50] sm:px-5 sm:text-[15px]">${escapeHtml(t(item.answer, lang))}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderFooterSection() {
    const { lang, siteContent } = state;
    const config = getEffectiveConfig();
    const waUrl = `https://wa.me/91${config.primaryPhone}?text=${encodeURIComponent('નમસ્તે, સનશાઇન આયુર્વેદા ક્લિનિકમાં મુલાકાત માટે માહિતી જોઈએ છે.')}`;
    const igUrl = config.instagramUrl === undefined ? 'https://www.instagram.com/_sunshine_ayurveda_/?hl=en' : config.instagramUrl;
    const ytUrl = config.youtubeUrl === undefined ? 'https://www.youtube.com/@SunshineAyurveda1' : config.youtubeUrl;
    return `
      <footer class="border-t bg-[#fffdf8] px-4 pt-9 pb-20 text-[#143f34] md:px-8 md:pt-10 md:pb-8" style="border-color: ${getFestivalTheme(config.festivalTheme, config.customTheme).headerBorder};">
        <div class="mx-auto max-w-[1220px]">
          <div class="grid grid-cols-1 gap-7 md:grid-cols-[1.25fr_0.9fr_1fr] md:gap-8">
            <div class="min-w-0">
              <div class="flex items-center gap-2.5">
                <img src="${CLINIC_ASSETS.logoLight}" alt="${escapeHtml(config.clinicName)}" loading="lazy" decoding="async" class="h-10 w-12 shrink-0 object-contain" />
                <div>
                  <p class="font-display text-lg font-bold leading-snug text-[#143f34] sm:text-xl">${escapeHtml(config.clinicName)}</p>
                  <p class="text-xs font-medium text-[#8c440e]">${lang === 'en' ? 'Sarthana Jakatnaka, Surat' : lang === 'hi' ? 'सरथाणा जकातनाका, सूरत' : 'સરથાણા જકાતનાકા, સુરત'}</p>
                </div>
              </div>
              <p class="mt-3 max-w-sm text-xs leading-relaxed text-[#4f675b]" lang="en">${ICONS.mapPinInline}${escapeHtml(config.addressEn)}</p>
              <a href="${config.mapsUrl}" target="_blank" rel="noopener noreferrer" class="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#93511d] underline underline-offset-4 hover:text-[#6f3b12]">
                ${t(UI_STRINGS.hero.mapLink, lang)} ${ICONS.extSm}
              </a>
            </div>

            <div class="min-w-0">
              <h3 class="text-xs font-bold uppercase tracking-[0.12em] text-[#8c440e]">${lang === 'en' ? 'Quick Links' : lang === 'hi' ? 'त्वरित लिंक' : 'મુખ્ય વિભાગો'}</h3>
              <nav aria-label="Footer navigation" class="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm font-medium text-[#2f4d41]">
                <a href="#home" class="hover:text-[#a95512] hover:underline hover:underline-offset-4">${t(UI_STRINGS.nav.home, lang)}</a>
                <a href="#team" class="hover:text-[#a95512] hover:underline hover:underline-offset-4">${t(UI_STRINGS.nav.team, lang)}</a>
                <a href="#care" class="hover:text-[#a95512] hover:underline hover:underline-offset-4">${t(UI_STRINGS.nav.care, lang)}</a>
                <a href="#book" class="hover:text-[#a95512] hover:underline hover:underline-offset-4">${t(UI_STRINGS.nav.book, lang)}</a>
                <a href="#reviews" class="hover:text-[#a95512] hover:underline hover:underline-offset-4">${t(UI_STRINGS.nav.reviews, lang)}</a>
                <a href="#faq" class="hover:text-[#a95512] hover:underline hover:underline-offset-4">${lang === 'en' ? 'FAQ' : lang === 'hi' ? 'सवाल-जवाब' : 'પ્રશ્નોત્તરી'}</a>
              </nav>
              <p class="mt-3.5 text-xs text-[#546b5f] tabular-nums"><strong class="font-semibold text-[#143f34]">OPD:</strong> ${escapeHtml(t(siteContent.hero.morning, lang))} · ${escapeHtml(t(siteContent.hero.evening, lang))}</p>
            </div>

            <div class="min-w-0">
              <h3 class="text-xs font-bold uppercase tracking-[0.12em] text-[#8c440e]">${lang === 'en' ? 'Connect With Us' : lang === 'hi' ? 'संपर्क व सोशल मीडिया' : 'સંપર્ક અને સોશિયલ મીડિયા'}</h3>
              <div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm font-semibold tabular-nums">
                <a href="tel:+91${escapeHtml(config.primaryPhone)}" class="inline-flex items-center gap-1.5 text-[#143f34] underline underline-offset-4 hover:text-[#a95512]">${ICONS.phoneGreenSm}${escapeHtml(config.primaryPhone)}</a>
                <a href="tel:+91${escapeHtml(config.secondaryPhone)}" class="inline-flex items-center gap-1.5 text-[#143f34] underline underline-offset-4 hover:text-[#a95512]">${ICONS.phoneGreenSm}${escapeHtml(config.secondaryPhone)}</a>
              </div>
              ${igUrl || ytUrl ? `
              <div class="mt-4 flex flex-wrap items-center gap-2.5">
                ${igUrl ? `<a href="${escapeHtml(igUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Sunshine Ayurveda on Instagram" class="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#e3d3b2] bg-white px-3.5 py-2 text-xs font-semibold text-[#143f34] transition-colors hover:border-[#c13584] hover:bg-[#fdf5f9] hover:text-[#a92a6f] sm:text-sm">${ICONS.instagram}<span>Instagram</span></a>` : ''}
                ${ytUrl ? `<a href="${escapeHtml(ytUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Sunshine Ayurveda on YouTube" class="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#e3d3b2] bg-white px-3.5 py-2 text-xs font-semibold text-[#143f34] transition-colors hover:border-[#d92626] hover:bg-[#fff6f6] hover:text-[#b91c1c] sm:text-sm">${ICONS.youtube}<span>YouTube</span></a>` : ''}
              </div>
              ` : ''}
            </div>
          </div>

          <div class="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#ece3cf] pt-4 text-xs text-[#546b5f]">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p>© ${new Date().getFullYear()} ${escapeHtml(config.clinicName)}. ${lang === 'en' ? 'All rights reserved.' : lang === 'hi' ? 'सर्वाधिकार सुरक्षित।' : 'સર્વાધિકાર સુરક્ષિત.'}</p>
              ${getFestivalTheme(config.festivalTheme, config.customTheme).id !== 'default' ? `
                <span class="inline-flex items-center gap-1.5 font-semibold" style="color: ${getFestivalTheme(config.festivalTheme, config.customTheme).accentColor};">
                  ${renderFestivalMotif(getMotifThemeId(config), 'h-3.5 w-3.5 shrink-0')}
                  ${escapeHtml(t(getFestivalTheme(config.festivalTheme, config.customTheme).label, lang))}
                </span>
              ` : ''}
            </div>
            <a href="#home" class="inline-flex items-center gap-1 font-semibold text-[#155340] hover:text-[#a95512]">
              ${lang === 'en' ? 'Back to Top' : lang === 'hi' ? 'ऊपर जाएं' : 'ઉપર જાઓ'} ${ICONS.arrowUp}
            </a>
          </div>
        </div>
      </footer>

      <div class="fixed inset-x-0 bottom-0 z-30 border-t border-[#ddd2ba] bg-white/95 px-2.5 py-2 backdrop-blur-md md:hidden">
        <div class="grid grid-cols-3 gap-1.5 sm:gap-2">
          <a href="tel:+91${config.primaryPhone}" class="fest-outline-btn inline-flex min-h-[42px] min-w-0 items-center justify-center gap-1 rounded-lg border border-[#d6ccb4] bg-[#fffcf6] px-1 text-[11px] font-semibold text-[#143f34] sm:gap-1.5 sm:text-xs">${ICONS.phoneSm} <span class="truncate">${lang === 'en' ? 'Call' : lang === 'hi' ? 'कॉल' : 'કૉલ'}</span></a>
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="fest-outline-btn inline-flex min-h-[42px] min-w-0 items-center justify-center gap-1 rounded-lg border border-[#d6ccb4] bg-[#eef5ef] px-1 text-[11px] font-semibold text-[#155340] sm:gap-1.5 sm:text-xs">${ICONS.waSm} <span class="truncate">WhatsApp</span></a>
          <a href="#book" class="fest-cta-btn inline-flex min-h-[42px] min-w-0 items-center justify-center gap-1 rounded-lg bg-[#155340] px-1 text-[11px] font-semibold text-white sm:gap-1.5 sm:text-xs">${ICONS.cal} <span class="truncate">${lang === 'en' ? 'Book' : lang === 'hi' ? 'बुक' : 'બુક કરો'}</span></a>
        </div>
      </div>
    `;
  }

  function renderModals() {
    const { lang } = state;
    let html = '';

    // Treatment Guide Modal
    if (state.activeTreatmentId) {
      const tr = (state.treatments && state.treatments.length ? state.treatments : TREATMENTS).find((x) => x.id === state.activeTreatmentId);
      if (tr) {
        html += `
          <div data-action="close-modals-bg" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs" role="dialog" aria-modal="true">
            <div class="modal-enter relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#fffcf6] p-6 text-left text-[#143f34] sm:p-8">
              <button type="button" data-action="close-modals" aria-label="Close" class="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#e5dac2] bg-white text-[#143f34] hover:bg-[#f6f1e5]">${ICONS.x}</button>
              <p class="text-xs font-semibold text-[#8c440e]">${lang === 'en' ? 'Ayurvedic Care Guide' : lang === 'hi' ? 'आयुर्वेदिक मार्गदर्शन' : 'આયુર્વેદિક માર્ગદર્શિકા'}</p>
              <h3 class="mt-1 pr-10 text-2xl font-bold text-[#143f34] sm:text-3xl">${t(tr.title, lang)}</h3>
              <p class="mt-2 text-[15px] leading-relaxed text-[#3f594e]">${t(tr.shortDesc, lang)}</p>
              <p class="mt-3 rounded-xl border border-[#e7deca] bg-[#f8f3e5] p-3.5 text-sm text-[#435b50]">${ICONS.leaf} ${t(tr.doshaNote, lang)}</p>
              <div class="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <h4 class="text-sm font-bold text-[#143f34]">${lang === 'en' ? 'Common Symptoms' : lang === 'hi' ? 'सामान्य लक्षण' : 'સામાન્ય લક્ષણો'}</h4>
                  <ul class="mt-2.5 space-y-2 text-sm text-[#3f594e]">${tr.symptoms.map((s) => `<li class="flex items-start gap-2"><span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a95512]"></span><span>${t(s, lang)}</span></li>`).join('')}</ul>
                </div>
                <div>
                  <h4 class="text-sm font-bold text-[#143f34]">${lang === 'en' ? 'Our Consultation Approach' : lang === 'hi' ? 'उपचार एवं परामर्श पद्धति' : 'ક્લિનિકની સારવાર પદ્ધતિ'}</h4>
                  <ul class="mt-2.5 space-y-2 text-sm text-[#3f594e]">${tr.careApproach.map((s) => `<li class="flex items-start gap-2">${ICONS.checkMd}<span>${t(s, lang)}</span></li>`).join('')}</ul>
                </div>
              </div>
              <div class="mt-6 grid grid-cols-1 gap-4 border-t border-[#e8dec7] pt-5 sm:grid-cols-2">
                <div class="rounded-xl bg-[#eef4eb] p-4"><h4 class="text-sm font-bold text-[#103e32]">${lang === 'en' ? 'Helpful Foods (Pathya)' : lang === 'hi' ? 'क्या खाएं (पथ्य)' : 'શું લેવું (પથ્ય)'}</h4><ul class="mt-2 space-y-1.5 text-sm text-[#2c4a3e]">${tr.dietTips.prefer.map((i) => `<li>${t(i, lang)}</li>`).join('')}</ul></div>
                <div class="rounded-xl bg-[#faf0e6] p-4"><h4 class="text-sm font-bold text-[#8c440e]">${lang === 'en' ? 'Foods to Limit (Apathya)' : lang === 'hi' ? 'क्या टालें (अपथ्य)' : 'શું ટાળવું (અપથ્ય)'}</h4><ul class="mt-2 space-y-1.5 text-sm text-[#633c20]">${tr.dietTips.avoid.map((i) => `<li>${t(i, lang)}</li>`).join('')}</ul></div>
              </div>
              <p class="mt-4 text-xs text-[#5d7367]">${t(tr.durationNote, lang)}</p>
              <div class="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#e8dec7] pt-5">
                <button type="button" data-action="close-modals" class="min-h-[44px] rounded-xl border border-[#cfc6b2] bg-white px-5 py-2.5 text-sm font-semibold text-[#143f34] hover:bg-[#f4efe2]">${lang === 'en' ? 'Close' : lang === 'hi' ? 'बंद करें' : 'બંધ કરો'}</button>
                <button type="button" data-action="book-topic" data-topic="${escapeHtml(t(tr.title, lang))}" class="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#103e32]">${t(UI_STRINGS.care.bookForTopic, lang)} ${ICONS.arrowRight}</button>
              </div>
            </div>
          </div>
        `;
      }
    }

    // History Drawer Modal
    if (state.historyOpen) {
      html += `
        <div data-action="close-modals-bg" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs" role="dialog" aria-modal="true">
          <div class="modal-enter relative max-h-[82vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-[#fffcf6] p-6 text-[#143f34]">
            <div class="flex items-center justify-between border-b border-[#e5dac2] pb-3.5">
              <h3 class="text-lg font-bold">${t(UI_STRINGS.book.historyBtn, lang)}</h3>
              <button type="button" data-action="close-modals" aria-label="Close" class="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#f1e9d8]">${ICONS.x}</button>
            </div>
            <div class="mt-4 space-y-3">
              ${state.appointments.map((apt) => `
                <div class="rounded-xl border border-[#e3d9c3] bg-white p-4 text-sm">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-bold text-[#143f34] tabular-nums">${escapeHtml(apt.refCode)} · ${escapeHtml(apt.name)}</span>
                    <span class="text-xs font-semibold ${apt.status === 'cancelled' ? 'text-[#8f2d14]' : 'text-[#155340]'}">${apt.status === 'cancelled' ? (lang === 'en' ? 'Cancelled' : lang === 'hi' ? 'रद्द' : 'રદ') : (lang === 'en' ? 'Booked' : lang === 'hi' ? 'बुक' : 'બુક')}</span>
                  </div>
                  <p class="mt-1 text-xs text-[#4f675b] tabular-nums">${escapeHtml(formatDisplayDate(apt.date))} · ${getModeLabel(apt.mode, lang)}${apt.topic ? ` · ${escapeHtml(apt.topic)}` : ''}</p>
                  <div class="mt-3 flex flex-wrap items-center gap-4">
                    ${apt.status !== 'cancelled' ? `<button type="button" data-action="view-ticket" data-id="${escapeHtml(apt.id)}" class="text-xs font-semibold text-[#8c440e] underline underline-offset-4">${lang === 'en' ? 'View Ticket' : lang === 'hi' ? 'टिकट देखें' : 'ટિકિટ જુઓ'}</button><button type="button" data-action="download-pdf" data-id="${escapeHtml(apt.id)}" class="inline-flex items-center gap-1 text-xs font-semibold text-[#155340] underline underline-offset-4">${ICONS.fileDownSm} PDF</button>` : ''}
                    <a href="${buildWhatsAppBookingUrl(apt, lang)}" target="_blank" rel="noopener noreferrer" class="text-xs font-semibold text-[#155340] underline underline-offset-4">WhatsApp ↗</a>
                    ${apt.status !== 'cancelled' ? `<button type="button" data-action="cancel-apt" data-id="${apt.id}" class="inline-flex items-center gap-1 text-xs font-medium text-[#8f2d14] hover:underline">${ICONS.trash} ${lang === 'en' ? 'Cancel' : lang === 'hi' ? 'रद्द करें' : 'રદ કરો'}</button>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    // Lightbox Modal
    if (state.lightboxId) {
      const effGal = getEffectiveGallery();
      const idx = effGal.findIndex((g) => g.id === state.lightboxId);
      const p = idx >= 0 ? effGal[idx] : null;
      if (p) {
        html += `
          <div data-action="close-modals-bg" class="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6" role="dialog" aria-modal="true">
            <div class="modal-enter relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white p-3 sm:p-4">
              <button type="button" data-action="close-modals" aria-label="Close" class="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#143f34] shadow-sm hover:bg-white">${ICONS.x}</button>
              <div class="relative flex items-center justify-center overflow-hidden rounded-xl bg-[#f7f3e8]">
                ${effGal.length > 1 ? `<button type="button" data-action="lightbox-prev" aria-label="Previous photo" class="absolute left-2.5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#143f34] shadow-sm transition-colors hover:bg-white">${ICONS.chevLeft}</button>` : ''}
                <img src="${escapeHtml(p.src)}" alt="${escapeHtml(p.title)}" class="max-h-[72vh] w-full rounded-xl object-contain" />
                ${effGal.length > 1 ? `<button type="button" data-action="lightbox-next" aria-label="Next photo" class="absolute right-2.5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#143f34] shadow-sm transition-colors hover:bg-white">${ICONS.chevRight}</button>` : ''}
              </div>
              <div class="px-2 pt-3 pb-1 text-center">
                <p class="font-bold text-[#143f34]">${escapeHtml(p.title)}</p>
                <p class="mt-0.5 text-xs text-[#546b5f]">${escapeHtml(p.caption)}</p>
                <p class="mt-1 text-[11px] font-medium text-[#8c440e] tabular-nums">${idx + 1} / ${effGal.length}</p>
              </div>
            </div>
          </div>
        `;
      }
    }

    // Clinic Management Studio Modal
    if (state.studioOpen) {
      const { studioTab, config, appointments, reviews, gallery, studioNotice } = state;
      html += `
        <div data-action="close-modals-bg" class="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs" role="dialog" aria-modal="true">
          <div class="modal-enter flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-[#fffcf6] text-[#143f34]">
            <div class="flex items-center justify-between border-b border-[#e5dac2] bg-[#103e32] px-6 py-4 text-white">
              <div>
                <h2 class="font-display text-xl font-bold">${lang === 'en' ? 'Clinic Management Studio' : lang === 'hi' ? 'क्लिनिक प्रबंधन पैनल' : 'ક્લિનિક સંચાલન'}</h2>
                <p class="text-xs text-[#ffedc8]">${lang === 'en' ? 'Local browser workspace · Changes save automatically' : 'બ્રાઉઝરમાં સ્થાનિક રીતે સાચવવામાં આવે છે'}</p>
              </div>
              <button type="button" data-action="close-modals" aria-label="Close" class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">${ICONS.x}</button>
            </div>
            <div class="flex max-w-full items-center gap-1 overflow-x-auto border-b border-[#e5dac2] bg-[#f4efe2] px-3 py-2 sm:px-4">
              ${[
                { id: 'bookings', l: `Bookings (${appointments.length})` },
                { id: 'reviews', l: `Reviews (${reviews.length})` },
                { id: 'gallery', l: `Gallery (${gallery.length})` },
                { id: 'settings', l: 'Site Settings' },
              ].map((tb) => `<button type="button" data-action="set-studio-tab" data-tab="${tb.id}" class="min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:px-4 sm:text-sm ${studioTab === tb.id ? 'bg-white text-[#103e32] shadow-xs' : 'text-[#4c6256] hover:text-[#103e32]'}">${tb.l}</button>`).join('')}
            </div>
            <div class="flex-1 overflow-y-auto p-4 sm:p-6">
              ${studioTab === 'bookings' ? `
                <div class="space-y-3">
                  ${appointments.length === 0 ? `<p class="py-10 text-center text-sm text-[#5a7165]">No appointments recorded in this browser yet.</p>` : appointments.map((apt) => `
                    <div class="flex flex-col justify-between gap-3 rounded-xl border border-[#e5dac2] bg-white p-4 sm:flex-row sm:items-center">
                      <div class="text-sm"><p class="font-bold text-[#143f34] tabular-nums">${escapeHtml(apt.refCode)} · ${escapeHtml(apt.name)} (${escapeHtml(apt.phone)})</p><p class="mt-0.5 text-xs text-[#4f675b] tabular-nums">${escapeHtml(apt.date)} · ${getModeLabel(apt.mode, lang)}${apt.topic ? ` · ${escapeHtml(apt.topic)}` : ''}</p></div>
                      <select data-action="apt-status" data-id="${apt.id}" class="min-h-[38px] rounded-lg border border-[#c9d4cb] bg-[#fbfdf9] px-3 text-xs font-semibold text-[#143f34]">
                        ${['pending', 'confirmed', 'completed', 'cancelled'].map((st) => `<option value="${st}" ${apt.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                      </select>
                    </div>
                  `).join('')}
                </div>
              ` : studioTab === 'reviews' ? `
                <div class="space-y-3">
                  ${reviews.map((r) => `
                    <div class="rounded-xl border border-[#e5dac2] bg-white p-4 text-sm">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="font-bold text-[#143f34]">${escapeHtml(r.author)} · ${'★'.repeat(r.stars)}</span>
                        <div class="flex items-center gap-2">
                          <button type="button" data-action="toggle-rev" data-id="${r.id}" class="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#cfc6b2] px-3 text-xs font-semibold hover:bg-[#f4efe2]">${r.approved ? `${ICONS.eyeOff} Hide` : `${ICONS.eye} Publish`}</button>
                          <button type="button" data-action="del-rev" data-id="${r.id}" class="inline-flex min-h-[34px] items-center rounded-lg border border-[#e5c2b9] px-2.5 text-xs text-[#8f2d14] hover:bg-[#fbece7]">${ICONS.trash}</button>
                        </div>
                      </div>
                      <p class="mt-2 text-[#435b50]">${escapeHtml(r.body)}</p>
                    </div>
                  `).join('')}
                </div>
              ` : studioTab === 'gallery' ? `
                <div class="space-y-5">
                  <div class="rounded-xl border border-[#e5dac2] bg-[#f8f3e5] p-4">
                    <p class="flex items-center gap-1.5 text-sm font-bold text-[#143f34]">${ICONS.plus} Add Clinic Photo</p>
                    <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input id="studio-photo-title" type="text" value="${escapeHtml(state.studioDraftPhotoTitle)}" placeholder="Photo title" class="min-h-[40px] rounded-lg border border-[#cfc6b2] bg-white px-3 text-sm" />
                      <input id="studio-photo-caption" type="text" value="${escapeHtml(state.studioDraftPhotoCaption)}" placeholder="Short caption" class="min-h-[40px] rounded-lg border border-[#cfc6b2] bg-white px-3 text-sm" />
                    </div>
                    <label class="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#155340] px-4 py-2 text-xs font-semibold text-white hover:bg-[#103e32]">
                      ${ICONS.upload} Select Image File (Max 4 MB)
                      <input id="studio-photo-file" type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" />
                    </label>
                  </div>
                  <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    ${gallery.map((g) => `<div class="overflow-hidden rounded-xl border border-[#e5dac2] bg-white p-2"><img src="${g.src}" alt="${escapeHtml(g.title)}" class="aspect-[4/3] w-full rounded-lg object-cover" /><p class="mt-1.5 truncate text-xs font-semibold">${escapeHtml(g.title)}</p><button type="button" data-action="del-gal" data-id="${g.id}" class="mt-1 text-xs font-medium text-[#8f2d14] hover:underline">Remove</button></div>`).join('')}
                  </div>
                </div>
              ` : `
                <form id="studio-settings-form" class="space-y-4">
                  <label class="block text-sm font-medium text-[#143f34]">Consultation Fee (₹)
                    <input name="fee" type="number" min="0" value="${config.fee}" class="mt-1.5 min-h-[42px] w-40 rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm tabular-nums" />
                  </label>
                  <label class="flex items-center gap-2.5 text-sm font-medium text-[#143f34]">
                    <input name="announcementEnabled" type="checkbox" ${config.announcementEnabled ? 'checked' : ''} class="h-4 w-4 accent-[#155340]" />
                    Show top announcement banner
                  </label>
                  <label class="block text-sm font-medium text-[#143f34]">Announcement (Gujarati)
                    <input name="bannerGu" type="text" value="${escapeHtml(config.announcement.gu)}" class="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm" />
                  </label>
                  <label class="block text-sm font-medium text-[#143f34]">Announcement (English)
                    <input name="bannerEn" type="text" value="${escapeHtml(config.announcement.en)}" class="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm" />
                  </label>
                  <div class="border-t border-[#ece5d5] pt-3">
                    <span class="block text-sm font-bold text-[#143f34]">Festival Website Theme</span>
                    <div class="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      ${FESTIVAL_THEMES.map((themeOption) => {
                        const checked = (state.studioDraftTheme || config.festivalTheme || 'default') === themeOption.id;
                        return `
                          <label class="relative cursor-pointer">
                            <input type="radio" name="festivalTheme" value="${themeOption.id}" ${checked ? 'checked' : ''} class="peer sr-only" />
                            <span class="flex items-center gap-2.5 rounded-xl border border-[#dfd5be] bg-[#fffdf8] p-2.5 transition-all hover:border-[#b7c8bc] peer-checked:border-[#155340] peer-checked:bg-[#eef7f1] peer-checked:ring-2 peer-checked:ring-[#155340]/20">
                              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/10 text-white" style="background: linear-gradient(135deg, ${themeOption.swatchTop} 55%, ${themeOption.swatchBottom} 100%);">
                                ${renderFestivalMotif(themeOption.id, 'h-4 w-4')}
                              </span>
                              <span class="min-w-0 flex-1">
                                <span class="block truncate text-xs font-bold text-[#143f34]">${escapeHtml(themeOption.label.en)}</span>
                                <span class="block truncate text-[11px] text-[#5a7165]">${escapeHtml(themeOption.label.gu)}</span>
                              </span>
                            </span>
                          </label>
                        `;
                      }).join('')}
                    </div>
                    ${(state.studioDraftTheme || config.festivalTheme || 'default') === 'custom'
                      ? renderCustomThemeBuilder(state.studioDraftCustomTheme || config.customTheme || DEFAULT_CUSTOM_THEME, 'studio', state.studioCustomPaletteInput, state.studioRefImgMsg)
                      : ''}
                    <label class="mt-2.5 flex cursor-pointer items-center gap-2 rounded-xl border border-[#dfd5be] bg-[#fffdf8] px-3 py-2 text-xs font-semibold text-[#143f34]">
                      <input name="festivalElements" type="checkbox" ${config.festivalElements !== false ? 'checked' : ''} class="h-4 w-4 accent-[#155340]" />
                      Show festive decorative elements
                    </label>
                  </div>
                  <div class="flex items-center gap-4">
                    <button type="submit" class="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#155340] px-5 text-sm font-semibold text-white hover:bg-[#103e32]">${ICONS.checkWhite} Save Changes</button>
                    ${studioNotice ? `<span class="text-sm font-medium text-[#155340]">${escapeHtml(studioNotice)}</span>` : ''}
                  </div>
                </form>
              `}
            </div>
          </div>
        </div>
      `;
    }

    if (state.pwa.iosGuideOpen) {
      html += `
        <div data-action="close-modals-bg" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs" role="dialog" aria-modal="true" aria-labelledby="ios-install-title">
          <div class="modal-enter relative w-full max-w-sm rounded-2xl border border-[#e5dac2] bg-[#fffcf6] p-6 text-[#143f34]">
            <button type="button" data-action="close-modals" aria-label="Close" class="absolute right-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e5dac2] bg-white text-[#143f34] hover:bg-[#f6f1e5]">${ICONS.x}</button>
            <p class="text-xs font-semibold text-[#8c440e]">Sunshine Ayurveda</p>
            <h3 id="ios-install-title" class="mt-1 text-lg font-bold text-[#143f34]">${lang === 'en' ? 'Add to Home Screen' : lang === 'hi' ? 'होम स्क्रीन पर जोड़ें' : 'ફોનની હોમ સ્ક્રીન પર ઉમેરો'}</h3>
            <ol class="mt-3 space-y-2.5 text-sm leading-relaxed text-[#355348]">
              <li class="flex items-start gap-2"><span class="font-bold text-[#155340]">1.</span><span>${lang === 'en' ? `Tap the ${ICONS.share} <strong>Share</strong> button in Safari.` : lang === 'hi' ? `Safari में नीचे ${ICONS.share} <strong>Share</strong> बटन दबाएं।` : `Safari બ્રાઉઝરમાં ${ICONS.share} <strong>Share</strong> બટન પર ટેપ કરો.`}</span></li>
              <li class="flex items-start gap-2"><span class="font-bold text-[#155340]">2.</span><span>${lang === 'en' ? 'Scroll down and tap <strong>Add to Home Screen</strong>.' : lang === 'hi' ? 'नीचे स्क्रॉल करके <strong>Add to Home Screen</strong> चुनें।' : 'નીચે સ્ક્રોલ કરીને <strong>Add to Home Screen</strong> પર ટેપ કરો.'}</span></li>
            </ol>
            <button type="button" data-action="close-modals" class="mt-5 min-h-[42px] w-full rounded-xl bg-[#155340] px-4 py-2 text-sm font-semibold text-white hover:bg-[#103e32]">${lang === 'en' ? 'Got it' : lang === 'hi' ? 'समझ गया' : 'બરાબર'}</button>
          </div>
        </div>
      `;
    }

    if (!state.pwa.isOnline) {
      const offMsg = lang === 'en'
        ? 'Offline mode — Saved clinic info & tickets remain available.'
        : lang === 'hi'
          ? 'ऑफ़लाइन मोड — सेव की गई क्लिनिक जानकारी उपलब्ध है।'
          : 'ઓફલાઇન મોડ — સેવ કરેલી ટિકિટ અને ક્લિનિક માહિતી જોઈ શકો છો.';
      html += `<div role="status" class="fixed bottom-16 left-3 z-40 flex max-w-[calc(100vw-24px)] items-center gap-2 rounded-xl border border-[#e3cd99] bg-[#103e32] px-3.5 py-2 text-xs font-medium text-[#fffcf6] shadow-lg md:bottom-4">${ICONS.wifiOff}<span>${offMsg}</span></div>`;
    }

    return html;
  }

  function renderPWAInstallBtn(variant) {
    const { lang, pwa } = state;
    if (pwa.isInstalled || (!pwa.deferredPrompt && !pwa.isIOS)) return '';
    const label = lang === 'en' ? 'Install App' : lang === 'hi' ? 'ऐप इंस्टॉल करें' : 'એપ ઇન્સ્ટોલ કરો';
    const compactLabel = lang === 'en' ? 'App' : lang === 'hi' ? 'ऐप' : 'એપ';
    const cls = variant === 'drawer'
      ? 'mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#d6ccb4] bg-[#f8f3e5] px-4 py-2.5 text-sm font-semibold text-[#143f34] transition-colors hover:border-[#155340]'
      : 'inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#d6ccb4] bg-[#fffcf6] px-2.5 py-2 text-xs font-semibold text-[#143f34] whitespace-nowrap shrink-0 transition-colors hover:border-[#155340] hover:bg-[#f6f1e5] sm:min-h-[42px] sm:px-3.5 sm:text-sm';
    const inner = variant === 'drawer'
      ? `${ICONS.download}<span>${label}</span>`
      : `${ICONS.download}<span class="hidden sm:inline">${label}</span><span class="sm:hidden">${compactLabel}</span>`;
    return `<button type="button" data-action="install-pwa" aria-label="${escapeHtml(label)}" class="${cls}">${inner}</button>`;
  }

  function renderAdminPortal() {
    const ad = state.admin;
    const config = state.config;
    const primaryAdminEmail = window.SunshineFirebase?.PRIMARY_ADMIN_EMAIL || 'sunshineayurveda04@gmail.com';

    if (!ad.authReady) {
      return `
        <div class="flex min-h-screen items-center justify-center bg-[#f4efe2] text-[#143f34]">
          <div class="text-center">
            <img src="${CLINIC_ASSETS.logoLight}" alt="Sunshine Ayurveda" class="mx-auto h-16 w-16 object-contain" />
            <p class="mt-3 text-sm font-medium text-[#4f675b]">Verifying secure clinic session...</p>
          </div>
        </div>
      `;
    }

    if (!ad.user) {
      return `
        <div class="flex min-h-screen flex-col items-center justify-center bg-[#f4efe2] px-4 py-10 text-[#143f34]">
          <div class="w-full max-w-md rounded-2xl border border-[#dfd5be] bg-white p-6 text-center sm:p-8">
            <img src="${CLINIC_ASSETS.logoLight}" alt="Sunshine Ayurveda Clinic" class="mx-auto h-20 w-20 object-contain" />
            <div class="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#eef4eb] px-2.5 py-1 text-xs font-semibold text-[#155340]">
              ${ICONS.lock} Private Clinic Portal
            </div>
            <h1 class="mt-3 font-display text-2xl font-bold text-[#143f34]">Sunshine Ayurveda Admin</h1>
            <p class="mt-2 text-sm leading-relaxed text-[#4f675b]">
              Sign in with your authorized clinic Google account or email and password to manage patient bookings, reviews, and clinic settings.
            </p>
            ${ad.authError ? `<p role="alert" class="mt-4 rounded-lg bg-[#fbece7] px-3.5 py-2.5 text-xs font-medium text-[#8f2d14]">${escapeHtml(ad.authError)}</p>` : ''}
            <button type="button" ${ad.signingIn || ad.emailSigningIn ? 'disabled' : ''} data-action="admin-google-signin" class="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#155340] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#103e32] disabled:opacity-60">
              ${ICONS.shieldCheck} ${ad.signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}
            </button>
            <div class="my-5 flex items-center gap-3 text-xs font-semibold tracking-wider text-[#7a8f84]">
              <span class="h-px flex-1 bg-[#e3d9c3]" aria-hidden="true"></span>
              <span>OR</span>
              <span class="h-px flex-1 bg-[#e3d9c3]" aria-hidden="true"></span>
            </div>
            <form id="admin-email-login-form" class="space-y-3.5 text-left">
              <div>
                <label for="admin-login-email" class="mb-1 block text-xs font-semibold text-[#143f34]">Admin Email</label>
                <input id="admin-login-email" name="email" type="email" autocomplete="username" required value="${escapeHtml(ad.loginEmail)}" placeholder="name@example.com" class="min-h-[44px] w-full rounded-xl border border-[#d6ccb4] bg-[#fbfaf6] px-3.5 text-sm text-[#143f34] placeholder:text-[#8ea096] focus:border-[#155340] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#155340]/20" />
              </div>
              <div>
                <label for="admin-login-password" class="mb-1 block text-xs font-semibold text-[#143f34]">Password</label>
                <div class="relative">
                  <input id="admin-login-password" name="password" type="${ad.showPassword ? 'text' : 'password'}" autocomplete="current-password" required value="${escapeHtml(ad.loginPassword)}" placeholder="Enter your password" class="min-h-[44px] w-full rounded-xl border border-[#d6ccb4] bg-[#fbfaf6] pl-3.5 pr-11 text-sm text-[#143f34] placeholder:text-[#8ea096] focus:border-[#155340] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#155340]/20" />
                  <button type="button" data-action="admin-toggle-pw" aria-label="${ad.showPassword ? 'Hide password' : 'Show password'}" class="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#5a7165] hover:text-[#143f34]">
                    ${ad.showPassword ? ICONS.eyeOff : ICONS.eye}
                  </button>
                </div>
              </div>
              <button type="submit" ${ad.signingIn || ad.emailSigningIn ? 'disabled' : ''} class="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#155340] bg-white px-5 py-2.5 text-sm font-semibold text-[#155340] transition-colors hover:bg-[#eef4eb] disabled:opacity-60">
                <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                ${ad.emailSigningIn ? 'Signing in...' : 'Sign in with Email'}
              </button>
            </form>
            <button type="button" data-action="admin-exit" class="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8c440e] underline underline-offset-4 hover:text-[#663109]">
              ${ICONS.arrowLeft} Back to Public Clinic Website
            </button>
          </div>
        </div>
      `;
    }

    if (!ad.isAdmin) {
      const needsVerification = !ad.user.emailVerified;
      return `
        <div class="flex min-h-screen flex-col items-center justify-center bg-[#f4efe2] px-4 py-10 text-[#143f34]">
          <div class="w-full max-w-md rounded-2xl border border-[#e5c2b9] bg-white p-6 text-center sm:p-8">
            <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[#fbece7] text-[#8f2d14]">
              ${needsVerification
                ? '<svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>'
                : ICONS.shieldAlert}
            </div>
            <h1 class="mt-4 font-display text-2xl font-bold text-[#143f34]">${needsVerification ? 'Verify Your Email' : 'Access Restricted'}</h1>
            <p class="mt-2 text-sm leading-relaxed text-[#4f675b]">
              Signed in as <strong class="text-[#143f34]">${escapeHtml(ad.user.email || '')}</strong>. ${needsVerification
                ? 'For patient privacy and clinic security, please verify your email address before accessing the admin portal.'
                : 'This portal and patient booking records are strictly restricted to authorized Sunshine Ayurveda Clinic administrators.'}
            </p>
            ${ad.verifyMsg ? `<p role="status" class="mt-4 rounded-lg bg-[#eef4eb] px-3.5 py-2.5 text-xs font-medium text-[#155340]">${escapeHtml(ad.verifyMsg)}</p>` : ''}
            ${needsVerification ? `
              <div class="mt-5 flex flex-col gap-2.5">
                <button type="button" ${ad.verifyBusy ? 'disabled' : ''} data-action="admin-send-verify" class="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#155340] px-4 py-2 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-60">
                  <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                  ${ad.verifyBusy ? 'Please wait...' : 'Send Verification Email'}
                </button>
                <button type="button" ${ad.verifyBusy ? 'disabled' : ''} data-action="admin-refresh-verify" class="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#155340] bg-white px-4 py-2 text-sm font-semibold text-[#155340] hover:bg-[#eef4eb] disabled:opacity-60">
                  <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
                  I've Verified — Refresh
                </button>
              </div>
            ` : ''}
            <div class="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <button type="button" data-action="admin-signout" class="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#8f2d14] px-4 py-2 text-sm font-semibold text-white hover:bg-[#70220e]">
                ${ICONS.logOut} Switch Account
              </button>
              <button type="button" data-action="admin-exit" class="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#c9d4cb] bg-white px-4 py-2 text-sm font-semibold text-[#143f34] hover:bg-[#f4efe2]">
                ${ICONS.arrowLeft} Clinic Website
              </button>
            </div>
          </div>
        </div>
      `;
    }

    const today = getTodayISO();
    const apts = ad.appointments;
    const totalCount = apts.length;
    const todayCount = apts.filter((a) => a.date === today && a.status !== 'cancelled').length;
    const confirmedCount = apts.filter((a) => a.status === 'confirmed' || a.status === 'pending').length;
    const completedCount = apts.filter((a) => a.status === 'completed').length;

    const q = ad.searchQuery.trim().toLowerCase();
    const filtered = apts.filter((apt) => {
      if (ad.statusFilter !== 'all' && apt.status !== ad.statusFilter) return false;
      if (ad.dateFilterMode === 'today' && apt.date !== today) return false;
      if (ad.dateFilterMode === 'upcoming' && apt.date < today) return false;
      if (ad.dateFilterMode === 'custom' && apt.date !== ad.customDate) return false;
      if (!q) return true;
      return [apt.refCode, apt.name, apt.phone, apt.doctorName, apt.topic, apt.notes]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    const docsList = sanitizeTeamContent(state.teamContent, false).doctors;
    const treatsList = state.treatments || TREATMENTS;
    const videosList = state.guideVideos || GUIDE_VIDEOS;
    const faqsList = state.faqs || FAQS;

    const navGroups = [
      {
        id: 'operations',
        title: 'Clinic Operations',
        items: [
          { id: 'bookings', label: 'Patient Bookings', badge: apts.length, icon: ICONS.calMd },
          { id: 'reviews', label: 'Patient Reviews', badge: ad.reviews.length, icon: ICONS.navStar },
        ],
      },
      {
        id: 'content',
        title: 'Website Content',
        items: [
          { id: 'layout', label: 'Clinic Info & Layout', icon: ICONS.navLayout },
          { id: 'doctors', label: 'Doctors & Founders', badge: docsList.length, icon: ICONS.navStethoscope },
          { id: 'treatments', label: 'Treatments', badge: treatsList.length, icon: ICONS.navLeaf },
          { id: 'videos', label: 'Guide Videos', badge: videosList.length, icon: ICONS.navVideo },
          { id: 'gallery', label: 'Photo Gallery', icon: ICONS.navImage },
          { id: 'faqs', label: 'FAQs', badge: faqsList.length, icon: ICONS.navHelp },
        ],
      },
      {
        id: 'appearance',
        title: 'Settings & Theme',
        items: [
          { id: 'fees-banner', label: 'Fees & Banner', icon: ICONS.navSliders },
          { id: 'themes', label: 'Festival & Custom Theme', icon: ICONS.navPalette },
        ],
      },
      {
        id: 'tools',
        title: 'Media Tools',
        items: [{ id: 'compressor', label: 'Compress Media', icon: ICONS.navMinimize }],
      },
      ...(ad.isOwner
        ? [
            {
              id: 'security',
              title: 'Access & Security',
              items: [{ id: 'admins', label: 'Admin Access', badge: ad.adminEmails.length, icon: ICONS.navUsers }],
            },
          ]
        : []),
    ];

    const activeNav = ad.activeNav || 'bookings';
    const activeGroupObj = navGroups.find((g) => g.items.some((it) => it.id === activeNav)) || navGroups[0];
    const activeItemObj = (activeGroupObj && activeGroupObj.items.find((it) => it.id === activeNav)) || activeGroupObj.items[0];
    const openGroups = ad.openGroups || { operations: true, content: true, appearance: true, tools: true, security: true };

    const renderSidebarLinks = (isCollapsedDesktop) => `
      <nav aria-label="Admin sections" class="flex-1 space-y-3 overflow-y-auto px-2.5 py-3">
        ${navGroups.map((group) => {
          const isGroupOpen = openGroups[group.id] !== false;
          const hasActiveChild = group.items.some((it) => it.id === activeNav);
          return `
            <div class="space-y-1">
              ${!isCollapsedDesktop ? `
                <button type="button" data-action="admin-toggle-group" data-group="${group.id}" aria-expanded="${isGroupOpen}" class="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors ${hasActiveChild ? 'text-[#103e32]' : 'text-[#556d61] hover:bg-[#efe9da]/70 hover:text-[#143f34]'}">
                  <span class="min-w-0 truncate text-[12px] font-bold tracking-tight">${escapeHtml(group.title)}</span>
                  ${isGroupOpen ? ICONS.chevDownSm : ICONS.chevRightSm}
                </button>
              ` : '<div class="mx-2 my-1 h-px bg-[#e3d9c3]" aria-hidden="true"></div>'}
              ${(isGroupOpen || isCollapsedDesktop) ? `
                <div class="${isCollapsedDesktop ? 'space-y-1' : 'space-y-0.5 pl-1.5'}">
                  ${group.items.map((item) => {
                    const isActive = activeNav === item.id;
                    return `
                      <button type="button" data-action="admin-nav" data-group="${group.id}" data-nav="${item.id}" ${isCollapsedDesktop ? `title="${escapeHtml(item.label)}"` : ''} ${isActive ? 'aria-current="page"' : ''} class="group flex min-h-[38px] w-full items-center ${isCollapsedDesktop ? 'justify-center px-2' : 'justify-between gap-2 px-2.5'} rounded-xl py-2 text-left text-[13px] transition-colors ${isActive ? 'bg-[#155340] font-semibold text-white shadow-xs' : 'font-medium text-[#355348] hover:bg-[#efe9da] hover:text-[#103e32]'}">
                        <span class="flex min-w-0 items-center gap-2.5">
                          <span class="${isActive ? 'text-[#ffedc8]' : 'text-[#5a7165] group-hover:text-[#155340]'}">${item.icon}</span>
                          ${!isCollapsedDesktop ? `<span class="truncate">${escapeHtml(item.label)}</span>` : ''}
                        </span>
                        ${!isCollapsedDesktop && typeof item.badge === 'number' ? `
                          <span class="shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${isActive ? 'bg-white/20 text-white' : 'bg-[#ebe3cf] text-[#455e53]'}">${item.badge}</span>
                        ` : ''}
                      </button>
                    `;
                  }).join('')}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </nav>
    `;

    const draftFeeVal = ad.draftFee !== null ? ad.draftFee : config.fee;
    const draftBannerOnVal = ad.draftBannerOn !== null ? ad.draftBannerOn : config.announcementEnabled;
    const draftBannerGuVal = ad.draftBannerGu !== null ? ad.draftBannerGu : config.announcement.gu;
    const draftBannerEnVal = ad.draftBannerEn !== null ? ad.draftBannerEn : config.announcement.en;
    const draftBannerHiVal = ad.draftBannerHi !== null ? ad.draftBannerHi : config.announcement.hi;
    const draftFestElemsVal = ad.draftFestivalElements !== null ? ad.draftFestivalElements : (config.festivalElements !== false);

    return `
      <div class="flex min-h-screen flex-col bg-[#f6f3ea] text-[#143f34]">
        <header class="sticky top-0 z-30 border-b border-[#0d3128] bg-[#103e32] px-3.5 py-2.5 text-white md:px-6">
          <div class="flex items-center justify-between gap-3">
            <div class="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <button type="button" data-action="admin-open-drawer" aria-label="Open admin menu" class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20 lg:hidden">
                ${ICONS.menu}
              </button>
              <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-1">
                <img src="${CLINIC_ASSETS.logoLight}" alt="Sunshine Ayurveda" class="h-full w-full object-contain" />
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 text-xs text-[#e5cfa0]">
                  <span class="hidden truncate sm:inline">${escapeHtml(activeGroupObj.title)}</span>
                  <span class="hidden sm:inline" aria-hidden="true">›</span>
                  <span class="truncate font-semibold text-white">${escapeHtml(activeItemObj.label)}</span>
                </div>
                <p class="truncate text-[11px] text-[#cfe0d5]">Sunshine Ayurveda · ${escapeHtml(ad.user.email || '')}</p>
              </div>
            </div>
            <div class="flex shrink-0 items-center gap-2">
              <button type="button" data-action="admin-exit" class="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20">
                ${ICONS.arrowLeft}
                <span class="hidden sm:inline">Website</span>
              </button>
              <button type="button" data-action="admin-signout" class="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#a95512] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#8c440e]">
                ${ICONS.logOut}
                <span class="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        ${ad.mobileSidebarOpen ? `
          <div class="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation drawer">
            <div data-action="admin-close-drawer" class="fixed inset-0 bg-black/45 backdrop-blur-[1px]"></div>
            <aside class="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-[#dcd0b6] bg-[#faf7ef] shadow-xl">
              <div class="flex items-center justify-between border-b border-[#e5dac2] px-4 py-3">
                <div class="flex items-center gap-2">
                  <img src="${CLINIC_ASSETS.logoLight}" alt="" class="h-7 w-7 object-contain" />
                  <span class="font-display text-sm font-bold text-[#143f34]">Admin Menu</span>
                </div>
                <button type="button" data-action="admin-close-drawer" aria-label="Close admin menu" class="flex h-9 w-9 items-center justify-center rounded-lg text-[#4f675b] hover:bg-[#ebe3cf]">
                  ${ICONS.x}
                </button>
              </div>
              ${renderSidebarLinks(false)}
              <div class="border-t border-[#e5dac2] px-4 py-3 text-[11px] text-[#5a7165]">
                Signed in: <strong class="text-[#143f34]">${escapeHtml(ad.user.email || '')}</strong>
              </div>
            </aside>
          </div>
        ` : ''}

        <div class="flex flex-1 items-stretch">
          <aside class="hidden shrink-0 flex-col border-r border-[#e2d6bc] bg-[#faf7ef] transition-[width] duration-200 lg:flex ${ad.sidebarCollapsed ? 'w-[72px]' : 'w-[272px]'}">
            <div class="sticky top-[59px] flex max-h-[calc(100vh-59px)] flex-1 flex-col">
              <div class="flex items-center ${ad.sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'} border-b border-[#eae0ca] py-2.5">
                ${!ad.sidebarCollapsed ? '<span class="text-[11px] font-bold tracking-wide text-[#5a7165]">Navigation</span>' : ''}
                <button type="button" data-action="admin-toggle-collapse" aria-label="${ad.sidebarCollapsed ? 'Expand side toolbar' : 'Collapse side toolbar'}" title="${ad.sidebarCollapsed ? 'Expand side toolbar' : 'Collapse side toolbar'}" class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4f675b] hover:bg-[#ebe3cf] hover:text-[#143f34]">
                  ${ad.sidebarCollapsed ? ICONS.panelOpen : ICONS.panelClose}
                </button>
              </div>
              ${renderSidebarLinks(ad.sidebarCollapsed)}
            </div>
          </aside>

          <main class="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-7">
            <div class="w-full">
              ${ad.dataError ? `<div role="alert" class="mb-4 rounded-xl border border-[#e5c2b9] bg-[#fbece7] px-4 py-3 text-sm font-medium text-[#8f2d14]">${escapeHtml(ad.dataError)}</div>` : ''}

              ${activeNav === 'bookings' ? `
                <div class="space-y-4">
                  <div class="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                    <div class="rounded-xl border border-[#e3d9c3] bg-white p-4">
                      <p class="text-xs font-medium text-[#5a7165]">Total Bookings</p>
                      <p class="mt-1 font-display text-2xl font-bold text-[#143f34] tabular-nums">${totalCount}</p>
                    </div>
                    <div class="rounded-xl border border-[#b8dac3] bg-[#edf8f0] p-4">
                      <p class="text-xs font-medium text-[#155340]">Today's Appointments</p>
                      <p class="mt-1 font-display text-2xl font-bold text-[#155340] tabular-nums">${todayCount}</p>
                    </div>
                    <div class="rounded-xl border border-[#e3d9c3] bg-white p-4">
                      <p class="text-xs font-medium text-[#a95512]">Active / Confirmed</p>
                      <p class="mt-1 font-display text-2xl font-bold text-[#a95512] tabular-nums">${confirmedCount}</p>
                    </div>
                    <div class="rounded-xl border border-[#e3d9c3] bg-white p-4">
                      <p class="text-xs font-medium text-[#5a7165]">Completed Visits</p>
                      <p class="mt-1 font-display text-2xl font-bold text-[#143f34] tabular-nums">${completedCount}</p>
                    </div>
                  </div>
                  <div class="flex flex-col gap-3 rounded-2xl border border-[#e3d9c3] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div class="relative w-full lg:max-w-sm">
                      ${ICONS.search}
                      <input id="admin-search" type="search" value="${escapeHtml(ad.searchQuery)}" placeholder="Search ticket ref, patient name, phone..." class="min-h-[42px] w-full rounded-xl border border-[#d2ddd5] bg-[#fbfdf9] pl-10 pr-4 text-sm text-[#143f34] focus:border-[#155340] focus:outline-none" />
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                      ${['all', 'today', 'upcoming', 'custom'].map((m) => `
                        <button type="button" data-action="admin-set-date-mode" data-mode="${m}" class="min-h-[38px] rounded-lg border px-3 text-xs font-semibold capitalize transition-colors ${ad.dateFilterMode === m ? 'border-[#155340] bg-[#155340] text-white' : 'border-[#d2ddd5] bg-[#fbfdf9] text-[#355348] hover:border-[#155340]'}">
                          ${m === 'custom' ? 'Pick Date' : m}
                        </button>
                      `).join('')}
                      ${ad.dateFilterMode === 'custom' ? `<input id="admin-custom-date" type="date" value="${escapeHtml(ad.customDate)}" class="min-h-[38px] rounded-lg border border-[#d2ddd5] bg-white px-2.5 text-xs font-medium text-[#143f34]" />` : ''}
                      <select id="admin-status-filter" aria-label="Filter by status" class="min-h-[38px] rounded-lg border border-[#d2ddd5] bg-[#fbfdf9] px-3 text-xs font-semibold text-[#143f34]">
                        ${['all', 'confirmed', 'pending', 'completed', 'cancelled'].map((s) => `<option value="${s}" ${ad.statusFilter === s ? 'selected' : ''}>${s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join('')}
                      </select>
                    </div>
                  </div>

                  ${filtered.length === 0 ? `
                    <div class="rounded-2xl border border-[#e3d9c3] bg-white p-10 text-center">
                      ${ICONS.calEmpty}
                      <p class="mt-3 text-sm font-semibold text-[#143f34]">No bookings match the current filter.</p>
                      <p class="mt-1 text-xs text-[#5a7165]">New patient bookings submitted on the clinic website appear here automatically.</p>
                    </div>
                  ` : `
                    <div class="space-y-3">
                      ${filtered.map((apt) => {
                        const waReplyText = encodeURIComponent(`Namaste ${apt.name}, your appointment (${apt.refCode}) at Sunshine Ayurveda Clinic for ${formatDisplayDate(apt.date)} is confirmed.`);
                        const statusBadgeClass = apt.status === 'cancelled'
                          ? 'bg-[#fbece7] text-[#8f2d14]'
                          : apt.status === 'completed'
                            ? 'bg-[#edf2f7] text-[#2d4a3f]'
                            : 'bg-[#edf8f0] text-[#155340]';
                        return `
                          <article class="rounded-2xl border border-[#e3d9c3] bg-white p-4 sm:p-5">
                            <div class="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                              <div class="min-w-0 flex-1 space-y-2">
                                <div class="flex flex-wrap items-center gap-2">
                                  <span class="rounded-md bg-[#fbf8f0] px-2.5 py-1 text-xs font-bold text-[#a95512] tabular-nums border border-[#e5dac2]">${escapeHtml(apt.refCode)}</span>
                                  <span class="rounded-md px-2.5 py-1 text-xs font-semibold capitalize ${statusBadgeClass}">${escapeHtml(apt.status)}</span>
                                  <span class="text-xs font-semibold text-[#155340] tabular-nums">${escapeHtml(formatDisplayDate(apt.date))}</span>
                                  <span class="text-xs text-[#64786c]">(${getModeLabel(apt.mode, 'en')})</span>
                                </div>
                                <div class="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                                  <p class="font-bold text-[#143f34]">${escapeHtml(apt.name)}</p>
                                  <a href="tel:+91${escapeHtml(apt.phone)}" class="inline-flex items-center gap-1 font-semibold text-[#155340] tabular-nums hover:underline">
                                    ${ICONS.phoneSm} +91 ${escapeHtml(apt.phone)}
                                  </a>
                                  <a href="https://wa.me/91${escapeHtml(apt.phone)}?text=${waReplyText}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs font-semibold text-[#155340] underline underline-offset-4">
                                    ${ICONS.msgCircle} WhatsApp Patient
                                  </a>
                                </div>
                                <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#4f675b]">
                                  ${apt.doctorName ? `<span>Doctor: <strong class="text-[#143f34]">${escapeHtml(apt.doctorName)}</strong></span>` : ''}
                                  ${apt.topic ? `<span>Topic: <strong class="text-[#143f34]">${escapeHtml(apt.topic)}</strong></span>` : ''}
                                  <span>Reports: <strong class="text-[#143f34]">${apt.hasReports ? 'Yes' : 'No'}</strong></span>
                                  ${apt.doshaResult ? `<span>Dosha: <strong class="text-[#143f34]">${escapeHtml(apt.doshaResult)}</strong></span>` : ''}
                                </div>
                                ${apt.notes ? `<p class="rounded-lg bg-[#fbf8f0] px-3 py-2 text-xs text-[#355348]"><strong class="text-[#143f34]">Notes:</strong> ${escapeHtml(apt.notes)}</p>` : ''}
                              </div>

                              <div class="flex flex-wrap items-center gap-2 lg:shrink-0">
                                <select data-action="admin-apt-status" data-id="${escapeHtml(apt.id)}" ${ad.busyAptId === apt.id ? 'disabled' : ''} aria-label="Update status for ${escapeHtml(apt.refCode)}" class="min-h-[38px] rounded-lg border border-[#c9d4cb] bg-[#fbfdf9] px-3 text-xs font-semibold text-[#143f34]">
                                  ${['pending', 'confirmed', 'completed', 'cancelled'].map((st) => `<option value="${st}" ${apt.status === st ? 'selected' : ''}>${st.charAt(0).toUpperCase() + st.slice(1)}</option>`).join('')}
                                </select>
                                <button type="button" data-action="admin-download-pdf" data-id="${escapeHtml(apt.id)}" ${ad.pdfDownloadingId === apt.id ? 'disabled' : ''} class="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#d6ccb4] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2]">
                                  ${ICONS.fileDownSm} PDF
                                </button>
                                ${ad.confirmDeleteId === apt.id ? `
                                  <div class="flex items-center gap-1.5">
                                    <button type="button" data-action="admin-do-delete" data-id="${escapeHtml(apt.id)}" ${ad.busyAptId === apt.id ? 'disabled' : ''} class="min-h-[38px] rounded-lg bg-[#8f2d14] px-3 text-xs font-semibold text-white hover:bg-[#70220e]">Confirm Delete</button>
                                    <button type="button" data-action="admin-cancel-delete" class="min-h-[38px] rounded-lg border border-[#d2ddd5] px-2.5 text-xs font-semibold text-[#4f675b]">Keep</button>
                                  </div>
                                ` : `
                                  <button type="button" data-action="admin-confirm-delete" data-id="${escapeHtml(apt.id)}" aria-label="Delete booking" class="inline-flex min-h-[38px] items-center rounded-lg border border-[#e5c2b9] px-2.5 text-xs text-[#8f2d14] hover:bg-[#fbece7]">
                                    ${ICONS.trash}
                                  </button>
                                `}
                              </div>
                            </div>
                          </article>
                        `;
                      }).join('')}
                    </div>
                  `}
                </div>
              ` : activeNav === 'reviews' ? `
                <div class="grid grid-cols-1 gap-5 xl:grid-cols-[400px_minmax(0,1fr)] xl:items-start">
                  <form id="admin-add-review-form" class="space-y-4 rounded-2xl border border-[#d7cbb1] bg-white p-5 sm:p-6 xl:sticky xl:top-[76px]">
                    <div>
                      <h2 class="font-display text-xl font-bold text-[#143f34]">Add Patient Review</h2>
                      <p class="mt-1 text-xs text-[#5a7165]">Published reviews appear immediately on the public clinic website. Only admins can add reviews.</p>
                    </div>
                    <div class="space-y-3.5">
                      <label class="block text-sm font-medium text-[#143f34]">Patient Name
                        <input id="admin-review-author" name="author" type="text" required maxlength="50" value="${escapeHtml(ad.reviewAuthor)}" placeholder="e.g. Rameshbhai Patel" class="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm text-[#143f34] focus:border-[#155340] focus:outline-none" />
                      </label>
                      <div class="text-sm font-medium text-[#143f34]">
                        <span>Star Rating</span>
                        <div role="radiogroup" aria-label="Star rating" class="mt-1.5 flex min-h-[42px] w-fit items-center gap-1 rounded-xl border border-[#bdcec3] bg-[#fbfdf9] px-2.5">
                          ${[1, 2, 3, 4, 5].map((value) => `
                            <button type="button" data-action="admin-rev-star" data-star="${value}" role="radio" aria-checked="${ad.reviewStars === value}" aria-label="${value} star${value > 1 ? 's' : ''}" class="rounded-md p-1 transition-transform hover:scale-110">
                              ${value <= ad.reviewStars ? ICONS.starLgFill : ICONS.starLgEmpty}
                            </button>
                          `).join('')}
                          <span class="ml-1 text-xs font-bold text-[#a95512] tabular-nums">${ad.reviewStars}/5</span>
                        </div>
                      </div>
                    </div>
                    <label class="block text-sm font-medium text-[#143f34]">Review
                      <textarea id="admin-review-body" name="body" required rows="4" maxlength="700" placeholder="Write patient feedback here..." class="mt-1.5 w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 py-2.5 text-sm text-[#143f34] focus:border-[#155340] focus:outline-none">${escapeHtml(ad.reviewBody)}</textarea>
                    </label>
                    <div class="flex flex-wrap items-center gap-3">
                      <button type="submit" ${ad.reviewSaving ? 'disabled' : ''} class="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-5 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-60">
                        ${ICONS.plus}
                        <span>${ad.reviewSaving ? 'Publishing...' : 'Publish Review'}</span>
                      </button>
                      ${ad.reviewMsg ? `<span role="status" class="text-sm font-medium text-[#155340]">${escapeHtml(ad.reviewMsg)}</span>` : ''}
                      ${ad.reviewError ? `<span role="alert" class="text-sm font-medium text-[#8f2d14]">${escapeHtml(ad.reviewError)}</span>` : ''}
                    </div>
                  </form>

                  <div class="space-y-3">
                    ${ad.reviews.length === 0 ? `
                      <div class="rounded-2xl border border-[#e3d9c3] bg-white p-8 text-center text-sm text-[#5a7165]">No reviews added yet. Use the form above to publish a patient review.</div>
                    ` : ad.reviews.map((r) => `
                      <div class="rounded-2xl border border-[#e3d9c3] bg-white p-4 text-sm">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                          <span class="font-bold text-[#143f34]">
                            ${escapeHtml(r.author)} · ${'★'.repeat(r.stars)}
                            ${r.verifiedByClinic ? `<span class="ml-2 inline-flex items-center gap-1 rounded bg-[#edf8f0] px-2 py-0.5 text-[11px] font-semibold text-[#155340]">${ICONS.verifiedBadge} Verified</span>` : ''}
                          </span>
                          <div class="flex flex-wrap items-center gap-2">
                            <button type="button" data-action="admin-rev-toggle" data-id="${escapeHtml(r.id)}" class="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#cfc6b2] px-3 text-xs font-semibold hover:bg-[#f4efe2]">
                              ${r.approved ? `${ICONS.eyeOff} Hide` : `${ICONS.eye} Publish`}
                            </button>
                            <button type="button" data-action="admin-rev-verify" data-id="${escapeHtml(r.id)}" class="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#cfc6b2] px-3 text-xs font-semibold hover:bg-[#f4efe2]">
                              ${r.verifiedByClinic ? 'Unverify' : 'Verify'}
                            </button>
                            <button type="button" data-action="admin-rev-del" data-id="${escapeHtml(r.id)}" aria-label="Delete review" class="inline-flex min-h-[34px] items-center rounded-lg border border-[#e5c2b9] px-2.5 text-xs text-[#8f2d14] hover:bg-[#fbece7]">
                              ${ICONS.trash}
                            </button>
                          </div>
                        </div>
                        <p class="mt-2 text-[#435b50]">${escapeHtml(r.body)}</p>
                      </div>
                    `).join('')}
                  </div>
                </div>
              ` : ['layout', 'doctors', 'treatments', 'videos', 'gallery', 'faqs', 'compressor'].includes(activeNav) ? renderAdminContentSection(activeNav) : (activeNav === 'fees-banner' || activeNav === 'themes') ? `
                <form id="admin-settings-form" class="w-full space-y-5 rounded-2xl border border-[#e3d9c3] bg-white p-5 sm:p-6">
                  ${activeNav === 'fees-banner' ? `
                    <div class="space-y-4">
                      <div class="border-b border-[#ece5d5] pb-3">
                        <h2 class="font-display text-xl font-bold text-[#143f34]">Consultation Fee &amp; Top Banner</h2>
                        <p class="mt-0.5 text-xs text-[#5a7165]">Set live OPD consultation fees and manage the multi-language announcement strip at the top of the clinic page.</p>
                      </div>
                      <div class="grid grid-cols-1 gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
                        <div class="space-y-4 rounded-xl border border-[#ebe3cf] bg-[#fbf9f2] p-4">
                          <label class="block text-sm font-medium text-[#143f34]">Consultation Fee (₹)
                            <input name="fee" type="number" min="0" max="50000" value="${escapeHtml(draftFeeVal)}" class="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm tabular-nums" />
                          </label>
                          <label class="flex cursor-pointer items-start gap-2.5 text-sm font-medium text-[#143f34]">
                            <input name="announcementEnabled" type="checkbox" ${draftBannerOnVal ? 'checked' : ''} class="mt-0.5 h-4 w-4 accent-[#155340]" />
                            <span>Show clinic announcement banner on public website</span>
                          </label>
                        </div>
                        <div class="space-y-3.5">
                          <label class="block text-sm font-medium text-[#143f34]">Announcement (Gujarati)
                            <input name="bannerGu" type="text" maxlength="300" value="${escapeHtml(draftBannerGuVal)}" class="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm" />
                          </label>
                          <label class="block text-sm font-medium text-[#143f34]">Announcement (English)
                            <input name="bannerEn" type="text" maxlength="300" value="${escapeHtml(draftBannerEnVal)}" class="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm" />
                          </label>
                          <label class="block text-sm font-medium text-[#143f34]">Announcement (Hindi)
                            <input name="bannerHi" type="text" maxlength="300" value="${escapeHtml(draftBannerHiVal)}" class="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm" />
                          </label>
                        </div>
                      </div>
                    </div>
                  ` : `
                    <div>
                      <div>
                        <h2 class="font-display text-xl font-bold text-[#143f34]">Festival &amp; Custom Reference Theme</h2>
                        <p class="mt-0.5 text-xs text-[#5a7165]">Choose a festival preset or upload a reference image/palette to style the public website automatically.</p>
                      </div>
                      <div class="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                        ${FESTIVAL_THEMES.map((themeOption) => {
                          const selectedThemeId = ad.draftFestivalTheme || config.festivalTheme || 'default';
                          const checked = selectedThemeId === themeOption.id;
                          return `
                            <label class="relative cursor-pointer">
                              <input type="radio" name="festivalTheme" value="${themeOption.id}" ${checked ? 'checked' : ''} class="peer sr-only" />
                              <span class="flex items-center gap-3 rounded-xl border border-[#dfd5be] bg-[#fffdf8] p-3 transition-all hover:border-[#b7c8bc] hover:bg-white peer-checked:border-[#155340] peer-checked:bg-[#eef7f1] peer-checked:ring-2 peer-checked:ring-[#155340]/20">
                                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/10 text-white shadow-xs" style="background: linear-gradient(135deg, ${themeOption.swatchTop} 55%, ${themeOption.swatchBottom} 100%);">
                                  ${renderFestivalMotif(themeOption.id, 'h-4 w-4')}
                                </span>
                                <span class="min-w-0 flex-1">
                                  <span class="block truncate text-xs font-bold text-[#143f34]">${escapeHtml(themeOption.label.en)}</span>
                                  <span class="block truncate text-[11px] text-[#5a7165]">${escapeHtml(themeOption.label.gu)}</span>
                                </span>
                              </span>
                            </label>
                          `;
                        }).join('')}
                      </div>
                      ${(ad.draftFestivalTheme || config.festivalTheme || 'default') === 'custom'
                        ? renderCustomThemeBuilder(ad.draftCustomTheme || config.customTheme || DEFAULT_CUSTOM_THEME, 'admin', ad.customPaletteInput, ad.refImgMsg)
                        : ''}
                      <label class="mt-3 flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#dfd5be] bg-[#fffdf8] px-3.5 py-2.5 text-xs font-semibold text-[#143f34] sm:text-sm">
                        <input name="festivalElements" type="checkbox" ${draftFestElemsVal ? 'checked' : ''} class="h-4 w-4 accent-[#155340]" />
                        Show festive decorative elements (garlands, motifs &amp; floating accents)
                      </label>
                      ${(() => {
                        const previewId = ad.draftFestivalTheme || config.festivalTheme || 'default';
                        const previewCt = ad.draftCustomTheme || config.customTheme || DEFAULT_CUSTOM_THEME;
                        const meta = getFestivalTheme(previewId, previewCt);
                        if (meta.id === 'default') return '';
                        return `
                          <div class="mt-3 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium" style="background-color: ${meta.bannerBg}; color: ${meta.bannerText};">
                            ${renderFestivalMotif(previewId === 'custom' ? previewCt.motifStyle : previewId, 'h-4 w-4 shrink-0')}
                            <span>${escapeHtml(meta.greeting.gu)}</span>
                          </div>
                        `;
                      })()}
                    </div>
                  `}
                  <div class="flex flex-wrap items-center gap-4 border-t border-[#ece5d5] pt-4">
                    <button type="submit" class="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-5 text-sm font-semibold text-white hover:bg-[#103e32]">
                      ${ICONS.checkWhite} Save Changes
                    </button>
                    ${ad.settingsSavedMsg ? `<span class="text-sm font-medium text-[#155340]">${escapeHtml(ad.settingsSavedMsg)}</span>` : ''}
                  </div>
                </form>
              ` : activeNav === 'admins' && ad.isOwner ? `
                <div class="w-full space-y-5 rounded-2xl border border-[#e3d9c3] bg-white p-5 sm:p-6">
                  <div class="flex items-center gap-2 border-b border-[#ece5d5] pb-3">
                    ${ICONS.users}
                    <div>
                      <h2 class="font-display text-xl font-bold text-[#143f34]">Authorized Admin Accounts</h2>
                      <p class="text-xs text-[#5a7165]">Manage clinic staff emails who are allowed to access this portal.</p>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 gap-5 xl:grid-cols-2 xl:items-start">
                    <div class="space-y-4">
                      <div class="rounded-xl border border-[#b8dac3] bg-[#edf8f0] p-3.5 text-sm">
                        <p class="font-bold text-[#143f34]">${escapeHtml(primaryAdminEmail)}</p>
                        <p class="text-xs text-[#2c5243]">Primary Clinic Owner (Permanent Access)</p>
                      </div>
                      <form id="admin-add-email-form" class="flex flex-col gap-2.5 sm:flex-row">
                        <input id="admin-new-email-input" name="email" type="email" required maxlength="120" value="${escapeHtml(ad.newAdminEmail)}" placeholder="Add staff Gmail (e.g. doctor@gmail.com)" class="min-h-[42px] flex-1 rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm" />
                        <button type="submit" class="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#155340] px-4 text-sm font-semibold text-white hover:bg-[#103e32]">
                          ${ICONS.plus} Authorize Email
                        </button>
                      </form>
                      ${ad.adminMsg ? `<p class="text-xs font-medium text-[#155340]">${escapeHtml(ad.adminMsg)}</p>` : ''}
                    </div>
                    <div class="space-y-2 rounded-xl border border-[#ece5d5] bg-[#fcfaf4] p-4">
                      <p class="text-xs font-bold text-[#143f34]">Authorized Staff Accounts (${ad.adminEmails.length})</p>
                      ${ad.adminEmails.length > 0 ? `
                        <div class="space-y-2">
                          ${ad.adminEmails.map((entry) => `
                            <div class="flex items-center justify-between gap-3 rounded-xl border border-[#e3d9c3] bg-white px-4 py-2.5 text-sm">
                              <div class="min-w-0">
                                <p class="truncate font-semibold text-[#143f34]">${escapeHtml(entry.email)}</p>
                                <p class="truncate text-xs text-[#5a7165]">Added by ${escapeHtml(entry.addedBy)}</p>
                              </div>
                              <button type="button" data-action="admin-revoke-email" data-email="${escapeHtml(entry.email)}" class="shrink-0 text-xs font-semibold text-[#8f2d14] hover:underline">Revoke</button>
                            </div>
                          `).join('')}
                        </div>
                      ` : '<p class="text-xs text-[#5a7165]">No additional staff emails added yet. Add a Gmail address to grant access.</p>'}
                    </div>
                  </div>
                </div>
              ` : ''}
            </div>
          </main>
        </div>
      </div>
    `;
  }

  function renderSafeSnapshotBar(opts) {
    const {
      title, hasCustomOverride, hasBackup, saving, statusMsg, errorMsg,
      saveBackupAction, exportAction, importInputId, restoreBackupAction,
      confirmReset, confirmResetAction, doResetAction, cancelResetAction,
    } = opts;
    return `
      <div class="rounded-2xl border border-[#c7dec9] bg-[#f1faf3] p-4 sm:p-5">
        <div class="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h3 class="font-display text-lg font-bold text-[#143f34]">${escapeHtml(title)}</h3>
            <p class="mt-1 text-xs leading-relaxed text-[#355348]">
              Original default data stays separate and untouched. Currently live:
              <strong class="text-[#103e32]">${hasCustomOverride ? 'Custom Edited Data' : 'Original Default Data'}</strong>.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button type="button" data-action="${saveBackupAction}" ${saving ? 'disabled' : ''} class="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#155340] bg-white px-3 text-xs font-semibold text-[#155340] hover:bg-[#e7f4ea] disabled:opacity-60">Save Backup</button>
            <button type="button" data-action="${exportAction}" class="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2]">Download JSON</button>
            <label class="inline-flex min-h-[36px] whitespace-nowrap cursor-pointer items-center gap-1.5 rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2]">
              Import JSON
              <input id="${importInputId}" type="file" accept="application/json,.json" class="sr-only" />
            </label>
            ${hasBackup ? `
              <button type="button" data-action="${restoreBackupAction}" ${saving ? 'disabled' : ''} class="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#a95512] bg-white px-3 text-xs font-semibold text-[#8c440e] hover:bg-[#fdf5ec] disabled:opacity-60">Restore Backup</button>
            ` : ''}
            ${!confirmReset ? `
              <button type="button" data-action="${confirmResetAction}" ${saving ? 'disabled' : ''} class="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#e3c8c2] bg-white px-3 text-xs font-semibold text-[#8f2d14] hover:bg-[#fbece7] disabled:opacity-60">Restore Original Default</button>
            ` : ''}
          </div>
        </div>
        ${confirmReset ? `
          <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-[#d6ead9] pt-3">
            <span class="text-xs font-semibold text-[#8f2d14]">Auto-backup current data &amp; restore original defaults?</span>
            <button type="button" data-action="${doResetAction}" ${saving ? 'disabled' : ''} class="inline-flex min-h-[36px] items-center rounded-lg bg-[#8f2d14] px-3 text-xs font-semibold text-white hover:bg-[#70220e] disabled:opacity-60">Yes, Restore Default</button>
            <button type="button" data-action="${cancelResetAction}" class="inline-flex min-h-[36px] items-center rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#4f675b]">Cancel</button>
          </div>
        ` : ''}
        ${statusMsg ? `<p role="status" class="mt-2.5 text-xs font-semibold text-[#155340]">${escapeHtml(statusMsg)}</p>` : ''}
        ${errorMsg ? `<p role="alert" class="mt-2.5 text-xs font-semibold text-[#8f2d14]">${escapeHtml(errorMsg)}</p>` : ''}
      </div>
    `;
  }

  function renderAdminDoctorsSubTab() {
    const ad = state.admin;
    const draft = sanitizeTeamContent(ad.doctorsDraft || state.teamContent, false);
    const editLang = ad.doctorsEditLang || 'gu';
    return `
      <div class="space-y-5">
        ${renderSafeSnapshotBar({
          title: 'Doctors & Founders — Safe Backup & Default Snapshot',
          hasCustomOverride: state.hasCustomTeamOverride,
          hasBackup: ad.doctorsHasBackup,
          saving: ad.doctorsSaving,
          statusMsg: ad.doctorsStatus,
          errorMsg: ad.doctorsError,
          saveBackupAction: 'doctors-save-backup',
          exportAction: 'doctors-export-json',
          importInputId: 'doctors-import-json-input',
          restoreBackupAction: 'doctors-restore-backup',
          confirmReset: ad.doctorsConfirmResetAll,
          confirmResetAction: 'doctors-confirm-reset-all',
          doResetAction: 'doctors-do-reset-all',
          cancelResetAction: 'doctors-cancel-reset-all',
        })}
        <form id="admin-doctors-form" class="space-y-5">
          <div class="space-y-3 rounded-2xl border border-[#e3d9c3] bg-white p-5">
            <h4 class="font-display text-base font-bold text-[#143f34]">Founders Strip</h4>
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label class="block text-xs font-semibold text-[#143f34]">Founder 1 Name
                <input data-founder="0" type="text" maxlength="80" value="${escapeHtml(draft.founders[0] || '')}" class="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal" />
              </label>
              <label class="block text-xs font-semibold text-[#143f34]">Founder 2 Name
                <input data-founder="1" type="text" maxlength="80" value="${escapeHtml(draft.founders[1] || '')}" class="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal" />
              </label>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="inline-flex rounded-lg border border-[#dfd5be] bg-[#fbf8f0] p-0.5">
              ${[{ id: 'gu', label: 'ગુજરાતી' }, { id: 'en', label: 'EN' }, { id: 'hi', label: 'हिंदी' }].map((l) => `
                <button type="button" data-action="doctors-set-lang" data-lang="${l.id}" class="min-h-[30px] rounded-md px-2.5 text-xs font-semibold ${editLang === l.id ? 'bg-[#103e32] text-white' : 'text-[#4c6256]'}">${l.label}</button>
              `).join('')}
            </div>
            <button type="button" data-action="doctors-add" class="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#155340] px-3.5 text-xs font-semibold text-white hover:bg-[#103e32]">+ Add Doctor</button>
          </div>

          <div class="space-y-4">
            ${draft.doctors.map((doc, idx) => `
              <div class="space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
                  <div class="flex items-center gap-3">
                    <img src="${escapeHtml(resolveDoctorPhoto(doc.teamPhoto, doc.id))}" alt="${escapeHtml(doc.displayName)}" class="h-12 w-12 rounded-xl border border-[#e3d9c3] object-cover object-top bg-[#f3f0e8]" />
                    <div>
                      <p class="font-display text-base font-bold text-[#143f34]">${idx + 1}. ${escapeHtml(doc.displayName)}</p>
                      <p class="text-[11px] text-[#5a7165]">${escapeHtml(doc.degree)}${doc.registration ? ` · ${escapeHtml(doc.registration)}` : ''}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <button type="button" data-action="doctors-move" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-xs font-bold text-[#143f34] disabled:opacity-40">↑</button>
                    <button type="button" data-action="doctors-move" data-idx="${idx}" data-dir="1" ${idx === draft.doctors.length - 1 ? 'disabled' : ''} class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-xs font-bold text-[#143f34] disabled:opacity-40">↓</button>
                    ${draft.doctors.length > 1 ? `<button type="button" data-action="doctors-remove" data-idx="${idx}" class="inline-flex h-8 items-center rounded-lg border border-[#e3c8c2] bg-white px-2.5 text-xs font-semibold text-[#8f2d14] hover:bg-[#fbece7]">Remove</button>` : ''}
                  </div>
                </div>
                <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label class="block text-xs font-semibold text-[#143f34]">Display Name
                    <input data-doc-idx="${idx}" data-doc-field="displayName" type="text" maxlength="80" value="${escapeHtml(doc.displayName)}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal" />
                  </label>
                  <label class="block text-xs font-semibold text-[#143f34]">Localized Name (${editLang.toUpperCase()})
                    <input data-doc-idx="${idx}" data-doc-loc="name" type="text" maxlength="80" value="${escapeHtml((doc.name && doc.name[editLang]) || '')}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal" />
                  </label>
                  <label class="block text-xs font-semibold text-[#143f34]">First Name (Card Heading)
                    <input data-doc-idx="${idx}" data-doc-field="firstName" type="text" maxlength="50" value="${escapeHtml(doc.firstName)}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal" />
                  </label>
                  <label class="block text-xs font-semibold text-[#143f34]">Last Name (Italic)
                    <input data-doc-idx="${idx}" data-doc-field="lastName" type="text" maxlength="50" value="${escapeHtml(doc.lastName || '')}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal" />
                  </label>
                  <label class="block text-xs font-semibold text-[#143f34]">Degree (e.g. BAMS, MD)
                    <input data-doc-idx="${idx}" data-doc-field="degree" type="text" maxlength="60" value="${escapeHtml(doc.degree)}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal" />
                  </label>
                  <label class="block text-xs font-semibold text-[#143f34]">Registration No.
                    <input data-doc-idx="${idx}" data-doc-field="registration" type="text" maxlength="60" value="${escapeHtml(doc.registration || '')}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal" />
                  </label>
                  <label class="block text-xs font-semibold text-[#143f34] sm:col-span-2">Specialty (${editLang.toUpperCase()})
                    <input data-doc-idx="${idx}" data-doc-loc="specialty" type="text" maxlength="160" value="${escapeHtml((doc.specialty && doc.specialty[editLang]) || '')}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal" />
                  </label>
                  <label class="block text-xs font-semibold text-[#143f34]">Experience (${editLang.toUpperCase()})
                    <input data-doc-idx="${idx}" data-doc-loc="experience" type="text" maxlength="120" value="${escapeHtml((doc.experience && doc.experience[editLang]) || '')}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal" />
                  </label>
                  <label class="block text-xs font-semibold text-[#143f34]">Languages (${editLang.toUpperCase()})
                    <input data-doc-idx="${idx}" data-doc-loc="languages" type="text" maxlength="120" value="${escapeHtml((doc.languages && doc.languages[editLang]) || '')}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal" />
                  </label>
                  <label class="block text-xs font-semibold text-[#143f34] sm:col-span-2">Bio (${editLang.toUpperCase()})
                    <textarea data-doc-idx="${idx}" data-doc-loc="bio" rows="2" maxlength="360" class="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-sm font-normal">${escapeHtml((doc.bio && doc.bio[editLang]) || '')}</textarea>
                  </label>
                  <div class="sm:col-span-2 flex flex-wrap items-center gap-2 rounded-xl border border-[#e3d9c3] bg-[#fbf8f0] p-3">
                    <label class="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#155340] bg-white px-3 text-xs font-semibold text-[#155340] hover:bg-[#e7f4ea]">
                      Upload Portrait
                      <input type="file" accept="image/jpeg,image/png,image/webp" data-doc-photo-file="${idx}" class="sr-only" />
                    </label>
                    <input data-doc-idx="${idx}" data-doc-field="teamPhoto" type="text" placeholder="Or paste https:// image URL" value="${/^data:/i.test(String(doc.teamPhoto || '')) ? '' : escapeHtml(doc.teamPhoto || '')}" class="min-h-[34px] flex-1 min-w-[180px] rounded-lg border border-[#bdcec3] bg-white px-3 text-xs" />
                    <button type="button" data-action="doctors-reset-photo" data-idx="${idx}" class="inline-flex min-h-[34px] items-center rounded-lg border border-[#cfc6b2] bg-white px-2.5 text-xs font-semibold text-[#4f675b]">Default Photo</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <button type="submit" ${ad.doctorsSaving ? 'disabled' : ''} class="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-6 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-60">
              ${ICONS.checkWhite} ${ad.doctorsSaving ? 'Saving...' : 'Save Doctors & Founders'}
            </button>
            <span class="text-xs text-[#5a7165]">Updates Team section and Booking dropdown live.</span>
          </div>
        </form>
      </div>
    `;
  }

  function renderAdminGallerySubTab() {
    const ad = state.admin;
    const settings = sanitizeGallerySettings(ad.galleryDraft || state.gallerySettings);
    const hiddenSet = new Set(settings.hiddenDefaultIds || []);
    const customItems = Array.isArray(state.customGalleryItems) ? state.customGalleryItems : [];
    const customIds = new Set(customItems.map((c) => c.id));
    const allById = new Map();
    INITIAL_GALLERY.forEach((p) => {
      const ov = settings.overrides[p.id];
      allById.set(p.id, {
        ...p,
        title: (ov && ov.title) ? ov.title : p.title,
        caption: (ov && ov.caption) ? ov.caption : p.caption,
        isDefault: true,
        hidden: hiddenSet.has(p.id),
      });
    });
    customItems.forEach((c) => {
      const ed = ad.galleryCustomEdits && ad.galleryCustomEdits[c.id];
      allById.set(c.id, {
        ...c,
        title: ed && typeof ed.title === 'string' ? ed.title : c.title,
        caption: ed && typeof ed.caption === 'string' ? ed.caption : c.caption,
        isDefault: false,
        hidden: false,
      });
    });
    const ordered = [];
    const seen = new Set();
    (settings.order || []).forEach((id) => {
      const p = allById.get(id);
      if (p && !seen.has(id)) { ordered.push(p); seen.add(id); }
    });
    allById.forEach((p, id) => {
      if (!seen.has(id)) ordered.push(p);
    });

    return `
      <div class="space-y-5">
        ${renderSafeSnapshotBar({
          title: 'Photo Gallery — Safe Backup & Default Snapshot',
          hasCustomOverride: state.hasCustomGalleryOverride || customItems.length > 0,
          hasBackup: ad.galleryHasBackup,
          saving: ad.gallerySaving,
          statusMsg: ad.galleryStatus,
          errorMsg: ad.galleryError,
          saveBackupAction: 'gallery-save-backup',
          exportAction: 'gallery-export-json',
          importInputId: 'gallery-import-json-input',
          restoreBackupAction: 'gallery-restore-backup',
          confirmReset: ad.galleryConfirmResetAll,
          confirmResetAction: 'gallery-confirm-reset-all',
          doResetAction: 'gallery-do-reset-all',
          cancelResetAction: 'gallery-cancel-reset-all',
        })}

        <div class="space-y-3 rounded-2xl border border-[#e3d9c3] bg-white p-5">
          <h4 class="font-display text-base font-bold text-[#143f34]">Add New Gallery Photo</h4>
          <p class="text-xs text-[#5a7165]">Upload a photo (auto-compressed) or add an HTTPS image URL. Original 9 default photos always stay untouched.</p>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label class="block text-xs font-semibold text-[#143f34]">Photo Title
              <input id="gal-new-title" type="text" maxlength="120" value="${escapeHtml(ad.galleryNewTitle || '')}" placeholder="e.g. Clinic Seminar" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal" />
            </label>
            <label class="block text-xs font-semibold text-[#143f34]">Caption (optional)
              <input id="gal-new-caption" type="text" maxlength="240" value="${escapeHtml(ad.galleryNewCaption || '')}" placeholder="Short photo description" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal" />
            </label>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <label class="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#155340] px-4 text-xs font-semibold text-white hover:bg-[#103e32]">
              Upload Photo File
              <input id="gal-new-upload-file" type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" />
            </label>
            <span class="text-xs text-[#5a7165]">or</span>
            <input id="gal-new-url" type="url" maxlength="500" value="${escapeHtml(ad.galleryNewUrl || '')}" placeholder="https://example.com/photo.jpg" class="min-h-[38px] flex-1 min-w-[200px] rounded-xl border border-[#bdcec3] px-3 text-xs" />
            <button type="button" data-action="gallery-add-url" ${ad.gallerySaving ? 'disabled' : ''} class="inline-flex min-h-[38px] items-center rounded-xl border border-[#155340] bg-white px-3.5 text-xs font-semibold text-[#155340] hover:bg-[#e7f4ea] disabled:opacity-60">Add URL Photo</button>
          </div>
        </div>

        <form id="admin-gallery-form" class="space-y-4">
          <div class="space-y-2.5 rounded-2xl border border-[#e3d9c3] bg-white p-5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
              <div>
                <h4 class="font-display text-base font-bold text-[#143f34]">All Photos (${ordered.length})</h4>
                <p class="text-xs text-[#5a7165]">Reorder with ↑/↓, edit title/caption, hide defaults safely, or delete custom uploads.</p>
              </div>
              <button type="submit" ${ad.gallerySaving ? 'disabled' : ''} class="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#155340] px-4 text-xs font-semibold text-white hover:bg-[#103e32] disabled:opacity-60">
                ${ICONS.checkWhite} ${ad.gallerySaving ? 'Saving...' : 'Save Gallery Order & Labels'}
              </button>
            </div>
            <div class="space-y-2.5">
              ${ordered.map((p, idx) => `
                <div class="flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center ${p.hidden ? 'border-[#e5c2b9] bg-[#fdf5f3] opacity-75' : 'border-[#d8dfd9] bg-[#fbfdf9]'}">
                  <img src="${escapeHtml(p.src)}" alt="${escapeHtml(p.title)}" class="h-16 w-16 shrink-0 rounded-lg border border-[#e3d9c3] object-cover bg-[#f3efe5]" />
                  <div class="min-w-0 flex-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input data-gal-id="${escapeHtml(p.id)}" data-gal-default="${p.isDefault ? '1' : '0'}" data-gal-field="title" type="text" maxlength="120" value="${escapeHtml(p.title)}" placeholder="Title" class="min-h-[36px] rounded-lg border border-[#bdcec3] bg-white px-2.5 text-xs font-semibold text-[#143f34]" />
                    <input data-gal-id="${escapeHtml(p.id)}" data-gal-default="${p.isDefault ? '1' : '0'}" data-gal-field="caption" type="text" maxlength="240" value="${escapeHtml(p.caption || '')}" placeholder="Caption" class="min-h-[36px] rounded-lg border border-[#bdcec3] bg-white px-2.5 text-xs text-[#4f675b]" />
                    <p class="sm:col-span-2 text-[10px] font-semibold uppercase tracking-wide ${p.isDefault ? 'text-[#155340]' : 'text-[#924811]'}">${p.isDefault ? 'Default Photo' : 'Custom Upload'}${p.hidden ? ' · Hidden' : ''}</p>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <button type="button" data-action="gallery-move" data-id="${escapeHtml(p.id)}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-xs font-bold text-[#143f34] disabled:opacity-40">↑</button>
                    <button type="button" data-action="gallery-move" data-id="${escapeHtml(p.id)}" data-dir="1" ${idx === ordered.length - 1 ? 'disabled' : ''} class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-xs font-bold text-[#143f34] disabled:opacity-40">↓</button>
                    ${p.isDefault ? `
                      <button type="button" data-action="gallery-toggle-hide" data-id="${escapeHtml(p.id)}" class="inline-flex min-h-[32px] items-center rounded-lg px-2.5 text-xs font-semibold ${p.hidden ? 'bg-[#155340] text-white' : 'bg-[#8f2d14] text-white'}">${p.hidden ? 'Show' : 'Hide'}</button>
                    ` : (customIds.has(p.id) && ad.galleryConfirmDeleteId === p.id ? `
                      <button type="button" data-action="gallery-do-delete" data-id="${escapeHtml(p.id)}" class="inline-flex min-h-[32px] items-center rounded-lg bg-[#8f2d14] px-2.5 text-xs font-semibold text-white">Confirm</button>
                      <button type="button" data-action="gallery-cancel-delete" class="inline-flex min-h-[32px] items-center rounded-lg border border-[#cfc6b2] bg-white px-2 text-xs font-semibold text-[#4f675b]">No</button>
                    ` : `
                      <button type="button" data-action="gallery-confirm-delete" data-id="${escapeHtml(p.id)}" class="inline-flex min-h-[32px] items-center rounded-lg border border-[#e3c8c2] bg-white px-2.5 text-xs font-semibold text-[#8f2d14] hover:bg-[#fbece7]">Delete</button>
                    `)}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </form>
      </div>
    `;
  }

  function renderAdminFaqsSubTab() {
    const ad = state.admin;
    const items = sanitizeFaqs(ad.faqsDraft || state.faqs);
    const editLang = ad.faqsEditLang || 'gu';
    return `
      <div class="space-y-5">
        ${renderSafeSnapshotBar({
          title: 'FAQs — Safe Backup & Default Snapshot',
          hasCustomOverride: state.hasCustomFaqsOverride,
          hasBackup: ad.faqsHasBackup,
          saving: ad.faqsSaving,
          statusMsg: ad.faqsStatus,
          errorMsg: ad.faqsError,
          saveBackupAction: 'faqs-save-backup',
          exportAction: 'faqs-export-json',
          importInputId: 'faqs-import-json-input',
          restoreBackupAction: 'faqs-restore-backup',
          confirmReset: ad.faqsConfirmResetAll,
          confirmResetAction: 'faqs-confirm-reset-all',
          doResetAction: 'faqs-do-reset-all',
          cancelResetAction: 'faqs-cancel-reset-all',
        })}
        <form id="admin-faqs-form" class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="inline-flex rounded-lg border border-[#dfd5be] bg-[#fbf8f0] p-0.5">
              ${[{ id: 'gu', label: 'ગુજરાતી' }, { id: 'en', label: 'EN' }, { id: 'hi', label: 'हिंदी' }].map((l) => `
                <button type="button" data-action="faqs-set-lang" data-lang="${l.id}" class="min-h-[30px] rounded-md px-2.5 text-xs font-semibold ${editLang === l.id ? 'bg-[#103e32] text-white' : 'text-[#4c6256]'}">${l.label}</button>
              `).join('')}
            </div>
            <button type="button" data-action="faqs-add" class="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#155340] px-3.5 text-xs font-semibold text-white hover:bg-[#103e32]">+ Add FAQ</button>
          </div>
          <div class="space-y-3">
            ${items.length === 0 ? `<div class="rounded-2xl border border-[#e3d9c3] bg-white p-6 text-center text-sm text-[#5a7165]">No FAQs yet. Click "+ Add FAQ" or restore original defaults.</div>` : ''}
            ${items.map((item, idx) => `
              <div class="space-y-3 rounded-2xl border border-[#e3d9c3] bg-white p-4">
                <div class="flex items-center justify-between gap-2 border-b border-[#ece5d5] pb-2">
                  <span class="text-xs font-bold text-[#143f34]">FAQ #${idx + 1}</span>
                  <div class="flex items-center gap-1.5">
                    <button type="button" data-action="faqs-move" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-xs font-bold text-[#143f34] disabled:opacity-40">↑</button>
                    <button type="button" data-action="faqs-move" data-idx="${idx}" data-dir="1" ${idx === items.length - 1 ? 'disabled' : ''} class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-xs font-bold text-[#143f34] disabled:opacity-40">↓</button>
                    <button type="button" data-action="faqs-remove" data-idx="${idx}" class="inline-flex h-8 items-center rounded-lg border border-[#e3c8c2] bg-white px-2.5 text-xs font-semibold text-[#8f2d14] hover:bg-[#fbece7]">Delete</button>
                  </div>
                </div>
                <label class="block text-xs font-semibold text-[#143f34]">Question (${editLang.toUpperCase()})
                  <input data-faq-idx="${idx}" data-faq-field="question" type="text" maxlength="200" value="${escapeHtml(item.question[editLang])}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal" />
                </label>
                <label class="block text-xs font-semibold text-[#143f34]">Answer (${editLang.toUpperCase()})
                  <textarea data-faq-idx="${idx}" data-faq-field="answer" rows="2" maxlength="700" class="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-sm font-normal">${escapeHtml(item.answer[editLang])}</textarea>
                </label>
              </div>
            `).join('')}
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <button type="submit" ${ad.faqsSaving ? 'disabled' : ''} class="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-6 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-60">
              ${ICONS.checkWhite} ${ad.faqsSaving ? 'Saving...' : 'Save FAQs'}
            </button>
            <span class="text-xs text-[#5a7165]">Original default FAQs stay untouched.</span>
          </div>
        </form>
      </div>
    `;
  }

  function _p3LinesToLocArray(existing, text, editLang) {
    const lines = String(text || '').split('\n');
    const next = [];
    for (let i = 0; i < lines.length; i++) {
      const val = lines[i].trim();
      if (!val) continue;
      const prev = (existing && existing[i]) || { gu: '', en: '', hi: '' };
      next.push({
        gu: editLang === 'gu' ? val : prev.gu || val,
        en: editLang === 'en' ? val : prev.en || val,
        hi: editLang === 'hi' ? val : prev.hi || val,
      });
    }
    return next;
  }

  function renderAdminTreatmentsSubTab() {
    const ad = state.admin;
    const items = sanitizeTreatments(ad.treatmentsDraft || state.treatments, false);
    const editLang = ad.treatmentsEditLang || 'gu';
    const expandedId = ad.treatmentsExpandedId || (items[0] ? items[0].id : null);
    const categories = [
      { id: 'core', label: 'Core Care' },
      { id: 'digestive', label: 'Digestive' },
      { id: 'lifestyle', label: 'Lifestyle' },
      { id: 'women', label: "Women's Health" },
      { id: 'pain', label: 'Pain & Joints' },
    ];
    return `
      <div class="space-y-5">
        ${renderSafeSnapshotBar({
          title: 'Treatments — Safe Backup & Default Snapshot',
          hasCustomOverride: state.hasCustomTreatmentsOverride,
          hasBackup: ad.treatmentsHasBackup,
          saving: ad.treatmentsSaving,
          statusMsg: ad.treatmentsStatus,
          errorMsg: ad.treatmentsError,
          saveBackupAction: 'tr-save-backup',
          exportAction: 'tr-export-json',
          importInputId: 'treatments-import-json-input',
          restoreBackupAction: 'tr-restore-backup',
          confirmReset: ad.treatmentsConfirmResetAll,
          confirmResetAction: 'tr-confirm-reset-all',
          doResetAction: 'tr-do-reset-all',
          cancelResetAction: 'tr-cancel-reset-all',
        })}
        <form id="admin-treatments-form" class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="inline-flex rounded-lg border border-[#dfd5be] bg-[#fbf8f0] p-0.5">
              ${[{ id: 'gu', label: 'ગુજરાતી' }, { id: 'en', label: 'EN' }, { id: 'hi', label: 'हिंदी' }].map((l) => `
                <button type="button" data-action="tr-set-lang" data-lang="${l.id}" class="min-h-[30px] rounded-md px-2.5 text-xs font-semibold ${editLang === l.id ? 'bg-[#103e32] text-white' : 'text-[#4c6256]'}">${l.label}</button>
              `).join('')}
            </div>
            <button type="button" data-action="tr-add" class="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#155340] px-3.5 text-xs font-semibold text-white hover:bg-[#103e32]">+ Add Treatment</button>
          </div>
          <div class="space-y-3">
            ${items.map((item, idx) => {
              const isOpen = expandedId === item.id;
              const previewImg = item.image ? resolveTreatmentImage(item.image, item.id) : '';
              const spriteIdx = typeof item.spriteIndex === 'number' ? item.spriteIndex : 0;
              return `
                <div class="overflow-hidden rounded-2xl border border-[#e3d9c3] bg-white">
                  <div class="flex flex-wrap items-center justify-between gap-2 bg-[#fbf8f0] px-4 py-3">
                    <button type="button" data-action="tr-toggle" data-id="${escapeHtml(item.id)}" class="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                      <span class="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#e3d9c3] bg-[#fff7eb]">
                        ${previewImg
                          ? `<img src="${escapeHtml(previewImg)}" alt="" class="h-full w-full object-cover" />`
                          : `<span class="treatment-sprite block h-full w-full" style="background-image:url(${CLINIC_ASSETS.careSprite});background-position:${(spriteIdx % 3) * 50}% ${Math.floor(spriteIdx / 3) * 100}%;"></span>`}
                      </span>
                      <span class="min-w-0 flex-1">
                        <span class="block truncate text-sm font-bold text-[#143f34]">${escapeHtml(item.title[editLang] || item.title.en)}</span>
                        <span class="block text-[11px] text-[#5a7165]">${item.isCoreCard ? 'Visual Card' : 'Extended Strip'} · ${escapeHtml(item.category)}</span>
                      </span>
                      <span class="text-xs font-semibold text-[#155340]">${isOpen ? 'Hide' : 'Edit'}</span>
                    </button>
                    <div class="flex items-center gap-1">
                      <button type="button" data-action="tr-move" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-xs font-bold text-[#143f34] disabled:opacity-40">↑</button>
                      <button type="button" data-action="tr-move" data-idx="${idx}" data-dir="1" ${idx === items.length - 1 ? 'disabled' : ''} class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-xs font-bold text-[#143f34] disabled:opacity-40">↓</button>
                      <button type="button" data-action="tr-remove" data-idx="${idx}" ${items.length <= 1 ? 'disabled' : ''} class="inline-flex h-8 items-center rounded-lg border border-[#e3c8c2] bg-white px-2.5 text-xs font-semibold text-[#8f2d14] disabled:opacity-40">Del</button>
                    </div>
                  </div>
                  ${isOpen ? `
                    <div class="grid grid-cols-1 gap-3 border-t border-[#ece5d5] p-4 sm:grid-cols-2">
                      <label class="block text-xs font-semibold text-[#143f34]">Title (${editLang.toUpperCase()})
                        <input data-tr-idx="${idx}" data-tr-field="title" type="text" maxlength="90" value="${escapeHtml(item.title[editLang])}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal" />
                      </label>
                      <div class="grid grid-cols-2 gap-2.5">
                        <label class="block text-xs font-semibold text-[#143f34]">Category
                          <select data-tr-idx="${idx}" data-tr-field="category" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-2.5 text-xs font-normal">
                            ${categories.map((c) => `<option value="${c.id}" ${item.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
                          </select>
                        </label>
                        <label class="block text-xs font-semibold text-[#143f34]">Display Style
                          <select data-tr-idx="${idx}" data-tr-field="isCoreCard" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-2.5 text-xs font-normal">
                            <option value="card" ${item.isCoreCard ? 'selected' : ''}>Visual Card</option>
                            <option value="strip" ${!item.isCoreCard ? 'selected' : ''}>Extended Strip</option>
                          </select>
                        </label>
                      </div>
                      <label class="block text-xs font-semibold text-[#143f34] sm:col-span-2">Short Description (${editLang.toUpperCase()})
                        <textarea data-tr-idx="${idx}" data-tr-field="shortDesc" rows="2" maxlength="260" class="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-sm font-normal">${escapeHtml(item.shortDesc[editLang])}</textarea>
                      </label>
                      <label class="block text-xs font-semibold text-[#143f34] sm:col-span-2">Dosha / Root-Cause Note (${editLang.toUpperCase()})
                        <textarea data-tr-idx="${idx}" data-tr-field="doshaNote" rows="2" maxlength="240" class="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-sm font-normal">${escapeHtml(item.doshaNote[editLang])}</textarea>
                      </label>
                      <label class="block text-xs font-semibold text-[#143f34]">Symptoms — 1 per line (${editLang.toUpperCase()})
                        <textarea data-tr-idx="${idx}" data-tr-field="symptoms" rows="3" class="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-xs font-normal leading-relaxed">${escapeHtml(item.symptoms.map((s) => s[editLang]).join('\n'))}</textarea>
                      </label>
                      <label class="block text-xs font-semibold text-[#143f34]">Care Approach — 1 per line (${editLang.toUpperCase()})
                        <textarea data-tr-idx="${idx}" data-tr-field="careApproach" rows="3" class="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-xs font-normal leading-relaxed">${escapeHtml(item.careApproach.map((s) => s[editLang]).join('\n'))}</textarea>
                      </label>
                      <label class="block text-xs font-semibold text-[#143f34]">Helpful Foods / Pathya — 1 per line (${editLang.toUpperCase()})
                        <textarea data-tr-idx="${idx}" data-tr-field="prefer" rows="2" class="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-xs font-normal leading-relaxed">${escapeHtml(item.dietTips.prefer.map((s) => s[editLang]).join('\n'))}</textarea>
                      </label>
                      <label class="block text-xs font-semibold text-[#143f34]">Limit / Apathya — 1 per line (${editLang.toUpperCase()})
                        <textarea data-tr-idx="${idx}" data-tr-field="avoid" rows="2" class="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-xs font-normal leading-relaxed">${escapeHtml(item.dietTips.avoid.map((s) => s[editLang]).join('\n'))}</textarea>
                      </label>
                      <label class="block text-xs font-semibold text-[#143f34] sm:col-span-2">Duration Note (${editLang.toUpperCase()})
                        <input data-tr-idx="${idx}" data-tr-field="durationNote" type="text" maxlength="200" value="${escapeHtml(item.durationNote[editLang])}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-xs font-normal" />
                      </label>
                      <div class="space-y-2 rounded-xl border border-[#e6decb] bg-[#fbf8f0] p-3 sm:col-span-2">
                        <p class="text-xs font-semibold text-[#143f34]">Card Image / Default Icon</p>
                        <div class="flex flex-wrap items-center gap-2">
                          <label class="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#155340] bg-white px-3 text-xs font-semibold text-[#155340] hover:bg-[#edf5f0]">
                            Upload Image
                            <input type="file" accept="image/jpeg,image/png,image/webp" data-tr-upload-idx="${idx}" class="hidden" />
                          </label>
                          <input data-tr-idx="${idx}" data-tr-field="image" type="text" placeholder="Or paste https:// image URL" value="${escapeHtml(item.image && !item.image.startsWith('data:') ? item.image : '')}" class="min-h-[34px] min-w-[180px] flex-1 rounded-lg border border-[#bdcec3] bg-white px-2.5 text-xs font-normal" />
                          <select data-tr-idx="${idx}" data-tr-field="spriteIndex" class="min-h-[34px] rounded-lg border border-[#bdcec3] bg-white px-2 text-xs font-normal">
                            ${[0, 1, 2, 3, 4, 5].map((s) => `<option value="${s}" ${spriteIdx === s ? 'selected' : ''}>Default Icon #${s + 1}</option>`).join('')}
                          </select>
                          ${item.image ? `<button type="button" data-action="tr-clear-img" data-idx="${idx}" class="inline-flex min-h-[34px] items-center rounded-lg border border-[#cfc6b2] bg-white px-2.5 text-xs font-semibold text-[#4f675b]">Use Icon</button>` : ''}
                        </div>
                      </div>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <button type="submit" ${ad.treatmentsSaving ? 'disabled' : ''} class="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-6 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-60">
              ${ICONS.checkWhite} ${ad.treatmentsSaving ? 'Saving...' : 'Save Treatments'}
            </button>
            <span class="text-xs text-[#5a7165]">Updates Treatment cards, guides &amp; Booking topic dropdown live.</span>
          </div>
        </form>
      </div>
    `;
  }

  function renderAdminGuideVideosSubTab() {
    const ad = state.admin;
    const items = sanitizeGuideVideos(ad.videosDraft || state.guideVideos, false);
    const editLang = ad.videosEditLang || 'gu';
    const expandedId = ad.videosExpandedId || (items[0] ? items[0].id : null);
    const treatments = state.treatments && state.treatments.length ? state.treatments : TREATMENTS;
    return `
      <div class="space-y-5">
        ${renderSafeSnapshotBar({
          title: 'Guide Videos — Safe Backup & Default Snapshot',
          hasCustomOverride: state.hasCustomGuideVideosOverride,
          hasBackup: ad.videosHasBackup,
          saving: ad.videosSaving,
          statusMsg: ad.videosStatus,
          errorMsg: ad.videosError,
          saveBackupAction: 'vid-save-backup',
          exportAction: 'vid-export-json',
          importInputId: 'videos-import-json-input',
          restoreBackupAction: 'vid-restore-backup',
          confirmReset: ad.videosConfirmResetAll,
          confirmResetAction: 'vid-confirm-reset-all',
          doResetAction: 'vid-do-reset-all',
          cancelResetAction: 'vid-cancel-reset-all',
        })}
        <form id="admin-videos-form" class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="inline-flex rounded-lg border border-[#dfd5be] bg-[#fbf8f0] p-0.5">
              ${[{ id: 'gu', label: 'ગુજરાતી' }, { id: 'en', label: 'EN' }, { id: 'hi', label: 'हिंदी' }].map((l) => `
                <button type="button" data-action="vid-set-lang" data-lang="${l.id}" class="min-h-[30px] rounded-md px-2.5 text-xs font-semibold ${editLang === l.id ? 'bg-[#103e32] text-white' : 'text-[#4c6256]'}">${l.label}</button>
              `).join('')}
            </div>
            <button type="button" data-action="vid-add" class="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#155340] px-3.5 text-xs font-semibold text-white hover:bg-[#103e32]">+ Add Video</button>
          </div>
          <div class="space-y-3">
            ${items.length === 0 ? `<div class="rounded-2xl border border-[#e3d9c3] bg-white p-6 text-center text-sm text-[#5a7165]">No guide videos yet. Click "+ Add Video" or restore original defaults.</div>` : ''}
            ${items.map((item, idx) => {
              const isOpen = expandedId === item.id;
              const isYt = Boolean(getYouTubeId(item.videoUrl));
              const posterSrc = item.poster || getYouTubeThumbUrl(item.videoUrl) || CLINIC_ASSETS.logoLight;
              return `
                <div class="overflow-hidden rounded-2xl border border-[#e3d9c3] bg-white">
                  <div class="flex flex-wrap items-center justify-between gap-2 bg-[#fbf8f0] px-4 py-3">
                    <button type="button" data-action="vid-toggle" data-id="${escapeHtml(item.id)}" class="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                      <img src="${escapeHtml(posterSrc)}" alt="" class="h-10 w-10 shrink-0 rounded-lg border border-[#e3d9c3] object-cover ${item.thumbPosition === 'center' ? 'object-center' : 'object-top'}" />
                      <span class="min-w-0 flex-1">
                        <span class="block truncate text-sm font-bold text-[#143f34]">${escapeHtml(item.title[editLang] || item.title.en)}</span>
                        <span class="block text-[11px] text-[#5a7165]">${escapeHtml(item.duration)} · ${isYt ? 'YouTube / Shorts' : 'Direct MP4 / Default'}</span>
                      </span>
                      <span class="text-xs font-semibold text-[#155340]">${isOpen ? 'Hide' : 'Edit'}</span>
                    </button>
                    <div class="flex items-center gap-1">
                      <button type="button" data-action="vid-move" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-xs font-bold text-[#143f34] disabled:opacity-40">↑</button>
                      <button type="button" data-action="vid-move" data-idx="${idx}" data-dir="1" ${idx === items.length - 1 ? 'disabled' : ''} class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-xs font-bold text-[#143f34] disabled:opacity-40">↓</button>
                      <button type="button" data-action="vid-remove" data-idx="${idx}" class="inline-flex h-8 items-center rounded-lg border border-[#e3c8c2] bg-white px-2.5 text-xs font-semibold text-[#8f2d14]">Del</button>
                    </div>
                  </div>
                  ${isOpen ? `
                    <div class="grid grid-cols-1 gap-3 border-t border-[#ece5d5] p-4 sm:grid-cols-2">
                      <label class="block text-xs font-semibold text-[#143f34] sm:col-span-2">Title (${editLang.toUpperCase()})
                        <input data-vid-idx="${idx}" data-vid-field="title" type="text" maxlength="120" value="${escapeHtml(item.title[editLang])}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm font-normal" />
                      </label>
                      <label class="block text-xs font-semibold text-[#143f34] sm:col-span-2">Summary (${editLang.toUpperCase()})
                        <textarea data-vid-idx="${idx}" data-vid-field="summary" rows="2" maxlength="280" class="mt-1 w-full rounded-xl border border-[#bdcec3] px-3 py-2 text-sm font-normal">${escapeHtml(item.summary[editLang])}</textarea>
                      </label>
                      <label class="block text-xs font-semibold text-[#143f34] sm:col-span-2">Video URL (YouTube, Shorts, or HTTPS MP4)
                        <input data-vid-idx="${idx}" data-vid-field="videoUrl" type="text" placeholder="https://youtube.com/shorts/... or https://.../video.mp4" value="${escapeHtml(item.videoUrl)}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-xs font-normal" />
                      </label>
                      <label class="block text-xs font-semibold text-[#143f34]">Duration
                        <input data-vid-idx="${idx}" data-vid-field="duration" type="text" maxlength="16" placeholder="0:45" value="${escapeHtml(item.duration)}" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] px-3 text-xs font-normal" />
                      </label>
                      <label class="block text-xs font-semibold text-[#143f34]">Related Topic
                        <select data-vid-idx="${idx}" data-vid-field="relatedTopicId" class="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-2.5 text-xs font-normal">
                          <option value="">General / All</option>
                          ${treatments.map((tr) => `<option value="${escapeHtml(tr.id)}" ${item.relatedTopicId === tr.id ? 'selected' : ''}>${escapeHtml(tr.title.en || tr.title.gu)}</option>`).join('')}
                        </select>
                      </label>
                      <div class="space-y-2 rounded-xl border border-[#e6decb] bg-[#fbf8f0] p-3 sm:col-span-2">
                        <p class="text-xs font-semibold text-[#143f34]">Poster / Thumbnail Image (Auto-filled for YouTube links)</p>
                        <div class="flex flex-wrap items-center gap-2">
                          <label class="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#155340] bg-white px-3 text-xs font-semibold text-[#155340] hover:bg-[#edf5f0]">
                            Upload Poster
                            <input type="file" accept="image/jpeg,image/png,image/webp" data-vid-upload-idx="${idx}" class="hidden" />
                          </label>
                          <input data-vid-idx="${idx}" data-vid-field="poster" type="text" placeholder="Optional https:// poster URL" value="${escapeHtml(item.poster && !item.poster.startsWith('data:') ? item.poster : '')}" class="min-h-[34px] min-w-[180px] flex-1 rounded-lg border border-[#bdcec3] bg-white px-2.5 text-xs font-normal" />
                          <select data-vid-idx="${idx}" data-vid-field="thumbPosition" class="min-h-[34px] rounded-lg border border-[#bdcec3] bg-white px-2 text-xs font-normal">
                            <option value="top" ${item.thumbPosition !== 'center' ? 'selected' : ''}>Crop: Top</option>
                            <option value="center" ${item.thumbPosition === 'center' ? 'selected' : ''}>Crop: Center</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <button type="submit" ${ad.videosSaving ? 'disabled' : ''} class="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-6 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-60">
              ${ICONS.checkWhite} ${ad.videosSaving ? 'Saving...' : 'Save Guide Videos'}
            </button>
            <span class="text-xs text-[#5a7165]">Supports YouTube, YouTube Shorts &amp; direct HTTPS MP4 links.</span>
          </div>
        </form>
      </div>
    `;
  }

  function renderAdminCompressorSubTab() {
    const ad = state.admin;
    const mode = ad.mcMode || 'image';
    const imgRes = ad.mcImgResult;
    const vidRes = ad.mcVidResult;
    const posterRes = ad.mcPosterResult;
    const vidSupported = isVideoCompressionSupported();
    return `
      <div class="space-y-5">
        <div class="rounded-2xl border border-[#e3d9c3] bg-white p-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 class="font-display text-xl font-bold text-[#143f34]">Media Compressor (Image &amp; Video)</h2>
              <p class="mt-1 text-xs leading-relaxed text-[#5a7165]">Compress images and videos directly in your browser before uploading so the clinic webpage loads faster and stays smooth. Every uploaded photo in Doctors, Gallery, Treatments &amp; Posters is also compressed automatically.</p>
            </div>
            <div class="inline-flex rounded-xl border border-[#dfd5be] bg-[#fbf8f0] p-1">
              <button type="button" data-action="mc-set-mode" data-mode="image" class="min-h-[36px] rounded-lg px-3.5 text-xs font-semibold ${mode === 'image' ? 'bg-[#155340] text-white' : 'text-[#4c6256] hover:bg-white'}">Image</button>
              <button type="button" data-action="mc-set-mode" data-mode="video" class="min-h-[36px] rounded-lg px-3.5 text-xs font-semibold ${mode === 'video' ? 'bg-[#155340] text-white' : 'text-[#4c6256] hover:bg-white'}">Video</button>
            </div>
          </div>
        </div>
        ${mode === 'image' ? `
          <div class="space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5">
            <label class="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#c9d6cd] bg-[#f7faf8] px-4 py-7 text-center hover:border-[#155340] hover:bg-[#edf5f0]">
              <span class="text-sm font-semibold text-[#143f34]">${ad.mcImgFile ? escapeHtml(ad.mcImgFile.name) : 'Choose an image to compress (JPG, PNG, WebP)'}</span>
              <span class="mt-1 text-xs text-[#5a7165]">${ad.mcImgFile ? `Original: ${formatFileSize(ad.mcImgFile.size)} · Click to pick another` : 'Runs locally in your browser'}</span>
              <input id="mc-img-input" type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" />
            </label>
            <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
              ${IMAGE_COMPRESS_PRESETS.map((p) => `
                <button type="button" data-action="mc-img-preset" data-preset="${p.id}" class="rounded-xl border px-3.5 py-2.5 text-left ${ad.mcImgPreset === p.id ? 'border-[#155340] bg-[#edf5f0]' : 'border-[#e3d9c3] bg-[#fbf8f0] hover:bg-white'}">
                  <span class="block text-xs font-bold text-[#143f34]">${p.label}</span>
                  <span class="mt-0.5 block text-[11px] text-[#5a7165]">${p.hint}</span>
                </button>
              `).join('')}
            </div>
            <div class="grid grid-cols-1 gap-4 rounded-xl border border-[#ece5d5] bg-[#fbf8f0] p-4 sm:grid-cols-3">
              <label class="block text-xs font-semibold text-[#143f34]">Quality: <span id="mc-img-quality-label" class="tabular-nums text-[#155340]">${ad.mcImgQuality}%</span>
                <input id="mc-img-quality" type="range" min="35" max="92" step="1" value="${ad.mcImgQuality}" class="mt-2 w-full accent-[#155340]" />
              </label>
              <label class="block text-xs font-semibold text-[#143f34]">Max Dimension
                <select id="mc-img-width" class="mt-1.5 min-h-[38px] w-full rounded-lg border border-[#bdcec3] bg-white px-2.5 text-xs font-normal">
                  <option value="480" ${Number(ad.mcImgMaxWidth) === 480 ? 'selected' : ''}>480 px (Cards / Posters)</option>
                  <option value="640" ${Number(ad.mcImgMaxWidth) === 640 ? 'selected' : ''}>640 px (Doctor Cards)</option>
                  <option value="960" ${Number(ad.mcImgMaxWidth) === 960 ? 'selected' : ''}>960 px (Gallery / Hero)</option>
                  <option value="1280" ${Number(ad.mcImgMaxWidth) === 1280 ? 'selected' : ''}>1280 px (HD Banner)</option>
                </select>
              </label>
              <label class="block text-xs font-semibold text-[#143f34]">Output Format
                <select id="mc-img-format" class="mt-1.5 min-h-[38px] w-full rounded-lg border border-[#bdcec3] bg-white px-2.5 text-xs font-normal">
                  <option value="image/webp" ${ad.mcImgFormat === 'image/webp' ? 'selected' : ''}>WebP (Smallest &amp; Fastest)</option>
                  <option value="image/jpeg" ${ad.mcImgFormat === 'image/jpeg' ? 'selected' : ''}>JPEG (Universal)</option>
                </select>
              </label>
            </div>
            ${ad.mcImgFile ? `<button type="button" data-action="mc-img-run" ${ad.mcImgBusy ? 'disabled' : ''} class="inline-flex min-h-[40px] items-center rounded-xl bg-[#155340] px-4 text-xs font-semibold text-white hover:bg-[#103e32] disabled:opacity-60">${ad.mcImgBusy ? 'Compressing...' : 'Apply & Re-compress'}</button>` : ''}
            ${ad.mcImgError ? `<p class="rounded-xl bg-[#fbece7] px-3.5 py-2.5 text-xs font-semibold text-[#8f2d14]">${escapeHtml(ad.mcImgError)}</p>` : ''}
            ${imgRes ? `
              <div class="grid grid-cols-1 gap-4 rounded-2xl border border-[#b8dac3] bg-[#edf8f0] p-4 sm:grid-cols-[160px_1fr] sm:items-center">
                <div class="overflow-hidden rounded-xl border border-[#cfe3d4] bg-white"><img src="${imgRes.dataUrl}" alt="Compressed preview" class="aspect-square w-full object-contain" /></div>
                <div class="space-y-3">
                  <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <div class="rounded-xl bg-white p-2.5 text-center"><span class="block text-[10px] font-semibold text-[#5a7165]">Original</span><span class="block text-sm font-bold text-[#143f34] tabular-nums">${formatFileSize(imgRes.originalBytes)}</span></div>
                    <div class="rounded-xl bg-white p-2.5 text-center"><span class="block text-[10px] font-semibold text-[#5a7165]">Compressed</span><span class="block text-sm font-bold text-[#155340] tabular-nums">${formatFileSize(imgRes.compressedBytes)}</span></div>
                    <div class="rounded-xl bg-white p-2.5 text-center"><span class="block text-[10px] font-semibold text-[#5a7165]">Saved</span><span class="block text-sm font-bold text-[#a95512] tabular-nums">${imgRes.savedPct}%</span></div>
                    <div class="rounded-xl bg-white p-2.5 text-center"><span class="block text-[10px] font-semibold text-[#5a7165]">Size</span><span class="block text-sm font-bold text-[#143f34] tabular-nums">${imgRes.width}×${imgRes.height}</span></div>
                  </div>
                  <button type="button" data-action="mc-img-download" class="inline-flex min-h-[40px] items-center rounded-xl bg-[#155340] px-4 text-xs font-semibold text-white hover:bg-[#103e32]">Download .${imgRes.ext}</button>
                </div>
              </div>
            ` : ''}
          </div>
        ` : `
          <div class="space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5">
            ${!vidSupported ? `<p class="rounded-xl border border-[#efd7a8] bg-[#fff7e6] px-3.5 py-2.5 text-xs font-medium text-[#7a4a12]">In-browser video compression requires Chrome, Edge, or Firefox on desktop/Android.</p>` : ''}
            <label class="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#c9d6cd] bg-[#f7faf8] px-4 py-7 text-center hover:border-[#155340] hover:bg-[#edf5f0]">
              <span class="text-sm font-semibold text-[#143f34]">${ad.mcVidFile ? escapeHtml(ad.mcVidFile.name) : 'Choose a video to compress (MP4, MOV, WebM)'}</span>
              <span class="mt-1 text-xs text-[#5a7165]">${ad.mcVidFile ? `Original: ${formatFileSize(ad.mcVidFile.size)} · Click to pick another` : 'Re-encodes video locally with audio preserved'}</span>
              <input id="mc-vid-input" type="file" accept="video/mp4,video/webm,video/quicktime,video/*" class="sr-only" />
            </label>
            <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
              ${VIDEO_COMPRESS_PRESETS.map((p) => `
                <button type="button" data-action="mc-vid-preset" data-preset="${p.id}" ${ad.mcVidBusy ? 'disabled' : ''} class="rounded-xl border px-3.5 py-2.5 text-left disabled:opacity-60 ${ad.mcVidPreset === p.id ? 'border-[#155340] bg-[#edf5f0]' : 'border-[#e3d9c3] bg-[#fbf8f0] hover:bg-white'}">
                  <span class="block text-xs font-bold text-[#143f34]">${p.label}</span>
                  <span class="mt-0.5 block text-[11px] text-[#5a7165]">${p.hint}</span>
                </button>
              `).join('')}
            </div>
            ${ad.mcVidFile ? `
              <div class="flex flex-wrap items-center gap-2.5">
                ${!ad.mcVidBusy ? `
                  <button type="button" data-action="mc-vid-run" ${!vidSupported ? 'disabled' : ''} class="inline-flex min-h-[42px] items-center rounded-xl bg-[#155340] px-5 text-xs font-semibold text-white hover:bg-[#103e32] disabled:opacity-60">Compress Video Now</button>
                  <button type="button" data-action="mc-vid-poster" ${ad.mcPosterBusy ? 'disabled' : ''} class="inline-flex min-h-[42px] items-center rounded-xl border border-[#155340] bg-white px-4 text-xs font-semibold text-[#155340] hover:bg-[#edf5f0] disabled:opacity-60">${ad.mcPosterBusy ? 'Capturing...' : 'Extract Compressed Poster'}</button>
                ` : `
                  <button type="button" data-action="mc-vid-cancel" class="inline-flex min-h-[42px] items-center rounded-xl border border-[#e3c8c2] bg-[#fbece7] px-4 text-xs font-semibold text-[#8f2d14]">Cancel Compression</button>
                `}
              </div>
            ` : ''}
            ${ad.mcVidBusy ? `
              <div class="space-y-1.5 rounded-xl border border-[#cfe3d4] bg-[#edf8f0] p-4">
                <div class="flex items-center justify-between text-xs font-semibold text-[#143f34]"><span>Compressing video locally...</span><span class="tabular-nums">${ad.mcVidProgress}%</span></div>
                <div class="h-2.5 w-full overflow-hidden rounded-full bg-white"><div class="h-full rounded-full bg-[#155340]" style="width:${Math.max(2, ad.mcVidProgress)}%"></div></div>
              </div>
            ` : ''}
            ${ad.mcVidError ? `<p class="rounded-xl bg-[#fbece7] px-3.5 py-2.5 text-xs font-semibold text-[#8f2d14]">${escapeHtml(ad.mcVidError)}</p>` : ''}
            ${posterRes ? `
              <div class="flex flex-wrap items-center gap-3 rounded-xl border border-[#e3d9c3] bg-[#fbf8f0] p-3.5">
                <img src="${posterRes.dataUrl}" alt="Poster frame" class="h-16 w-16 rounded-lg border border-[#dcd2bc] bg-white object-cover" />
                <div class="min-w-0 flex-1 text-xs"><p class="font-bold text-[#143f34]">Compressed Poster Ready</p><p class="text-[#5a7165] tabular-nums">${formatFileSize(posterRes.compressedBytes)} · ${posterRes.width}×${posterRes.height} (${posterRes.ext.toUpperCase()})</p></div>
                <button type="button" data-action="mc-poster-download" class="inline-flex min-h-[36px] items-center rounded-lg bg-[#155340] px-3.5 text-xs font-semibold text-white">Download Poster</button>
              </div>
            ` : ''}
            ${vidRes ? `
              <div class="space-y-4 rounded-2xl border border-[#b8dac3] bg-[#edf8f0] p-4">
                <video src="${vidRes.objectUrl}" controls playsinline class="mx-auto max-h-[320px] w-full rounded-xl bg-black"></video>
                <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div class="rounded-xl bg-white p-2.5 text-center"><span class="block text-[10px] font-semibold text-[#5a7165]">Original</span><span class="block text-sm font-bold text-[#143f34] tabular-nums">${formatFileSize(vidRes.originalBytes)}</span></div>
                  <div class="rounded-xl bg-white p-2.5 text-center"><span class="block text-[10px] font-semibold text-[#5a7165]">Compressed</span><span class="block text-sm font-bold text-[#155340] tabular-nums">${formatFileSize(vidRes.compressedBytes)}</span></div>
                  <div class="rounded-xl bg-white p-2.5 text-center"><span class="block text-[10px] font-semibold text-[#5a7165]">Saved</span><span class="block text-sm font-bold text-[#a95512] tabular-nums">${vidRes.savedPct}%</span></div>
                  <div class="rounded-xl bg-white p-2.5 text-center"><span class="block text-[10px] font-semibold text-[#5a7165]">Output</span><span class="block text-sm font-bold text-[#143f34] tabular-nums">${vidRes.width}×${vidRes.height} · ${vidRes.ext.toUpperCase()}</span></div>
                </div>
                <div class="flex flex-wrap items-center gap-3">
                  <button type="button" data-action="mc-vid-download" class="inline-flex min-h-[42px] items-center rounded-xl bg-[#155340] px-5 text-xs font-semibold text-white">Download Compressed Video (.${vidRes.ext})</button>
                  <span class="text-xs text-[#2c5243]">${vidRes.hasAudio ? 'Audio preserved' : 'Video track only'} · Upload to YouTube or your video host and paste the link in Guide Videos.</span>
                </div>
              </div>
            ` : ''}
          </div>
        `}
      </div>
    `;
  }

  function renderAdminContentSection(subTab) {
    const ad = state.admin;
    if (subTab === 'doctors') return `<div class="w-full">${renderAdminDoctorsSubTab()}</div>`;
    if (subTab === 'gallery') return `<div class="w-full">${renderAdminGallerySubTab()}</div>`;
    if (subTab === 'faqs') return `<div class="w-full">${renderAdminFaqsSubTab()}</div>`;
    if (subTab === 'treatments') return `<div class="w-full">${renderAdminTreatmentsSubTab()}</div>`;
    if (subTab === 'videos') return `<div class="w-full">${renderAdminGuideVideosSubTab()}</div>`;
    if (subTab === 'compressor') return `<div class="w-full">${renderAdminCompressorSubTab()}</div>`;

    const draft = sanitizeSiteContent(ad.contentDraft || state.siteContent);
    const editLang = ad.contentEditLang || 'gu';
    const info = draft.clinicInfo;
    const heroFields = [
      { key: 'titleLine1', label: 'Headline Line 1', maxLen: 120 },
      { key: 'titleLine2', label: 'Headline Line 2 (Accent Color)', maxLen: 120 },
      { key: 'subtitle', label: 'Subtitle Description', multiline: true, maxLen: 320 },
      { key: 'bookBtn', label: 'Primary Book Button', maxLen: 60 },
      { key: 'doshaBtn', label: 'Dosha Check Link', maxLen: 60 },
      { key: 'hoursTitle', label: 'OPD Hours Heading', maxLen: 80 },
      { key: 'morning', label: 'Morning Timing Text', maxLen: 80 },
      { key: 'evening', label: 'Evening Timing Text', maxLen: 80 },
      { key: 'feeLine', label: 'Fee Label Text', maxLen: 80 },
    ];
    return `
      <div class="w-full space-y-5">
        <div class="rounded-2xl border border-[#c7dec9] bg-[#f1faf3] p-4 sm:p-5">
          <div class="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 class="font-display text-lg font-bold text-[#143f34]">Separate Default Data &amp; Safe Backup</h2>
              <p class="mt-1 text-xs leading-relaxed text-[#355348]">
                Original clinic details are stored separately and are never overwritten. Currently live:
                <strong class="text-[#103e32]">${state.hasCustomSiteOverride ? 'Custom Edited Data' : 'Original Default Data'}</strong>.
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <button type="button" data-action="content-save-backup" ${ad.contentSaving ? 'disabled' : ''} class="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#155340] bg-white px-3 text-xs font-semibold text-[#155340] hover:bg-[#e7f4ea] disabled:opacity-60">Save Backup</button>
              <button type="button" data-action="content-export-json" class="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2]">Download JSON</button>
              <label class="inline-flex min-h-[36px] whitespace-nowrap cursor-pointer items-center gap-1.5 rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2]">
                Import JSON
                <input id="content-import-json-input" type="file" accept="application/json,.json" class="sr-only" />
              </label>
              ${ad.contentHasBackup ? `
                <button type="button" data-action="content-restore-backup" ${ad.contentSaving ? 'disabled' : ''} class="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#a95512] bg-white px-3 text-xs font-semibold text-[#8c440e] hover:bg-[#fdf5ec] disabled:opacity-60">Restore Backup</button>
              ` : ''}
              ${!ad.contentConfirmResetAll ? `
                <button type="button" data-action="content-confirm-reset-all" ${ad.contentSaving ? 'disabled' : ''} class="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#e3c8c2] bg-white px-3 text-xs font-semibold text-[#8f2d14] hover:bg-[#fbece7] disabled:opacity-60">Restore Original Default</button>
              ` : ''}
            </div>
          </div>
          ${ad.contentConfirmResetAll ? `
            <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-[#d6ead9] pt-3">
              <span class="text-xs font-semibold text-[#8f2d14]">Auto-backup current data &amp; restore original defaults?</span>
              <button type="button" data-action="content-do-reset-all" ${ad.contentSaving ? 'disabled' : ''} class="inline-flex min-h-[36px] items-center rounded-lg bg-[#8f2d14] px-3 text-xs font-semibold text-white hover:bg-[#70220e] disabled:opacity-60">Yes, Restore Default</button>
              <button type="button" data-action="content-cancel-reset-all" class="inline-flex min-h-[36px] items-center rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#4f675b]">Cancel</button>
            </div>
          ` : ''}
          ${ad.contentStatus ? `<p role="status" class="mt-2.5 text-xs font-semibold text-[#155340]">${escapeHtml(ad.contentStatus)}</p>` : ''}
          ${ad.contentError ? `<p role="alert" class="mt-2.5 text-xs font-semibold text-[#8f2d14]">${escapeHtml(ad.contentError)}</p>` : ''}
        </div>

        <form id="admin-content-form" class="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:items-start">
          <div class="space-y-5 xl:col-span-7">
          <div class="space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
              <div>
                <h3 class="font-display text-lg font-bold text-[#143f34]">1. Clinic Info, OPD &amp; Social Links</h3>
                <p class="text-xs text-[#5a7165]">Updates header, hero card, booking timings, footer &amp; mobile bar.</p>
              </div>
              <button type="button" data-action="content-reset-info" class="inline-flex min-h-[34px] items-center rounded-lg border border-[#d6ccb4] bg-[#fbf8f0] px-3 text-xs font-semibold text-[#4c6256] hover:bg-[#f2ebda]">Load Default</button>
            </div>
            <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <label class="block text-xs font-semibold text-[#143f34] sm:col-span-2">Clinic Name
                <input data-ci="clinicName" type="text" maxlength="100" value="${escapeHtml(info.clinicName)}" class="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal" />
              </label>
              <label class="block text-xs font-semibold text-[#143f34]">Primary Phone (WhatsApp / Call)
                <input data-ci="primaryPhone" type="tel" maxlength="12" value="${escapeHtml(info.primaryPhone)}" class="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal tabular-nums" />
              </label>
              <label class="block text-xs font-semibold text-[#143f34]">Secondary Phone
                <input data-ci="secondaryPhone" type="tel" maxlength="12" value="${escapeHtml(info.secondaryPhone)}" class="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal tabular-nums" />
              </label>
              <label class="block text-xs font-semibold text-[#143f34] sm:col-span-2">Clinic Address
                <textarea data-ci="addressEn" rows="2" maxlength="300" class="mt-1 w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 py-2.5 text-sm font-normal">${escapeHtml(info.addressEn)}</textarea>
              </label>
              <label class="block text-xs font-semibold text-[#143f34] sm:col-span-2">Google Maps Link (https://...)
                <input data-ci="mapsUrl" type="url" maxlength="400" value="${escapeHtml(info.mapsUrl)}" class="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal" />
              </label>
              <label class="block text-xs font-semibold text-[#143f34]">Morning Start
                <input data-ci="morningStart" type="time" value="${escapeHtml(info.morningStart)}" class="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal tabular-nums" />
              </label>
              <label class="block text-xs font-semibold text-[#143f34]">Morning End
                <input data-ci="morningEnd" type="time" value="${escapeHtml(info.morningEnd)}" class="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal tabular-nums" />
              </label>
              <label class="block text-xs font-semibold text-[#143f34]">Evening Start
                <input data-ci="eveningStart" type="time" value="${escapeHtml(info.eveningStart)}" class="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal tabular-nums" />
              </label>
              <label class="block text-xs font-semibold text-[#143f34]">Evening End
                <input data-ci="eveningEnd" type="time" value="${escapeHtml(info.eveningEnd)}" class="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal tabular-nums" />
              </label>
              <label class="block text-xs font-semibold text-[#143f34]">Instagram URL (blank to hide)
                <input data-ci="instagramUrl" type="url" maxlength="400" value="${escapeHtml(info.instagramUrl)}" class="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal" />
              </label>
              <label class="block text-xs font-semibold text-[#143f34]">YouTube URL (blank to hide)
                <input data-ci="youtubeUrl" type="url" maxlength="400" value="${escapeHtml(info.youtubeUrl)}" class="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal" />
              </label>
            </div>
          </div>

          <div class="space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
              <div>
                <h3 class="font-display text-lg font-bold text-[#143f34]">2. Hero Section Text</h3>
                <p class="text-xs text-[#5a7165]">Edit Gujarati, English &amp; Hindi headlines, buttons and timing labels.</p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <div class="inline-flex rounded-lg border border-[#dfd5be] bg-[#fbf8f0] p-0.5">
                  ${[{ id: 'gu', label: 'ગુજરાતી' }, { id: 'en', label: 'EN' }, { id: 'hi', label: 'हिंदी' }].map((l) => `
                    <button type="button" data-action="content-set-lang" data-lang="${l.id}" class="min-h-[30px] rounded-md px-2.5 text-xs font-semibold ${editLang === l.id ? 'bg-[#103e32] text-white' : 'text-[#4c6256]'}">${l.label}</button>
                  `).join('')}
                </div>
                <button type="button" data-action="content-reset-hero" class="inline-flex min-h-[34px] items-center rounded-lg border border-[#d6ccb4] bg-[#fbf8f0] px-3 text-xs font-semibold text-[#4c6256] hover:bg-[#f2ebda]">Load Default</button>
              </div>
            </div>
            <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              ${heroFields.map((f) => `
                <label class="block text-xs font-semibold text-[#143f34] ${f.multiline ? 'sm:col-span-2' : ''}">${f.label} (${editLang.toUpperCase()})
                  ${f.multiline
                    ? `<textarea data-hero="${f.key}" rows="2" maxlength="${f.maxLen}" class="mt-1 w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 py-2.5 text-sm font-normal">${escapeHtml(draft.hero[f.key][editLang])}</textarea>`
                    : `<input data-hero="${f.key}" type="text" maxlength="${f.maxLen}" value="${escapeHtml(draft.hero[f.key][editLang])}" class="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal" />`}
                </label>
              `).join('')}
            </div>
          </div>
          </div>

          <div class="space-y-5 xl:col-span-5 xl:sticky xl:top-[76px]">
          <div class="space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
              <div>
                <h3 class="font-display text-lg font-bold text-[#143f34]">3. Page Sections Order &amp; Visibility</h3>
                <p class="text-xs text-[#5a7165]">Hide/show sections or move them up and down.</p>
              </div>
              <button type="button" data-action="content-reset-sections" class="inline-flex min-h-[34px] items-center rounded-lg border border-[#d6ccb4] bg-[#fbf8f0] px-3 text-xs font-semibold text-[#4c6256] hover:bg-[#f2ebda]">Load Default</button>
            </div>
            <div class="space-y-2">
              ${draft.sections.map((sec, idx) => {
                const lbl = SECTION_LABELS[sec.id] || { en: sec.id, gu: sec.id };
                return `
                  <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${sec.visible ? 'border-[#d2ddd5] bg-[#fbfdf9]' : 'border-[#e5c2b9] bg-[#fdf5f3] opacity-80'}">
                    <div class="min-w-0 flex-1">
                      <p class="truncate text-sm font-bold text-[#143f34]">${idx + 1}. ${escapeHtml(lbl.en)}</p>
                      <p class="truncate text-xs text-[#5a7165]">${escapeHtml(lbl.gu)}</p>
                    </div>
                    <div class="flex shrink-0 items-center gap-1.5">
                      <button type="button" data-action="content-move-sec" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-xs font-bold text-[#143f34] disabled:opacity-40">↑</button>
                      <button type="button" data-action="content-move-sec" data-idx="${idx}" data-dir="1" ${idx === draft.sections.length - 1 ? 'disabled' : ''} class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfc6b2] bg-white text-xs font-bold text-[#143f34] disabled:opacity-40">↓</button>
                      <button type="button" data-action="content-toggle-sec" data-id="${sec.id}" class="inline-flex min-h-[32px] items-center rounded-lg px-2.5 text-xs font-semibold ${sec.visible ? 'bg-[#155340] text-white' : 'bg-[#8f2d14] text-white'}">${sec.visible ? 'Visible' : 'Hidden'}</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="flex flex-col gap-2.5 rounded-2xl border border-[#e3d9c3] bg-white px-5 py-4">
            <button type="submit" ${ad.contentSaving ? 'disabled' : ''} class="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#155340] px-6 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-60">
              ${ICONS.checkWhite} ${ad.contentSaving ? 'Saving...' : 'Save Website Content'}
            </button>
            <span class="text-center text-xs text-[#5a7165]">Changes go live immediately across the public site. Original defaults stay untouched.</span>
          </div>
          </div>
        </form>
      </div>
    `;
  }

  function render() {
    const root = document.getElementById('app');
    if (!root) return;
    const effConfig = getEffectiveConfig();
    if (isAdminRoute()) {
      document.documentElement.dataset.festival = 'default';
      applyCustomFestivalCssVars(null);
      document.title = 'Admin Panel — Sunshine Ayurveda Clinic';
      window.DhanvantariBot?.syncContext(state.lang, effConfig);
      root.innerHTML = renderAdminPortal();
      bindDynamicListeners();
      return;
    }
    const activeFestivalTheme = effConfig.festivalTheme || 'default';
    const motifThemeId = getMotifThemeId(effConfig);
    const showFestElements =
      activeFestivalTheme !== 'default' && effConfig.festivalElements !== false;
    document.documentElement.dataset.festival = activeFestivalTheme;
    applyCustomFestivalCssVars(
      activeFestivalTheme === 'custom'
        ? effConfig.customTheme || DEFAULT_CUSTOM_THEME
        : null
    );
    document.title = 'Sunshine Ayurveda Clinic — Ayurvedic Care in Surat';
    document.documentElement.lang = state.lang;

    const visibleSections = (state.siteContent.sections || DEFAULT_SECTIONS).filter((s) => s.visible);
    const dividerAfter = new Set(['team', 'treatments', 'nadi']);
    const sectionHtmlMap = {
      team: renderTeam,
      treatments: renderTreatments,
      bodymap: renderBodyMap,
      booking: renderBooking,
      nadi: renderPulse,
      wellness: renderWellness,
      reviews: renderReviewsShowcase,
      gallery: renderGallerySection,
      faq: renderFaqSection,
    };
    const bodyHtml = visibleSections
      .map((sec, idx) => {
        const fn = sectionHtmlMap[sec.id];
        if (!fn) return '';
        const div =
          showFestElements && dividerAfter.has(sec.id) && idx < visibleSections.length - 1
            ? renderFestivalSectionDivider(motifThemeId)
            : '';
        return fn() + div;
      })
      .join('');

    root.innerHTML =
      (showFestElements ? renderFestivalAmbientLayer(motifThemeId) : '') +
      renderHeaderHero() +
      bodyHtml +
      renderFooterSection() +
      renderModals();

    bindDynamicListeners();
    syncPopupBackHistory();
    window.DhanvantariBot?.syncContext(state.lang, effConfig);
  }

  function bindDynamicListeners() {

    const adminSearch = document.getElementById('admin-search');
    if (adminSearch) {
      adminSearch.addEventListener('input', (e) => {
        state.admin.searchQuery = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const nextInput = document.getElementById('admin-search');
        if (nextInput) {
          nextInput.focus();
          try { nextInput.setSelectionRange(pos, pos); } catch {}
        }
      });
    }

    const adminCustomDate = document.getElementById('admin-custom-date');
    if (adminCustomDate) {
      adminCustomDate.addEventListener('change', (e) => {
        state.admin.customDate = e.target.value;
        render();
      });
    }

    const adminStatusFilter = document.getElementById('admin-status-filter');
    if (adminStatusFilter) {
      adminStatusFilter.addEventListener('change', (e) => {
        state.admin.statusFilter = e.target.value;
        render();
      });
    }

    document.querySelectorAll('select[data-action="admin-apt-status"]').forEach((sel) => {
      sel.addEventListener('change', async (e) => {
        const id = sel.getAttribute('data-id');
        const apt = state.admin.appointments.find((a) => a.id === id);
        if (!apt || !window.SunshineFirebase) return;
        state.admin.busyAptId = apt.id;
        render();
        try {
          await window.SunshineFirebase.updateAppointmentAdmin(apt, e.target.value);
        } catch (err) {
          console.error(err);
          state.admin.dataError = 'Failed to update appointment status.';
        } finally {
          state.admin.busyAptId = null;
          render();
        }
      });
    });

    const adminEmailLoginForm = document.getElementById('admin-email-login-form');
    if (adminEmailLoginForm) {
      const loginEmailInput = document.getElementById('admin-login-email');
      const loginPwInput = document.getElementById('admin-login-password');
      if (loginEmailInput) {
        loginEmailInput.addEventListener('input', (e) => {
          state.admin.loginEmail = e.target.value;
        });
      }
      if (loginPwInput) {
        loginPwInput.addEventListener('input', (e) => {
          state.admin.loginPassword = e.target.value;
        });
      }
      adminEmailLoginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!window.SunshineFirebase || state.admin.signingIn || state.admin.emailSigningIn) return;
        const email = state.admin.loginEmail.trim();
        const password = state.admin.loginPassword;
        if (!email || !password) {
          state.admin.authError = 'Please enter both your email address and password.';
          render();
          return;
        }
        state.admin.authError = '';
        state.admin.verifyMsg = '';
        state.admin.emailSigningIn = true;
        render();
        try {
          await window.SunshineFirebase.signInWithEmailPassword(email, password);
          state.admin.loginPassword = '';
        } catch (err) {
          const code = err && typeof err === 'object' && 'code' in err ? String(err.code || '') : '';
          const map = {
            'auth/invalid-credential': 'Incorrect email or password. Please check your credentials and try again.',
            'auth/wrong-password': 'Incorrect email or password. Please check your credentials and try again.',
            'auth/user-not-found': 'Incorrect email or password. Please check your credentials and try again.',
            'auth/invalid-email': 'Please enter a valid email address.',
            'auth/operation-not-allowed': 'Email/Password sign-in is not enabled in Firebase Console yet. Enable it under Authentication → Sign-in method.',
            'auth/too-many-requests': 'Too many failed attempts. Please wait a moment and try again.',
            'auth/network-request-failed': 'Network error. Please check your internet connection and try again.',
            'auth/user-disabled': 'This account has been disabled in Firebase Console.',
          };
          state.admin.authError = map[code] || 'Email sign-in failed. Please try again.';
        } finally {
          state.admin.emailSigningIn = false;
          render();
        }
      });
    }

    const adminAddReviewForm = document.getElementById('admin-add-review-form');
    if (adminAddReviewForm) {
      const authorInput = document.getElementById('admin-review-author');
      const bodyInput = document.getElementById('admin-review-body');
      if (authorInput) {
        authorInput.addEventListener('input', (e) => {
          state.admin.reviewAuthor = e.target.value;
        });
      }
      if (bodyInput) {
        bodyInput.addEventListener('input', (e) => {
          state.admin.reviewBody = e.target.value;
        });
      }
      adminAddReviewForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!window.SunshineFirebase) return;
        const author = state.admin.reviewAuthor.trim();
        const body = state.admin.reviewBody.trim();
        state.admin.reviewError = '';
        state.admin.reviewMsg = '';
        if (!author || !body) {
          state.admin.reviewError = 'Please enter both patient name and review text.';
          render();
          return;
        }
        state.admin.reviewSaving = true;
        render();
        try {
          await window.SunshineFirebase.createReviewAdmin({
            author,
            stars: state.admin.reviewStars,
            body,
          });
          state.admin.reviewAuthor = '';
          state.admin.reviewStars = 5;
          state.admin.reviewBody = '';
          state.admin.reviewMsg = 'Review published live on the website.';
          setTimeout(() => { state.admin.reviewMsg = ''; if (isAdminRoute()) render(); }, 3500);
        } catch (err) {
          console.error(err);
          state.admin.reviewError = 'Could not publish review. Please check your connection and try again.';
        } finally {
          state.admin.reviewSaving = false;
          render();
        }
      });
    }

    const adminContentForm = document.getElementById('admin-content-form');
    if (adminContentForm) {
      adminContentForm.querySelectorAll('[data-ci]').forEach((el) => {
        el.addEventListener('input', (e) => {
          const key = e.target.getAttribute('data-ci');
          if (!state.admin.contentDraft) state.admin.contentDraft = sanitizeSiteContent(state.siteContent);
          state.admin.contentDraft.clinicInfo[key] = e.target.value;
        });
      });
      adminContentForm.querySelectorAll('[data-hero]').forEach((el) => {
        el.addEventListener('input', (e) => {
          const key = e.target.getAttribute('data-hero');
          const langKey = state.admin.contentEditLang || 'gu';
          if (!state.admin.contentDraft) state.admin.contentDraft = sanitizeSiteContent(state.siteContent);
          state.admin.contentDraft.hero[key][langKey] = e.target.value;
        });
      });
      adminContentForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fb = window.SunshineFirebase;
        if (!fb) return;
        state.admin.contentSaving = true;
        state.admin.contentError = '';
        state.admin.contentStatus = '';
        render();
        try {
          const saved = await fb.saveSiteContentAdmin(state.admin.contentDraft || state.siteContent);
          state.siteContent = saved;
          state.hasCustomSiteOverride = true;
          state.admin.contentDraft = sanitizeSiteContent(saved);
          state.admin.contentStatus = 'Website content saved & published live!';
        } catch (err) {
          console.error(err);
          state.admin.contentError = 'Failed to save website content. Check admin access and try again.';
        } finally {
          state.admin.contentSaving = false;
          render();
        }
      });
    }

    const contentImportInput = document.getElementById('content-import-json-input');
    if (contentImportInput) {
      contentImportInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || '{}'));
            state.admin.contentDraft = sanitizeSiteContent(parsed);
            state.admin.contentError = '';
            state.admin.contentStatus = 'Backup JSON loaded into editor. Click "Save Website Content" to publish.';
          } catch {
            state.admin.contentError = 'Invalid JSON backup file.';
          }
          render();
        };
        reader.readAsText(file);
        e.target.value = '';
      });
    }

    // --- Phase 2: Doctors Form & Import ---
    const adminDoctorsForm = document.getElementById('admin-doctors-form');
    if (adminDoctorsForm) {
      const ensureDraft = () => {
        if (!state.admin.doctorsDraft) state.admin.doctorsDraft = sanitizeTeamContent(state.teamContent, false);
        return state.admin.doctorsDraft;
      };
      adminDoctorsForm.querySelectorAll('[data-founder]').forEach((el) => {
        el.addEventListener('input', (e) => {
          const i = Number(e.target.getAttribute('data-founder'));
          ensureDraft().founders[i] = e.target.value;
        });
      });
      adminDoctorsForm.querySelectorAll('[data-doc-field]').forEach((el) => {
        el.addEventListener('input', (e) => {
          const i = Number(e.target.getAttribute('data-doc-idx'));
          const f = e.target.getAttribute('data-doc-field');
          const d = ensureDraft();
          if (d.doctors[i]) d.doctors[i][f] = e.target.value;
        });
      });
      adminDoctorsForm.querySelectorAll('[data-doc-loc]').forEach((el) => {
        el.addEventListener('input', (e) => {
          const i = Number(e.target.getAttribute('data-doc-idx'));
          const f = e.target.getAttribute('data-doc-loc');
          const l = state.admin.doctorsEditLang || 'gu';
          const d = ensureDraft();
          if (d.doctors[i]) {
            if (!d.doctors[i][f]) d.doctors[i][f] = { gu: '', en: '', hi: '' };
            d.doctors[i][f][l] = e.target.value;
          }
        });
      });
      adminDoctorsForm.querySelectorAll('[data-doc-photo-file]').forEach((el) => {
        el.addEventListener('change', async (e) => {
          const file = e.target.files && e.target.files[0];
          const i = Number(e.target.getAttribute('data-doc-photo-file'));
          if (!file) return;
          try {
            const res = await compressPhotoWithStats(file, 640, 140000);
            const d = ensureDraft();
            if (d.doctors[i]) {
              d.doctors[i].teamPhoto = res.dataUrl;
              d.doctors[i].cardPhoto = res.dataUrl;
            }
            const fmt = res.mimeType === 'image/webp' ? 'WebP' : 'JPEG';
            state.admin.doctorsStatus = `Portrait compressed (${fmt}): ${formatSavingsLabel(res.originalBytes, res.compressedBytes)}. Click "Save Doctors & Founders" to publish.`;
            state.admin.doctorsError = '';
          } catch {
            state.admin.doctorsError = 'Could not process image. Use a JPG/PNG/WebP under 5MB.';
          }
          render();
        });
      });
      adminDoctorsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fb = window.SunshineFirebase;
        if (!fb) return;
        state.admin.doctorsSaving = true;
        state.admin.doctorsError = '';
        state.admin.doctorsStatus = '';
        render();
        try {
          const saved = await fb.saveTeamContentAdmin(ensureDraft());
          state.teamContent = saved;
          state.hasCustomTeamOverride = true;
          state.admin.doctorsDraft = sanitizeTeamContent(saved, false);
          state.admin.doctorsStatus = 'Doctors & Founders saved & published live!';
        } catch (err) {
          console.error(err);
          state.admin.doctorsError = 'Failed to save doctors data. Check admin access and try again.';
        } finally {
          state.admin.doctorsSaving = false;
          render();
        }
      });
    }

    const doctorsImportInput = document.getElementById('doctors-import-json-input');
    if (doctorsImportInput) {
      doctorsImportInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            state.admin.doctorsDraft = sanitizeTeamContent(JSON.parse(String(reader.result || '{}')), false);
            state.admin.doctorsError = '';
            state.admin.doctorsStatus = 'Backup JSON loaded. Click "Save Doctors & Founders" to publish.';
          } catch {
            state.admin.doctorsError = 'Invalid JSON backup file.';
          }
          render();
        };
        reader.readAsText(file);
        e.target.value = '';
      });
    }

    // --- Phase 2: Gallery Inputs, Upload, Form & Import ---
    const galNewTitle = document.getElementById('gal-new-title');
    if (galNewTitle) galNewTitle.addEventListener('input', (e) => { state.admin.galleryNewTitle = e.target.value; });
    const galNewCaption = document.getElementById('gal-new-caption');
    if (galNewCaption) galNewCaption.addEventListener('input', (e) => { state.admin.galleryNewCaption = e.target.value; });
    const galNewUrl = document.getElementById('gal-new-url');
    if (galNewUrl) galNewUrl.addEventListener('input', (e) => { state.admin.galleryNewUrl = e.target.value; });

    const galUploadFile = document.getElementById('gal-new-upload-file');
    if (galUploadFile) {
      galUploadFile.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        const fb = window.SunshineFirebase;
        if (!file || !fb) return;
        state.admin.gallerySaving = true;
        state.admin.galleryError = '';
        state.admin.galleryStatus = '';
        render();
        try {
          const res = await compressPhotoWithStats(file, 900, 220000);
          const title = (state.admin.galleryNewTitle || file.name.replace(/\.[^.]+$/, '') || 'Clinic Photo').trim().slice(0, 120);
          const caption = (state.admin.galleryNewCaption || '').trim().slice(0, 240);
          const saved = await fb.saveGalleryItemAdmin({
            id: `g_${Date.now()}`,
            title,
            caption,
            src: res.dataUrl,
            addedAt: Date.now(),
            aspectClass: 'aspect-[4/5]',
            objectPositionClass: 'object-center',
          });
          state.customGalleryItems = [saved, ...state.customGalleryItems];
          const draft = sanitizeGallerySettings(state.admin.galleryDraft || state.gallerySettings);
          draft.order = [saved.id, ...draft.order.filter((id) => id !== saved.id)];
          const savedSettings = await fb.saveGallerySettingsAdmin(draft);
          state.gallerySettings = savedSettings;
          state.hasCustomGalleryOverride = true;
          state.admin.galleryDraft = sanitizeGallerySettings(savedSettings);
          state.admin.galleryNewTitle = '';
          state.admin.galleryNewCaption = '';
          const fmt = res.mimeType === 'image/webp' ? 'WebP' : 'JPEG';
          state.admin.galleryStatus = `Photo live in gallery! Compressed (${fmt}): ${formatSavingsLabel(res.originalBytes, res.compressedBytes)}`;
        } catch (err) {
          console.error(err);
          state.admin.galleryError = 'Upload failed. Please use a JPG/PNG/WebP image under 5MB.';
        } finally {
          state.admin.gallerySaving = false;
          render();
        }
      });
    }

    const adminGalleryForm = document.getElementById('admin-gallery-form');
    if (adminGalleryForm) {
      adminGalleryForm.querySelectorAll('[data-gal-id]').forEach((el) => {
        el.addEventListener('input', (e) => {
          const id = e.target.getAttribute('data-gal-id');
          const field = e.target.getAttribute('data-gal-field');
          const isDef = e.target.getAttribute('data-gal-default') === '1';
          if (isDef) {
            const draft = sanitizeGallerySettings(state.admin.galleryDraft || state.gallerySettings);
            if (!draft.overrides[id]) {
              const base = INITIAL_GALLERY.find((p) => p.id === id);
              draft.overrides[id] = { title: base ? base.title : '', caption: base ? base.caption : '' };
            }
            draft.overrides[id][field] = e.target.value;
            state.admin.galleryDraft = draft;
          } else {
            if (!state.admin.galleryCustomEdits) state.admin.galleryCustomEdits = {};
            const base = state.customGalleryItems.find((c) => c.id === id);
            if (!state.admin.galleryCustomEdits[id]) {
              state.admin.galleryCustomEdits[id] = { title: base ? base.title : '', caption: base ? base.caption : '' };
            }
            state.admin.galleryCustomEdits[id][field] = e.target.value;
          }
        });
      });
      adminGalleryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fb = window.SunshineFirebase;
        if (!fb) return;
        state.admin.gallerySaving = true;
        state.admin.galleryError = '';
        state.admin.galleryStatus = '';
        render();
        try {
          const edits = state.admin.galleryCustomEdits || {};
          for (const [id, ed] of Object.entries(edits)) {
            const item = state.customGalleryItems.find((c) => c.id === id);
            if (!item) continue;
            const updated = await fb.saveGalleryItemAdmin({ ...item, title: ed.title, caption: ed.caption });
            state.customGalleryItems = state.customGalleryItems.map((c) => (c.id === id ? updated : c));
          }
          state.admin.galleryCustomEdits = {};
          const saved = await fb.saveGallerySettingsAdmin(state.admin.galleryDraft || state.gallerySettings);
          state.gallerySettings = saved;
          state.hasCustomGalleryOverride = true;
          state.admin.galleryDraft = sanitizeGallerySettings(saved);
          state.admin.galleryStatus = 'Gallery order & labels saved live!';
        } catch (err) {
          console.error(err);
          state.admin.galleryError = 'Failed to save gallery settings.';
        } finally {
          state.admin.gallerySaving = false;
          render();
        }
      });
    }

    const galleryImportInput = document.getElementById('gallery-import-json-input');
    if (galleryImportInput) {
      galleryImportInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            state.admin.galleryDraft = sanitizeGallerySettings(JSON.parse(String(reader.result || '{}')));
            state.admin.galleryError = '';
            state.admin.galleryStatus = 'Gallery settings JSON loaded. Click "Save Gallery Order & Labels" to publish.';
          } catch {
            state.admin.galleryError = 'Invalid JSON backup file.';
          }
          render();
        };
        reader.readAsText(file);
        e.target.value = '';
      });
    }

    // --- Phase 2: FAQs Form & Import ---
    const adminFaqsForm = document.getElementById('admin-faqs-form');
    if (adminFaqsForm) {
      const ensureDraft = () => {
        if (!state.admin.faqsDraft) state.admin.faqsDraft = sanitizeFaqs(state.faqs);
        return state.admin.faqsDraft;
      };
      adminFaqsForm.querySelectorAll('[data-faq-field]').forEach((el) => {
        el.addEventListener('input', (e) => {
          const idx = Number(e.target.getAttribute('data-faq-idx'));
          const f = e.target.getAttribute('data-faq-field');
          const l = state.admin.faqsEditLang || 'gu';
          const items = ensureDraft();
          if (items[idx]) items[idx][f][l] = e.target.value;
        });
      });
      adminFaqsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fb = window.SunshineFirebase;
        if (!fb) return;
        state.admin.faqsSaving = true;
        state.admin.faqsError = '';
        state.admin.faqsStatus = '';
        render();
        try {
          const saved = await fb.saveFaqsAdmin(ensureDraft());
          state.faqs = saved;
          state.hasCustomFaqsOverride = true;
          state.admin.faqsDraft = sanitizeFaqs(saved);
          state.admin.faqsStatus = 'FAQs saved & published live!';
        } catch (err) {
          console.error(err);
          state.admin.faqsError = 'Failed to save FAQs. Check admin access and try again.';
        } finally {
          state.admin.faqsSaving = false;
          render();
        }
      });
    }

    const faqsImportInput = document.getElementById('faqs-import-json-input');
    if (faqsImportInput) {
      faqsImportInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            state.admin.faqsDraft = sanitizeFaqs(JSON.parse(String(reader.result || '[]')));
            state.admin.faqsError = '';
            state.admin.faqsStatus = 'FAQs JSON loaded. Click "Save FAQs" to publish.';
          } catch {
            state.admin.faqsError = 'Invalid JSON backup file.';
          }
          render();
        };
        reader.readAsText(file);
        e.target.value = '';
      });
    }

    // --- Phase 3: Treatments Form, Upload & Import ---
    const adminTrForm = document.getElementById('admin-treatments-form');
    if (adminTrForm) {
      const ensureTrDraft = () => {
        if (!state.admin.treatmentsDraft) state.admin.treatmentsDraft = sanitizeTreatments(state.treatments, false);
        return state.admin.treatmentsDraft;
      };
      adminTrForm.querySelectorAll('[data-tr-field]').forEach((el) => {
        const evtName = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evtName, (e) => {
          const idx = Number(e.target.getAttribute('data-tr-idx'));
          const f = e.target.getAttribute('data-tr-field');
          const l = state.admin.treatmentsEditLang || 'gu';
          const items = ensureTrDraft();
          const it = items[idx];
          if (!it) return;
          if (f === 'title' || f === 'shortDesc' || f === 'doshaNote' || f === 'durationNote') it[f][l] = e.target.value;
          else if (f === 'category') it.category = e.target.value;
          else if (f === 'isCoreCard') it.isCoreCard = e.target.value === 'card';
          else if (f === 'image') it.image = e.target.value;
          else if (f === 'spriteIndex') it.spriteIndex = Number(e.target.value);
          else if (f === 'symptoms') it.symptoms = _p3LinesToLocArray(it.symptoms, e.target.value, l);
          else if (f === 'careApproach') it.careApproach = _p3LinesToLocArray(it.careApproach, e.target.value, l);
          else if (f === 'prefer') it.dietTips.prefer = _p3LinesToLocArray(it.dietTips.prefer, e.target.value, l);
          else if (f === 'avoid') it.dietTips.avoid = _p3LinesToLocArray(it.dietTips.avoid, e.target.value, l);
        });
      });
      adminTrForm.querySelectorAll('[data-tr-upload-idx]').forEach((el) => {
        el.addEventListener('change', async (e) => {
          const idx = Number(e.target.getAttribute('data-tr-upload-idx'));
          const file = e.target.files && e.target.files[0];
          e.target.value = '';
          if (!file) return;
          try {
            const res = await compressPhotoWithStats(file, 480, 65000);
            const items = ensureTrDraft();
            if (items[idx]) {
              items[idx].image = res.dataUrl;
              const fmt = res.mimeType === 'image/webp' ? 'WebP' : 'JPEG';
              state.admin.treatmentsStatus = `Image compressed (${fmt}): ${formatSavingsLabel(res.originalBytes, res.compressedBytes)}. Click "Save Treatments" to publish.`;
              state.admin.treatmentsError = '';
            }
          } catch {
            state.admin.treatmentsError = 'Could not process image. Use a smaller JPG, PNG, or WebP.';
          }
          render();
        });
      });
      adminTrForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fb = window.SunshineFirebase;
        if (!fb) return;
        const forCheck = sanitizeTreatments(ensureTrDraft(), true);
        if (JSON.stringify({ items: forCheck }).length > 850000) {
          state.admin.treatmentsError = 'Total Treatments data exceeds Firestore limit. Use smaller images or HTTPS URLs.';
          render();
          return;
        }
        state.admin.treatmentsSaving = true;
        state.admin.treatmentsError = '';
        state.admin.treatmentsStatus = '';
        render();
        try {
          const saved = await fb.saveTreatmentsAdmin(ensureTrDraft());
          state.treatments = saved;
          state.hasCustomTreatmentsOverride = true;
          state.admin.treatmentsDraft = sanitizeTreatments(saved, false);
          state.admin.treatmentsStatus = 'Treatments saved & published live!';
        } catch (err) {
          console.error(err);
          state.admin.treatmentsError = 'Failed to save Treatments. Check admin access and try again.';
        } finally {
          state.admin.treatmentsSaving = false;
          render();
        }
      });
    }

    const trImportInput = document.getElementById('treatments-import-json-input');
    if (trImportInput) {
      trImportInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            state.admin.treatmentsDraft = sanitizeTreatments(JSON.parse(String(reader.result || '[]')), false);
            state.admin.treatmentsError = '';
            state.admin.treatmentsStatus = 'Treatments JSON loaded. Click "Save Treatments" to publish.';
          } catch {
            state.admin.treatmentsError = 'Invalid JSON backup file.';
          }
          render();
        };
        reader.readAsText(file);
        e.target.value = '';
      });
    }

    // --- Phase 3: Guide Videos Form, Upload & Import ---
    const adminVidForm = document.getElementById('admin-videos-form');
    if (adminVidForm) {
      const ensureVidDraft = () => {
        if (!state.admin.videosDraft) state.admin.videosDraft = sanitizeGuideVideos(state.guideVideos, false);
        return state.admin.videosDraft;
      };
      adminVidForm.querySelectorAll('[data-vid-field]').forEach((el) => {
        const evtName = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evtName, (e) => {
          const idx = Number(e.target.getAttribute('data-vid-idx'));
          const f = e.target.getAttribute('data-vid-field');
          const l = state.admin.videosEditLang || 'gu';
          const items = ensureVidDraft();
          const it = items[idx];
          if (!it) return;
          if (f === 'title' || f === 'summary') it[f][l] = e.target.value;
          else it[f] = e.target.value;
        });
      });
      adminVidForm.querySelectorAll('[data-vid-upload-idx]').forEach((el) => {
        el.addEventListener('change', async (e) => {
          const idx = Number(e.target.getAttribute('data-vid-upload-idx'));
          const file = e.target.files && e.target.files[0];
          e.target.value = '';
          if (!file) return;
          try {
            const res = await compressPhotoWithStats(file, 480, 60000);
            const items = ensureVidDraft();
            if (items[idx]) {
              items[idx].poster = res.dataUrl;
              const fmt = res.mimeType === 'image/webp' ? 'WebP' : 'JPEG';
              state.admin.videosStatus = `Poster compressed (${fmt}): ${formatSavingsLabel(res.originalBytes, res.compressedBytes)}. Click "Save Guide Videos" to publish.`;
              state.admin.videosError = '';
            }
          } catch {
            state.admin.videosError = 'Could not process poster image. Use a smaller JPG, PNG, or WebP.';
          }
          render();
        });
      });

      adminVidForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fb = window.SunshineFirebase;
        if (!fb) return;
        const forCheck = sanitizeGuideVideos(ensureVidDraft(), true);
        if (JSON.stringify({ items: forCheck }).length > 850000) {
          state.admin.videosError = 'Total Guide Videos data exceeds Firestore limit. Use smaller posters or URLs.';
          render();
          return;
        }
        state.admin.videosSaving = true;
        state.admin.videosError = '';
        state.admin.videosStatus = '';
        render();
        try {
          const saved = await fb.saveGuideVideosAdmin(ensureVidDraft());
          state.guideVideos = saved;
          state.hasCustomGuideVideosOverride = true;
          state.admin.videosDraft = sanitizeGuideVideos(saved, false);
          state.admin.videosStatus = 'Guide Videos saved & published live!';
        } catch (err) {
          console.error(err);
          state.admin.videosError = 'Failed to save Guide Videos. Check admin access and try again.';
        } finally {
          state.admin.videosSaving = false;
          render();
        }
      });
    }

    const vidImportInput = document.getElementById('videos-import-json-input');
    if (vidImportInput) {
      vidImportInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            state.admin.videosDraft = sanitizeGuideVideos(JSON.parse(String(reader.result || '[]')), false);
            state.admin.videosError = '';
            state.admin.videosStatus = 'Guide Videos JSON loaded. Click "Save Guide Videos" to publish.';
          } catch {
            state.admin.videosError = 'Invalid JSON backup file.';
          }
          render();
        };
        reader.readAsText(file);
        e.target.value = '';
      });
    }

    // --- Media Compressor Input Listeners ---
    const mcImgInput = document.getElementById('mc-img-input');
    if (mcImgInput) {
      mcImgInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file) return;
        if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
          state.admin.mcImgError = 'Please choose a JPG, PNG, or WebP image.';
          render();
          return;
        }
        state.admin.mcImgFile = file;
        state.admin.mcImgBusy = true;
        state.admin.mcImgError = '';
        render();
        try {
          state.admin.mcImgResult = await compressImageAdvanced(file, {
            maxWidth: Number(state.admin.mcImgMaxWidth) || 960,
            quality: (Number(state.admin.mcImgQuality) || 74) / 100,
            format: state.admin.mcImgFormat || 'image/webp',
          });
        } catch {
          state.admin.mcImgResult = null;
          state.admin.mcImgError = 'Could not compress this image.';
        } finally {
          state.admin.mcImgBusy = false;
          render();
        }
      });
    }
    const mcImgQuality = document.getElementById('mc-img-quality');
    if (mcImgQuality) {
      mcImgQuality.addEventListener('input', (e) => {
        const val = Number(e.target.value);
        state.admin.mcImgQuality = val;
        const lbl = document.getElementById('mc-img-quality-label');
        if (lbl) lbl.textContent = `${val}%`;
      });
    }
    const mcImgWidth = document.getElementById('mc-img-width');
    if (mcImgWidth) mcImgWidth.addEventListener('change', (e) => { state.admin.mcImgMaxWidth = Number(e.target.value); });
    const mcImgFormat = document.getElementById('mc-img-format');
    if (mcImgFormat) mcImgFormat.addEventListener('change', (e) => { state.admin.mcImgFormat = e.target.value; });
    const mcVidInput = document.getElementById('mc-vid-input');
    if (mcVidInput) {
      mcVidInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file) return;
        if (!String(file.type || '').startsWith('video/')) {
          state.admin.mcVidError = 'Please choose a valid video file (MP4, MOV, or WebM).';
          render();
          return;
        }
        if (state.admin.mcVidResult && state.admin.mcVidResult.objectUrl) {
          URL.revokeObjectURL(state.admin.mcVidResult.objectUrl);
        }
        state.admin.mcVidFile = file;
        state.admin.mcVidResult = null;
        state.admin.mcPosterResult = null;
        state.admin.mcVidError = '';
        state.admin.mcVidProgress = 0;
        render();
      });
    }

    const adminSettingsForm = document.getElementById('admin-settings-form');
    if (adminSettingsForm) {
      const readAdminDraftCustom = () => {
        const fd = new FormData(adminSettingsForm);
        const prev = sanitizeCustomTheme(state.admin.draftCustomTheme || state.config.customTheme || DEFAULT_CUSTOM_THEME);
        return sanitizeCustomTheme({
          ...prev,
          ...(fd.has('customLabel') ? { label: String(fd.get('customLabel') || '') } : {}),
          ...(fd.has('customGreeting') ? { greeting: String(fd.get('customGreeting') || '') } : {}),
          ...(fd.has('customPrimaryColor') ? { primaryColor: String(fd.get('customPrimaryColor') || prev.primaryColor) } : {}),
          ...(fd.has('customAccentColor') ? { accentColor: String(fd.get('customAccentColor') || prev.accentColor) } : {}),
          ...(fd.has('customBgPage') ? { bgPage: String(fd.get('customBgPage') || prev.bgPage) } : {}),
          ...(fd.has('customMotifStyle') ? { motifStyle: String(fd.get('customMotifStyle') || prev.motifStyle) } : {}),
          ...(fd.has('customLabel') ? { useHeroImage: Boolean(fd.get('customUseHeroImage')) } : {}),
        });
      };
      const feeInp = adminSettingsForm.querySelector('input[name="fee"]');
      if (feeInp) feeInp.addEventListener('input', (e) => { state.admin.draftFee = Math.max(0, Number(e.target.value) || 0); });
      const bannerOnInp = adminSettingsForm.querySelector('input[name="announcementEnabled"]');
      if (bannerOnInp) bannerOnInp.addEventListener('change', (e) => { state.admin.draftBannerOn = Boolean(e.target.checked); });
      const bannerGuInp = adminSettingsForm.querySelector('input[name="bannerGu"]');
      if (bannerGuInp) bannerGuInp.addEventListener('input', (e) => { state.admin.draftBannerGu = e.target.value; });
      const bannerEnInp = adminSettingsForm.querySelector('input[name="bannerEn"]');
      if (bannerEnInp) bannerEnInp.addEventListener('input', (e) => { state.admin.draftBannerEn = e.target.value; });
      const bannerHiInp = adminSettingsForm.querySelector('input[name="bannerHi"]');
      if (bannerHiInp) bannerHiInp.addEventListener('input', (e) => { state.admin.draftBannerHi = e.target.value; });
      const festElInp = adminSettingsForm.querySelector('input[name="festivalElements"]');
      if (festElInp) festElInp.addEventListener('change', (e) => { state.admin.draftFestivalElements = Boolean(e.target.checked); });
      adminSettingsForm.querySelectorAll('input[name="festivalTheme"]').forEach((radio) => {
        radio.addEventListener('change', (e) => {
          state.admin.draftFestivalTheme = e.target.value;
          if (e.target.value === 'custom' && !state.admin.draftCustomTheme) {
            state.admin.draftCustomTheme = sanitizeCustomTheme(state.config.customTheme || DEFAULT_CUSTOM_THEME);
          }
          render();
        });
      });
      const adminRefInput = document.getElementById('admin-ref-image-input');
      if (adminRefInput) {
        adminRefInput.addEventListener('change', async (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
            state.admin.refImgMsg = 'Please choose a JPG, PNG, or WebP image.';
            render();
            return;
          }
          state.admin.draftCustomTheme = readAdminDraftCustom();
          state.admin.refImgMsg = 'Extracting colors from reference image...';
          render();
          try {
            const extracted = await extractPaletteFromImageFile(file);
            state.admin.draftCustomTheme = sanitizeCustomTheme({
              ...state.admin.draftCustomTheme,
              primaryColor: extracted.primaryColor,
              accentColor: extracted.accentColor,
              bgPage: extracted.bgPage,
              heroImageDataUrl: extracted.heroImageDataUrl,
              useHeroImage: true,
            });
            const savedMsg = extracted.heroImageDataUrl
              ? ` (${formatSavingsLabel(file.size, getDataUrlByteSize(extracted.heroImageDataUrl))})`
              : '';
            state.admin.refImgMsg = `Colors & compressed hero background extracted${savedMsg}! Click "Save Changes" to publish.`;
          } catch {
            state.admin.refImgMsg = 'Could not process this image. Please try another photo or screenshot.';
          }
          render();
        });
      }
      const adminPaletteInp = document.getElementById('admin-palette-input');
      if (adminPaletteInp) {
        adminPaletteInp.addEventListener('input', (e) => {
          state.admin.customPaletteInput = e.target.value;
        });
      }
      const adminApplyPalBtn = document.getElementById('admin-apply-palette-btn');
      if (adminApplyPalBtn) {
        adminApplyPalBtn.addEventListener('click', () => {
          const parsed = parsePaletteInput(state.admin.customPaletteInput);
          if (!parsed) {
            state.admin.refImgMsg = 'Paste a Coolors link or at least 2 hex colors (e.g. #1a4d2e #d97706 #fff8e7).';
            render();
            return;
          }
          state.admin.draftCustomTheme = sanitizeCustomTheme({
            ...readAdminDraftCustom(),
            primaryColor: parsed.primaryColor,
            accentColor: parsed.accentColor,
            bgPage: parsed.bgPage,
          });
          state.admin.refImgMsg = 'Palette colors applied! Adjust if needed and click "Save Changes".';
          render();
        });
      }
      const adminClearRefBtn = document.getElementById('admin-clear-ref-img');
      if (adminClearRefBtn) {
        adminClearRefBtn.addEventListener('click', () => {
          const next = { ...readAdminDraftCustom() };
          delete next.heroImageDataUrl;
          state.admin.draftCustomTheme = next;
          state.admin.refImgMsg = 'Reference background image removed.';
          render();
        });
      }
      adminSettingsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!window.SunshineFirebase) return;
        const fd = new FormData(adminSettingsForm);
        const adState = state.admin;
        const chosenTheme = fd.has('festivalTheme')
          ? String(fd.get('festivalTheme') || 'default')
          : (adState.draftFestivalTheme || state.config.festivalTheme || 'default');
        const nextCustom = readAdminDraftCustom();
        const nextConfig = {
          ...state.config,
          fee: fd.has('fee')
            ? Math.max(0, Number(fd.get('fee')) || 0)
            : (adState.draftFee !== null ? adState.draftFee : state.config.fee),
          announcementEnabled: fd.has('fee')
            ? Boolean(fd.get('announcementEnabled'))
            : (adState.draftBannerOn !== null ? adState.draftBannerOn : state.config.announcementEnabled),
          festivalTheme: isValidFestivalThemeId(chosenTheme) ? chosenTheme : 'default',
          festivalElements: fd.has('festivalTheme')
            ? Boolean(fd.get('festivalElements'))
            : (adState.draftFestivalElements !== null ? adState.draftFestivalElements : (state.config.festivalElements !== false)),
          customTheme: nextCustom,
          announcement: {
            gu: fd.has('bannerGu') ? String(fd.get('bannerGu') || '').trim() : (adState.draftBannerGu !== null ? adState.draftBannerGu.trim() : state.config.announcement.gu),
            en: fd.has('bannerEn') ? String(fd.get('bannerEn') || '').trim() : (adState.draftBannerEn !== null ? adState.draftBannerEn.trim() : state.config.announcement.en),
            hi: fd.has('bannerHi') ? String(fd.get('bannerHi') || '').trim() : (adState.draftBannerHi !== null ? adState.draftBannerHi.trim() : state.config.announcement.hi),
          },
        };
        try {
          await window.SunshineFirebase.saveClinicConfigAdmin(nextConfig);
          state.config = nextConfig;
          state.admin.draftFee = null;
          state.admin.draftBannerOn = null;
          state.admin.draftBannerGu = null;
          state.admin.draftBannerEn = null;
          state.admin.draftBannerHi = null;
          state.admin.draftFestivalElements = null;
          state.admin.draftFestivalTheme = null;
          state.admin.draftCustomTheme = nextCustom;
          persistAll();
          state.admin.settingsSavedMsg = 'Clinic settings saved to Firebase.';
          render();
          setTimeout(() => { state.admin.settingsSavedMsg = ''; render(); }, 3000);
        } catch (err) {
          console.error(err);
          state.admin.settingsSavedMsg = 'Could not save settings.';
          render();
        }
      });
    }

    const adminAddEmailForm = document.getElementById('admin-add-email-form');
    if (adminAddEmailForm) {
      const emailInput = document.getElementById('admin-new-email-input');
      if (emailInput) {
        emailInput.addEventListener('input', (e) => {
          state.admin.newAdminEmail = e.target.value;
        });
      }
      adminAddEmailForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!window.SunshineFirebase) return;
        const primaryEmail = window.SunshineFirebase.PRIMARY_ADMIN_EMAIL;
        const normalized = state.admin.newAdminEmail.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
          state.admin.adminMsg = 'Please enter a valid Google email address.';
          render();
          return;
        }
        if (normalized === primaryEmail) {
          state.admin.adminMsg = 'Primary owner email is already authorized.';
          render();
          return;
        }
        try {
          await window.SunshineFirebase.addAdminEmail(normalized, state.admin.user?.email || primaryEmail);
          state.admin.newAdminEmail = '';
          state.admin.adminMsg = `Authorized ${normalized} for Admin Panel access.`;
          render();
          setTimeout(() => { state.admin.adminMsg = ''; render(); }, 3000);
        } catch (err) {
          console.error(err);
          state.admin.adminMsg = 'Could not add admin email.';
          render();
        }
      });
    }

    const bmiH = document.getElementById('bmi-height');
    const bmiW = document.getElementById('bmi-weight');
    if (bmiH) bmiH.addEventListener('input', (e) => { state.bmiHeight = e.target.value; render(); document.getElementById('bmi-height')?.focus(); });
    if (bmiW) bmiW.addEventListener('input', (e) => { state.bmiWeight = e.target.value; render(); document.getElementById('bmi-weight')?.focus(); });

    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
      bookingForm.addEventListener('input', (e) => {
        const { name, type, value, checked } = e.target;
        if (name === 'phone') {
          const clean = value.replace(/\D/g, '').slice(0, 10);
          e.target.value = clean;
          state.form.phone = clean;
        } else if (type === 'checkbox') {
          state.form[name] = checked;
        } else if (name && name in state.form) {
          state.form[name] = value;
          if (name === 'date') {
            render();
          }
        }
      });
      bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (state.bookingSubmitting) return;
        const cleanName = state.form.name.trim();
        const cleanPhone = state.form.phone.replace(/\D/g, '');
        if (!cleanName) {
          state.bookingError = state.lang === 'en' ? 'Please enter your full name.' : state.lang === 'hi' ? 'कृपया अपना नाम दर्ज करें।' : 'કૃપા કરીને તમારું નામ લખો.';
          render();
          return;
        }
        if (!/^[6-9][0-9]{9}$/.test(cleanPhone)) {
          state.bookingError = state.lang === 'en' ? 'Please enter a valid 10-digit Indian mobile number.' : state.lang === 'hi' ? 'कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।' : 'કૃપા કરીને સાચો 10 અંકનો મોબાઇલ નંબર લખો.';
          render();
          return;
        }
        state.bookingError = '';
        const matched = (state.teamContent?.doctors || DOCTORS).find((d) => d.id === state.form.doctorId) || DOCTORS.find((d) => d.id === state.form.doctorId);
        const now = Date.now();
        const rand = Math.floor(1000 + Math.random() * 9000);
        const rec = {
          id: `apt_${now}_${rand}`,
          refCode: generateRefCode(),
          name: cleanName,
          phone: cleanPhone,
          doctorId: state.form.doctorId,
          doctorName: matched ? t(matched.name, state.lang) : '',
          topic: state.form.topic,
          mode: state.form.mode,
          date: state.form.date,
          whatsappTarget: state.form.whatsappTarget,
          hasReports: state.form.hasReports,
          doshaResult: state.form.doshaResult || undefined,
          notes: state.form.notes.trim(),
          createdAt: now,
          whatsappSharedAt: now,
          status: 'confirmed',
        };

        state.bookingSubmitting = true;
        render();
        try {
          if (window.SunshineFirebase) {
            await window.SunshineFirebase.submitBookingToFirestore(rec);
          }
          state.appointments = [rec, ...state.appointments];
          state.activeBookingId = rec.id;
          state.bannerDismissed = false;
          state.leftForWhatsApp = true;
          state.returnedFromWhatsApp = false;
          persistAll();
          state.bookingSubmitting = false;
          render();
          openWhatsAppUrl(buildWhatsAppBookingUrl(rec, state.lang));
        } catch (err) {
          console.error(err);
          state.bookingSubmitting = false;
          state.bookingError = state.lang === 'en'
            ? 'Connection failed while saving your booking. Please check your internet and try again.'
            : state.lang === 'hi'
              ? 'बुकिंग सेव करते समय कनेक्शन त्रुटि हुई। कृपया इंटरनेट जांचकर फिर प्रयास करें।'
              : 'બુકિંગ સાચવતી વખતે ઇન્ટરનેટ કનેક્શનમાં તકલીફ આવી. કૃપા કરીને ફરી પ્રયાસ કરો.';
          render();
        }
      });
    }

    const guideVideo = document.getElementById('guide-video');
    if (guideVideo) {
      guideVideo.addEventListener('error', () => {
        const videos = Array.isArray(state.guideVideos) ? state.guideVideos : GUIDE_VIDEOS;
        const cur = videos[videos.length ? state.guideIndex % videos.length : 0];
        if (cur) {
          state.videoErrors[cur.id] = true;
          render();
        }
      });
    }

    const guideThumbStrip = document.getElementById('guide-thumb-strip');
    if (guideThumbStrip) {
      guideThumbStrip.scrollLeft = state.guideThumbScrollLeft || 0;
      if (state.shouldScrollGuideThumb) {
        const activeBtn = guideThumbStrip.querySelector(`[data-thumb-idx="${state.guideIndex}"]`);
        if (activeBtn) {
          const elLeft = activeBtn.offsetLeft;
          const elRight = elLeft + activeBtn.offsetWidth;
          const viewLeft = guideThumbStrip.scrollLeft;
          const viewRight = viewLeft + guideThumbStrip.clientWidth;
          if (elLeft < viewLeft) {
            guideThumbStrip.scrollTo({ left: elLeft, behavior: 'smooth' });
            state.guideThumbScrollLeft = elLeft;
          } else if (elRight > viewRight) {
            const nextLeft = elRight - guideThumbStrip.clientWidth;
            guideThumbStrip.scrollTo({ left: nextLeft, behavior: 'smooth' });
            state.guideThumbScrollLeft = nextLeft;
          }
        }
        state.shouldScrollGuideThumb = false;
      }
      guideThumbStrip.addEventListener('scroll', () => {
        state.guideThumbScrollLeft = guideThumbStrip.scrollLeft;
      }, { passive: true });
    }

    const spTitle = document.getElementById('studio-photo-title');
    const spCaption = document.getElementById('studio-photo-caption');
    const spFile = document.getElementById('studio-photo-file');
    if (spTitle) spTitle.addEventListener('input', (e) => { state.studioDraftPhotoTitle = e.target.value; });
    if (spCaption) spCaption.addEventListener('input', (e) => { state.studioDraftPhotoCaption = e.target.value; });
    if (spFile) {
      spFile.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file || file.size > 4 * 1024 * 1024) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            state.gallery = [{
              id: `gal-${Date.now()}`,
              title: state.studioDraftPhotoTitle.trim() || 'Clinic Photo',
              caption: state.studioDraftPhotoCaption.trim() || 'Sunshine Ayurveda Clinic, Surat',
              src: reader.result,
              addedAt: Date.now(),
            }, ...state.gallery];
            state.studioDraftPhotoTitle = '';
            state.studioDraftPhotoCaption = '';
            persistAll();
            render();
          }
        };
        reader.readAsDataURL(file);
      });
    }

    const studioSettings = document.getElementById('studio-settings-form');
    if (studioSettings) {
      const readStudioDraftCustom = () => {
        const fd = new FormData(studioSettings);
        const prev = sanitizeCustomTheme(state.studioDraftCustomTheme || state.config.customTheme || DEFAULT_CUSTOM_THEME);
        return sanitizeCustomTheme({
          ...prev,
          ...(fd.has('customLabel') ? { label: String(fd.get('customLabel') || '') } : {}),
          ...(fd.has('customGreeting') ? { greeting: String(fd.get('customGreeting') || '') } : {}),
          ...(fd.has('customPrimaryColor') ? { primaryColor: String(fd.get('customPrimaryColor') || prev.primaryColor) } : {}),
          ...(fd.has('customAccentColor') ? { accentColor: String(fd.get('customAccentColor') || prev.accentColor) } : {}),
          ...(fd.has('customBgPage') ? { bgPage: String(fd.get('customBgPage') || prev.bgPage) } : {}),
          ...(fd.has('customMotifStyle') ? { motifStyle: String(fd.get('customMotifStyle') || prev.motifStyle) } : {}),
          ...(fd.has('customLabel') ? { useHeroImage: Boolean(fd.get('customUseHeroImage')) } : {}),
        });
      };
      studioSettings.querySelectorAll('input[name="festivalTheme"]').forEach((radio) => {
        radio.addEventListener('change', (e) => {
          state.studioDraftTheme = e.target.value;
          if (e.target.value === 'custom' && !state.studioDraftCustomTheme) {
            state.studioDraftCustomTheme = sanitizeCustomTheme(state.config.customTheme || DEFAULT_CUSTOM_THEME);
          }
          render();
        });
      });
      const studioRefInput = document.getElementById('studio-ref-image-input');
      if (studioRefInput) {
        studioRefInput.addEventListener('change', async (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
            state.studioRefImgMsg = 'Please choose a JPG, PNG, or WebP image.';
            render();
            return;
          }
          state.studioDraftCustomTheme = readStudioDraftCustom();
          state.studioRefImgMsg = 'Extracting colors...';
          render();
          try {
            const extracted = await extractPaletteFromImageFile(file);
            state.studioDraftCustomTheme = sanitizeCustomTheme({
              ...state.studioDraftCustomTheme,
              primaryColor: extracted.primaryColor,
              accentColor: extracted.accentColor,
              bgPage: extracted.bgPage,
              heroImageDataUrl: extracted.heroImageDataUrl,
              useHeroImage: true,
            });
            const savedMsg = extracted.heroImageDataUrl
              ? ` (${formatSavingsLabel(file.size, getDataUrlByteSize(extracted.heroImageDataUrl))})`
              : '';
            state.studioRefImgMsg = `Colors & compressed image extracted${savedMsg}! Click "Save Changes".`;
          } catch {
            state.studioRefImgMsg = 'Could not process this image.';
          }
          render();
        });
      }
      const studioPalInp = document.getElementById('studio-palette-input');
      if (studioPalInp) {
        studioPalInp.addEventListener('input', (e) => {
          state.studioCustomPaletteInput = e.target.value;
        });
      }
      const studioApplyPalBtn = document.getElementById('studio-apply-palette-btn');
      if (studioApplyPalBtn) {
        studioApplyPalBtn.addEventListener('click', () => {
          const parsed = parsePaletteInput(state.studioCustomPaletteInput);
          if (!parsed) {
            state.studioRefImgMsg = 'Paste a Coolors link or at least 2 hex colors.';
            render();
            return;
          }
          state.studioDraftCustomTheme = sanitizeCustomTheme({
            ...readStudioDraftCustom(),
            primaryColor: parsed.primaryColor,
            accentColor: parsed.accentColor,
            bgPage: parsed.bgPage,
          });
          state.studioRefImgMsg = 'Palette colors applied!';
          render();
        });
      }
      const studioClearRefBtn = document.getElementById('studio-clear-ref-img');
      if (studioClearRefBtn) {
        studioClearRefBtn.addEventListener('click', () => {
          const next = { ...readStudioDraftCustom() };
          delete next.heroImageDataUrl;
          state.studioDraftCustomTheme = next;
          state.studioRefImgMsg = 'Reference background removed.';
          render();
        });
      }
      studioSettings.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(studioSettings);
        const chosenTheme = String(fd.get('festivalTheme') || 'default');
        const nextCustom = readStudioDraftCustom();
        state.config = {
          ...state.config,
          fee: Math.max(0, Number(fd.get('fee')) || state.config.fee),
          announcementEnabled: Boolean(fd.get('announcementEnabled')),
          festivalTheme: isValidFestivalThemeId(chosenTheme) ? chosenTheme : 'default',
          festivalElements: Boolean(fd.get('festivalElements')),
          customTheme: nextCustom,
          announcement: {
            ...state.config.announcement,
            gu: String(fd.get('bannerGu') || ''),
            en: String(fd.get('bannerEn') || ''),
          },
        };
        state.studioDraftTheme = null;
        state.studioDraftCustomTheme = nextCustom;
        state.studioNotice = state.lang === 'en' ? 'Settings saved locally.' : 'ફેરફાર સાચવ્યા છે.';
        persistAll();
        render();
        setTimeout(() => { state.studioNotice = ''; render(); }, 2500);
      });
    }

    document.querySelectorAll('select[data-action="apt-status"]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const id = sel.getAttribute('data-id');
        state.appointments = state.appointments.map((a) => (a.id === id ? { ...a, status: e.target.value } : a));
        persistAll();
      });
    });
  }

  // Global Delegated Click Handler
  document.addEventListener('click', async (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.getAttribute('data-action');

    if (action === 'close-modals-bg' && e.target !== target) return;

    switch (action) {
      case 'admin-google-signin':
        if (!window.SunshineFirebase || state.admin.signingIn || state.admin.emailSigningIn) break;
        state.admin.authError = '';
        state.admin.verifyMsg = '';
        state.admin.signingIn = true;
        render();
        try {
          await window.SunshineFirebase.signInWithGoogle();
          state.admin.loginPassword = '';
        } catch (err) {
          state.admin.authError = err instanceof Error && err.message.includes('popup-closed-by-user')
            ? 'Sign-in window was closed. Please try again.'
            : 'Google sign-in failed. Please check popup permissions and try again.';
        } finally {
          state.admin.signingIn = false;
          render();
        }
        break;
      case 'admin-toggle-pw':
        state.admin.showPassword = !state.admin.showPassword;
        render();
        break;
      case 'admin-send-verify':
        if (!window.SunshineFirebase || !state.admin.user || state.admin.verifyBusy) break;
        state.admin.verifyBusy = true;
        state.admin.verifyMsg = '';
        render();
        try {
          await window.SunshineFirebase.sendVerificationEmail();
          state.admin.verifyMsg = `Verification link sent to ${state.admin.user.email}. Open your inbox, verify it, then click Refresh below.`;
        } catch (err) {
          const code = err && typeof err === 'object' && 'code' in err ? String(err.code || '') : '';
          state.admin.verifyMsg = code === 'auth/too-many-requests'
            ? 'Verification email was already sent recently. Please check your inbox or spam folder.'
            : 'Could not send verification email right now. Please try again shortly.';
        } finally {
          state.admin.verifyBusy = false;
          render();
        }
        break;
      case 'admin-refresh-verify':
        if (!window.SunshineFirebase || !state.admin.user || state.admin.verifyBusy) break;
        state.admin.verifyBusy = true;
        state.admin.verifyMsg = '';
        render();
        try {
          const res = await window.SunshineFirebase.refreshCurrentUser();
          state.admin.user = res.user;
          state.admin.isAdmin = res.isAdmin;
          state.admin.isOwner = res.isOwner;
          if (res.user && res.isAdmin) {
            startAdminDataListeners();
          } else if (res.user?.emailVerified && !res.isAdmin) {
            state.admin.verifyMsg = 'Your email is verified, but this account is not authorized as a clinic administrator.';
          } else {
            state.admin.verifyMsg = 'Email is not verified yet. Please click the verification link in your inbox and try again.';
          }
        } catch {
          state.admin.verifyMsg = 'Could not refresh verification status. Please check your connection and try again.';
        } finally {
          state.admin.verifyBusy = false;
          render();
        }
        break;
      case 'admin-signout':
        if (window.SunshineFirebase) {
          await window.SunshineFirebase.signOutUser().catch(() => {});
        }
        stopAdminDataListeners();
        state.admin.user = null;
        state.admin.isAdmin = false;
        state.admin.isOwner = false;
        state.admin.loginPassword = '';
        state.admin.verifyMsg = '';
        state.admin.authError = '';
        state.admin.appointments = [];
        state.admin.reviews = [];
        state.admin.adminEmails = [];
        render();
        break;
      case 'admin-exit':
        exitAdminRoute();
        break;
      case 'admin-toggle-group': {
        const gid = target.getAttribute('data-group');
        if (gid) {
          state.admin.openGroups = {
            ...(state.admin.openGroups || {}),
            [gid]: state.admin.openGroups && state.admin.openGroups[gid] === false,
          };
          render();
        }
        break;
      }
      case 'admin-open-drawer':
        state.admin.mobileSidebarOpen = true;
        render();
        break;
      case 'admin-close-drawer':
        state.admin.mobileSidebarOpen = false;
        render();
        break;
      case 'admin-toggle-collapse':
        state.admin.sidebarCollapsed = !state.admin.sidebarCollapsed;
        render();
        break;
      case 'admin-nav': {
        const navId = target.getAttribute('data-nav') || 'bookings';
        const gid = target.getAttribute('data-group');
        state.admin.activeNav = navId;
        state.admin.mobileSidebarOpen = false;
        if (gid) {
          state.admin.openGroups = { ...(state.admin.openGroups || {}), [gid]: true };
        }
        if (navId === 'layout') {
          state.admin.contentDraft = sanitizeSiteContent(state.siteContent);
          state.admin.contentStatus = '';
          state.admin.contentError = '';
          state.admin.contentConfirmResetAll = false;
        } else if (navId === 'doctors') {
          state.admin.doctorsDraft = sanitizeTeamContent(state.teamContent, false);
          state.admin.doctorsStatus = '';
          state.admin.doctorsError = '';
          state.admin.doctorsConfirmResetAll = false;
        } else if (navId === 'gallery') {
          state.admin.galleryDraft = sanitizeGallerySettings(state.gallerySettings);
          state.admin.galleryCustomEdits = {};
          state.admin.galleryStatus = '';
          state.admin.galleryError = '';
          state.admin.galleryConfirmResetAll = false;
        } else if (navId === 'faqs') {
          state.admin.faqsDraft = sanitizeFaqs(state.faqs);
          state.admin.faqsStatus = '';
          state.admin.faqsError = '';
          state.admin.faqsConfirmResetAll = false;
        } else if (navId === 'treatments') {
          state.admin.treatmentsDraft = sanitizeTreatments(state.treatments, false);
          state.admin.treatmentsStatus = '';
          state.admin.treatmentsError = '';
          state.admin.treatmentsConfirmResetAll = false;
        } else if (navId === 'videos') {
          state.admin.videosDraft = sanitizeGuideVideos(state.guideVideos, false);
          state.admin.videosStatus = '';
          state.admin.videosError = '';
          state.admin.videosConfirmResetAll = false;
        }
        render();
        break;
      }
      case 'content-set-lang':
        state.admin.contentEditLang = target.getAttribute('data-lang') || 'gu';
        render();
        break;
      case 'content-reset-info':
        state.admin.contentDraft = { ...sanitizeSiteContent(state.admin.contentDraft), clinicInfo: cloneDefaultSiteInfo() };
        state.admin.contentStatus = 'Original default clinic info loaded. Click "Save Website Content" to publish.';
        state.admin.contentError = '';
        render();
        break;
      case 'content-reset-hero':
        state.admin.contentDraft = { ...sanitizeSiteContent(state.admin.contentDraft), hero: cloneDefaultHeroContent() };
        state.admin.contentStatus = 'Original default hero text loaded. Click "Save Website Content" to publish.';
        state.admin.contentError = '';
        render();
        break;
      case 'content-reset-sections':
        state.admin.contentDraft = { ...sanitizeSiteContent(state.admin.contentDraft), sections: cloneDefaultSections() };
        state.admin.contentStatus = 'Original default section order & visibility loaded. Click "Save Website Content" to publish.';
        state.admin.contentError = '';
        render();
        break;
      case 'content-move-sec': {
        const idx = Number(target.getAttribute('data-idx'));
        const dir = Number(target.getAttribute('data-dir'));
        const draft = sanitizeSiteContent(state.admin.contentDraft || state.siteContent);
        const nextIdx = idx + dir;
        if (nextIdx >= 0 && nextIdx < draft.sections.length) {
          const tmp = draft.sections[idx];
          draft.sections[idx] = draft.sections[nextIdx];
          draft.sections[nextIdx] = tmp;
          state.admin.contentDraft = draft;
          render();
        }
        break;
      }
      case 'content-toggle-sec': {
        const id = target.getAttribute('data-id');
        const draft = sanitizeSiteContent(state.admin.contentDraft || state.siteContent);
        draft.sections = draft.sections.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s));
        state.admin.contentDraft = draft;
        render();
        break;
      }
      case 'content-save-backup': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.contentSaving = true;
        state.admin.contentError = '';
        render();
        try {
          await fb.saveSiteContentBackupAdmin(state.admin.contentDraft || state.siteContent);
          state.admin.contentHasBackup = true;
          state.admin.contentStatus = 'Backup snapshot saved safely.';
        } catch {
          state.admin.contentError = 'Failed to save backup snapshot.';
        } finally {
          state.admin.contentSaving = false;
          render();
        }
        break;
      }
      case 'content-restore-backup': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.contentSaving = true;
        state.admin.contentError = '';
        render();
        try {
          const bak = await fb.fetchSiteContentBackup();
          if (bak) {
            state.admin.contentDraft = sanitizeSiteContent(bak);
            state.admin.contentStatus = 'Previous backup loaded into editor. Click "Save Website Content" to publish.';
          } else {
            state.admin.contentHasBackup = false;
            state.admin.contentError = 'No backup snapshot found.';
          }
        } catch {
          state.admin.contentError = 'Failed to load backup snapshot.';
        } finally {
          state.admin.contentSaving = false;
          render();
        }
        break;
      }
      case 'content-confirm-reset-all':
        state.admin.contentConfirmResetAll = true;
        render();
        break;
      case 'content-cancel-reset-all':
        state.admin.contentConfirmResetAll = false;
        render();
        break;
      case 'content-do-reset-all': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.contentSaving = true;
        state.admin.contentError = '';
        render();
        try {
          await fb.resetSiteContentToDefaultAdmin(state.hasCustomSiteOverride ? state.siteContent : null);
          if (state.hasCustomSiteOverride) state.admin.contentHasBackup = true;
          const fresh = cloneDefaultSiteContent();
          state.siteContent = fresh;
          state.hasCustomSiteOverride = false;
          state.admin.contentDraft = sanitizeSiteContent(fresh);
          state.admin.contentConfirmResetAll = false;
          state.admin.contentStatus = 'Restored original default website data! Your previous edits were backed up.';
        } catch {
          state.admin.contentError = 'Failed to restore original default data.';
        } finally {
          state.admin.contentSaving = false;
          render();
        }
        break;
      }
      case 'content-export-json': {
        const clean = sanitizeSiteContent(state.admin.contentDraft || state.siteContent);
        const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sunshine-site-content-${getTodayISO()}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        state.admin.contentStatus = 'Backup JSON downloaded.';
        render();
        break;
      }
      // --- Phase 2: Doctors Actions ---
      case 'doctors-set-lang':
        state.admin.doctorsEditLang = target.getAttribute('data-lang') || 'gu';
        render();
        break;
      case 'doctors-add': {
        const draft = sanitizeTeamContent(state.admin.doctorsDraft || state.teamContent, false);
        if (draft.doctors.length >= 12) {
          state.admin.doctorsError = 'Maximum 12 doctors allowed.';
          render();
          break;
        }
        const nid = `doc_${Date.now()}`;
        draft.doctors.push({
          id: nid,
          displayName: 'Dr. New Doctor',
          firstName: 'Dr. New',
          lastName: 'Doctor',
          name: { gu: 'ડૉ. નવા ડૉક્ટર', en: 'Dr. New Doctor', hi: 'डॉ. नए डॉक्टर' },
          degree: 'BAMS',
          registration: '',
          specialty: { gu: 'આયુર્વેદિક પરામર્શ અને નાડી પરીક્ષણ', en: 'Ayurvedic Consultation & Nadi Parikshan', hi: 'आयुर्वेदिक परामर्श एवं नाड़ी परीक्षण' },
          experience: { gu: 'અનુભવી આયુર્વેદ ચિકિત્સક', en: 'Experienced Ayurvedic Physician', hi: 'अनुभवी आयुर्वेद चिकित्सक' },
          languages: { gu: 'ગુજરાતી · હિન્દી · અંગ્રેજી', en: 'Gujarati · Hindi · English', hi: 'गुजराती · हिन्दी · अंग्रेज़ी' },
          teamPhoto: '',
          cardPhoto: '',
          bio: { gu: 'વ્યક્તિગત આયુર્વેદિક સારવાર.', en: 'Personalized root-cause Ayurvedic consultation.', hi: 'व्यक्तिगत आयुर्वेदिक उपचार।' },
          focusAreas: [],
        });
        state.admin.doctorsDraft = draft;
        render();
        break;
      }
      case 'doctors-remove': {
        const idx = Number(target.getAttribute('data-idx'));
        const draft = sanitizeTeamContent(state.admin.doctorsDraft || state.teamContent, false);
        if (draft.doctors.length > 1) {
          draft.doctors.splice(idx, 1);
          state.admin.doctorsDraft = draft;
          render();
        }
        break;
      }
      case 'doctors-move': {
        const idx = Number(target.getAttribute('data-idx'));
        const dir = Number(target.getAttribute('data-dir'));
        const draft = sanitizeTeamContent(state.admin.doctorsDraft || state.teamContent, false);
        const nextIdx = idx + dir;
        if (nextIdx >= 0 && nextIdx < draft.doctors.length) {
          const tmp = draft.doctors[idx];
          draft.doctors[idx] = draft.doctors[nextIdx];
          draft.doctors[nextIdx] = tmp;
          state.admin.doctorsDraft = draft;
          render();
        }
        break;
      }
      case 'doctors-reset-photo': {
        const idx = Number(target.getAttribute('data-idx'));
        const draft = sanitizeTeamContent(state.admin.doctorsDraft || state.teamContent, false);
        if (draft.doctors[idx]) {
          draft.doctors[idx].teamPhoto = resolveDoctorPhoto('', draft.doctors[idx].id);
          draft.doctors[idx].cardPhoto = draft.doctors[idx].teamPhoto;
          state.admin.doctorsDraft = draft;
          render();
        }
        break;
      }
      case 'doctors-save-backup': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.doctorsSaving = true;
        state.admin.doctorsError = '';
        render();
        try {
          await fb.saveTeamBackupAdmin(state.admin.doctorsDraft || state.teamContent);
          state.admin.doctorsHasBackup = true;
          state.admin.doctorsStatus = 'Doctors backup snapshot saved safely.';
        } catch {
          state.admin.doctorsError = 'Failed to save doctors backup.';
        } finally {
          state.admin.doctorsSaving = false;
          render();
        }
        break;
      }
      case 'doctors-restore-backup': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.doctorsSaving = true;
        state.admin.doctorsError = '';
        render();
        try {
          const bak = await fb.fetchTeamBackup();
          if (bak) {
            state.admin.doctorsDraft = sanitizeTeamContent(bak, false);
            state.admin.doctorsStatus = 'Backup loaded into editor. Click "Save Doctors & Founders" to publish.';
          } else {
            state.admin.doctorsHasBackup = false;
            state.admin.doctorsError = 'No backup snapshot found.';
          }
        } catch {
          state.admin.doctorsError = 'Failed to load backup.';
        } finally {
          state.admin.doctorsSaving = false;
          render();
        }
        break;
      }
      case 'doctors-confirm-reset-all':
        state.admin.doctorsConfirmResetAll = true;
        render();
        break;
      case 'doctors-cancel-reset-all':
        state.admin.doctorsConfirmResetAll = false;
        render();
        break;
      case 'doctors-do-reset-all': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.doctorsSaving = true;
        state.admin.doctorsError = '';
        render();
        try {
          await fb.resetTeamToDefaultAdmin(state.hasCustomTeamOverride ? state.teamContent : null);
          if (state.hasCustomTeamOverride) state.admin.doctorsHasBackup = true;
          const fresh = cloneDefaultTeamContent();
          state.teamContent = fresh;
          state.hasCustomTeamOverride = false;
          state.admin.doctorsDraft = sanitizeTeamContent(fresh, false);
          state.admin.doctorsConfirmResetAll = false;
          state.admin.doctorsStatus = 'Restored original default Doctors & Founders! Previous edits were backed up.';
        } catch {
          state.admin.doctorsError = 'Failed to restore original default data.';
        } finally {
          state.admin.doctorsSaving = false;
          render();
        }
        break;
      }
      case 'doctors-export-json': {
        const clean = sanitizeTeamContent(state.admin.doctorsDraft || state.teamContent, true);
        const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sunshine-doctors-${getTodayISO()}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        state.admin.doctorsStatus = 'Doctors backup JSON downloaded.';
        render();
        break;
      }
      // --- Phase 2: Gallery Actions ---
      case 'gallery-add-url': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        const rawUrl = String(state.admin.galleryNewUrl || '').trim();
        if (!/^https:\/\//i.test(rawUrl)) {
          state.admin.galleryError = 'Please enter a valid https:// image URL.';
          render();
          break;
        }
        state.admin.gallerySaving = true;
        state.admin.galleryError = '';
        state.admin.galleryStatus = '';
        render();
        try {
          const title = (state.admin.galleryNewTitle || 'Clinic Photo').trim().slice(0, 120);
          const caption = (state.admin.galleryNewCaption || '').trim().slice(0, 240);
          const saved = await fb.saveGalleryItemAdmin({
            id: `g_${Date.now()}`,
            title,
            caption,
            src: rawUrl,
            addedAt: Date.now(),
            aspectClass: 'aspect-[4/5]',
            objectPositionClass: 'object-center',
          });
          state.customGalleryItems = [saved, ...state.customGalleryItems];
          const draft = sanitizeGallerySettings(state.admin.galleryDraft || state.gallerySettings);
          draft.order = [saved.id, ...draft.order.filter((id) => id !== saved.id)];
          const savedSettings = await fb.saveGallerySettingsAdmin(draft);
          state.gallerySettings = savedSettings;
          state.hasCustomGalleryOverride = true;
          state.admin.galleryDraft = sanitizeGallerySettings(savedSettings);
          state.admin.galleryNewTitle = '';
          state.admin.galleryNewCaption = '';
          state.admin.galleryNewUrl = '';
          state.admin.galleryStatus = 'Photo URL added & published live!';
        } catch {
          state.admin.galleryError = 'Failed to add photo URL.';
        } finally {
          state.admin.gallerySaving = false;
          render();
        }
        break;
      }
      case 'gallery-move': {
        const id = target.getAttribute('data-id');
        const dir = Number(target.getAttribute('data-dir'));
        const draft = sanitizeGallerySettings(state.admin.galleryDraft || state.gallerySettings);
        const allIds = [];
        const seenIds = new Set();
        draft.order.forEach((x) => { if (!seenIds.has(x)) { allIds.push(x); seenIds.add(x); } });
        INITIAL_GALLERY.forEach((p) => { if (!seenIds.has(p.id)) { allIds.push(p.id); seenIds.add(p.id); } });
        state.customGalleryItems.forEach((c) => { if (!seenIds.has(c.id)) { allIds.push(c.id); seenIds.add(c.id); } });
        const idx = allIds.indexOf(id);
        const nextIdx = idx + dir;
        if (idx >= 0 && nextIdx >= 0 && nextIdx < allIds.length) {
          const tmp = allIds[idx];
          allIds[idx] = allIds[nextIdx];
          allIds[nextIdx] = tmp;
          draft.order = allIds;
          state.admin.galleryDraft = draft;
          render();
        }
        break;
      }
      case 'gallery-toggle-hide': {
        const id = target.getAttribute('data-id');
        const draft = sanitizeGallerySettings(state.admin.galleryDraft || state.gallerySettings);
        if (draft.hiddenDefaultIds.includes(id)) {
          draft.hiddenDefaultIds = draft.hiddenDefaultIds.filter((x) => x !== id);
        } else {
          draft.hiddenDefaultIds = [...draft.hiddenDefaultIds, id];
        }
        state.admin.galleryDraft = draft;
        render();
        break;
      }
      case 'gallery-confirm-delete':
        state.admin.galleryConfirmDeleteId = target.getAttribute('data-id');
        render();
        break;
      case 'gallery-cancel-delete':
        state.admin.galleryConfirmDeleteId = null;
        render();
        break;
      case 'gallery-do-delete': {
        const id = target.getAttribute('data-id');
        const fb = window.SunshineFirebase;
        if (!id || !fb) break;
        state.admin.gallerySaving = true;
        render();
        try {
          await fb.deleteGalleryItemAdmin(id);
          state.customGalleryItems = state.customGalleryItems.filter((c) => c.id !== id);
          const draft = sanitizeGallerySettings(state.admin.galleryDraft || state.gallerySettings);
          draft.order = draft.order.filter((x) => x !== id);
          const savedSettings = await fb.saveGallerySettingsAdmin(draft);
          state.gallerySettings = savedSettings;
          state.admin.galleryDraft = sanitizeGallerySettings(savedSettings);
          state.admin.galleryConfirmDeleteId = null;
          state.admin.galleryStatus = 'Custom photo deleted.';
        } catch {
          state.admin.galleryError = 'Could not delete custom photo.';
        } finally {
          state.admin.gallerySaving = false;
          render();
        }
        break;
      }
      case 'gallery-save-backup': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.gallerySaving = true;
        state.admin.galleryError = '';
        render();
        try {
          await fb.saveGallerySettingsBackupAdmin(state.admin.galleryDraft || state.gallerySettings);
          state.admin.galleryHasBackup = true;
          state.admin.galleryStatus = 'Gallery settings backup saved safely.';
        } catch {
          state.admin.galleryError = 'Failed to save gallery backup.';
        } finally {
          state.admin.gallerySaving = false;
          render();
        }
        break;
      }
      case 'gallery-restore-backup': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.gallerySaving = true;
        state.admin.galleryError = '';
        render();
        try {
          const bak = await fb.fetchGallerySettingsBackup();
          if (bak) {
            state.admin.galleryDraft = sanitizeGallerySettings(bak);
            state.admin.galleryStatus = 'Backup loaded into editor. Click "Save Gallery Order & Labels" to publish.';
          } else {
            state.admin.galleryHasBackup = false;
            state.admin.galleryError = 'No backup snapshot found.';
          }
        } catch {
          state.admin.galleryError = 'Failed to load backup.';
        } finally {
          state.admin.gallerySaving = false;
          render();
        }
        break;
      }
      case 'gallery-confirm-reset-all':
        state.admin.galleryConfirmResetAll = true;
        render();
        break;
      case 'gallery-cancel-reset-all':
        state.admin.galleryConfirmResetAll = false;
        render();
        break;
      case 'gallery-do-reset-all': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.gallerySaving = true;
        state.admin.galleryError = '';
        render();
        try {
          await fb.resetGallerySettingsToDefaultAdmin(state.hasCustomGalleryOverride ? state.gallerySettings : null);
          if (state.hasCustomGalleryOverride) state.admin.galleryHasBackup = true;
          const fresh = cloneDefaultGallerySettings();
          state.gallerySettings = fresh;
          state.hasCustomGalleryOverride = false;
          state.admin.galleryDraft = sanitizeGallerySettings(fresh);
          state.admin.galleryConfirmResetAll = false;
          state.admin.galleryStatus = 'Restored default gallery order, visibility & labels! Previous edits were backed up.';
        } catch {
          state.admin.galleryError = 'Failed to restore gallery defaults.';
        } finally {
          state.admin.gallerySaving = false;
          render();
        }
        break;
      }
      case 'gallery-export-json': {
        const clean = sanitizeGallerySettings(state.admin.galleryDraft || state.gallerySettings);
        const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sunshine-gallery-settings-${getTodayISO()}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        state.admin.galleryStatus = 'Gallery settings JSON downloaded.';
        render();
        break;
      }
      // --- Phase 2: FAQs Actions ---
      case 'faqs-set-lang':
        state.admin.faqsEditLang = target.getAttribute('data-lang') || 'gu';
        render();
        break;
      case 'faqs-add': {
        const items = sanitizeFaqs(state.admin.faqsDraft || state.faqs);
        if (items.length >= 40) {
          state.admin.faqsError = 'Maximum 40 FAQs allowed.';
          render();
          break;
        }
        items.push({
          id: `faq_${Date.now()}`,
          question: { gu: 'નવો પ્રશ્ન', en: 'New Question', hi: 'नया प्रश्न' },
          answer: { gu: 'જવાબ અહીં લખો.', en: 'Enter answer here.', hi: 'यहाँ उत्तर लिखें।' },
        });
        state.admin.faqsDraft = items;
        render();
        break;
      }
      case 'faqs-remove': {
        const idx = Number(target.getAttribute('data-idx'));
        const items = sanitizeFaqs(state.admin.faqsDraft || state.faqs);
        items.splice(idx, 1);
        state.admin.faqsDraft = items;
        render();
        break;
      }
      case 'faqs-move': {
        const idx = Number(target.getAttribute('data-idx'));
        const dir = Number(target.getAttribute('data-dir'));
        const items = sanitizeFaqs(state.admin.faqsDraft || state.faqs);
        const nextIdx = idx + dir;
        if (nextIdx >= 0 && nextIdx < items.length) {
          const tmp = items[idx];
          items[idx] = items[nextIdx];
          items[nextIdx] = tmp;
          state.admin.faqsDraft = items;
          render();
        }
        break;
      }
      case 'faqs-save-backup': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.faqsSaving = true;
        state.admin.faqsError = '';
        render();
        try {
          await fb.saveFaqsBackupAdmin(state.admin.faqsDraft || state.faqs);
          state.admin.faqsHasBackup = true;
          state.admin.faqsStatus = 'FAQs backup snapshot saved safely.';
        } catch {
          state.admin.faqsError = 'Failed to save FAQs backup.';
        } finally {
          state.admin.faqsSaving = false;
          render();
        }
        break;
      }
      case 'faqs-restore-backup': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.faqsSaving = true;
        state.admin.faqsError = '';
        render();
        try {
          const bak = await fb.fetchFaqsBackup();
          if (bak) {
            state.admin.faqsDraft = sanitizeFaqs(bak);
            state.admin.faqsStatus = 'Backup loaded into editor. Click "Save FAQs" to publish.';
          } else {
            state.admin.faqsHasBackup = false;
            state.admin.faqsError = 'No backup snapshot found.';
          }
        } catch {
          state.admin.faqsError = 'Failed to load backup.';
        } finally {
          state.admin.faqsSaving = false;
          render();
        }
        break;
      }
      case 'faqs-confirm-reset-all':
        state.admin.faqsConfirmResetAll = true;
        render();
        break;
      case 'faqs-cancel-reset-all':
        state.admin.faqsConfirmResetAll = false;
        render();
        break;
      case 'faqs-do-reset-all': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.faqsSaving = true;
        state.admin.faqsError = '';
        render();
        try {
          await fb.resetFaqsToDefaultAdmin(state.hasCustomFaqsOverride ? state.faqs : null);
          if (state.hasCustomFaqsOverride) state.admin.faqsHasBackup = true;
          const fresh = cloneDefaultFaqs();
          state.faqs = fresh;
          state.hasCustomFaqsOverride = false;
          state.admin.faqsDraft = sanitizeFaqs(fresh);
          state.admin.faqsConfirmResetAll = false;
          state.admin.faqsStatus = 'Restored original default FAQs! Previous edits were backed up.';
        } catch {
          state.admin.faqsError = 'Failed to restore original default FAQs.';
        } finally {
          state.admin.faqsSaving = false;
          render();
        }
        break;
      }
      case 'faqs-export-json': {
        const clean = sanitizeFaqs(state.admin.faqsDraft || state.faqs);
        const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sunshine-faqs-${getTodayISO()}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        state.admin.faqsStatus = 'FAQs backup JSON downloaded.';
        render();
        break;
      }
      // --- Phase 3: Treatments Actions ---
      case 'tr-set-lang':
        state.admin.treatmentsEditLang = target.getAttribute('data-lang') || 'gu';
        render();
        break;
      case 'tr-toggle': {
        const id = target.getAttribute('data-id');
        state.admin.treatmentsExpandedId = state.admin.treatmentsExpandedId === id ? null : id;
        render();
        break;
      }
      case 'tr-add': {
        const items = sanitizeTreatments(state.admin.treatmentsDraft || state.treatments, false);
        const id = `tr_${Date.now()}`;
        items.push({
          id,
          title: { gu: 'નવી સારવાર', en: 'New Treatment', hi: 'नया उपचार' },
          shortDesc: { gu: 'ટૂંકી માહિતી અહીં લખો.', en: 'Short description here.', hi: 'संक्षिप्त विवरण।' },
          category: 'core',
          spriteIndex: items.length % 6,
          isCoreCard: true,
          doshaNote: { gu: 'પ્રકૃતિ અનુસાર વ્યક્તિગત માર્ગદર્શન.', en: 'Personalized Prakriti guidance.', hi: 'प्रकृति अनुसार मार्गदर्शन।' },
          symptoms: [],
          careApproach: [],
          dietTips: { prefer: [], avoid: [] },
          durationNote: { gu: 'ડૉક્ટરની સલાહ મુજબ સમયગાળો.', en: 'Guided by physician review.', hi: 'चिकित्सक परामर्श अनुसार।' },
        });
        state.admin.treatmentsDraft = items;
        state.admin.treatmentsExpandedId = id;
        render();
        break;
      }
      case 'tr-remove': {
        const idx = Number(target.getAttribute('data-idx'));
        const items = sanitizeTreatments(state.admin.treatmentsDraft || state.treatments, false);
        if (items.length <= 1) break;
        items.splice(idx, 1);
        state.admin.treatmentsDraft = items;
        render();
        break;
      }
      case 'tr-move': {
        const idx = Number(target.getAttribute('data-idx'));
        const dir = Number(target.getAttribute('data-dir'));
        const items = sanitizeTreatments(state.admin.treatmentsDraft || state.treatments, false);
        const nextIdx = idx + dir;
        if (nextIdx >= 0 && nextIdx < items.length) {
          const tmp = items[idx];
          items[idx] = items[nextIdx];
          items[nextIdx] = tmp;
          state.admin.treatmentsDraft = items;
          render();
        }
        break;
      }
      case 'tr-clear-img': {
        const idx = Number(target.getAttribute('data-idx'));
        const items = sanitizeTreatments(state.admin.treatmentsDraft || state.treatments, false);
        if (items[idx]) {
          delete items[idx].image;
          state.admin.treatmentsDraft = items;
          render();
        }
        break;
      }
      case 'tr-save-backup': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.treatmentsSaving = true;
        state.admin.treatmentsError = '';
        render();
        try {
          await fb.saveTreatmentsBackupAdmin(state.admin.treatmentsDraft || state.treatments);
          state.admin.treatmentsHasBackup = true;
          state.admin.treatmentsStatus = 'Treatments backup snapshot saved!';
        } catch {
          state.admin.treatmentsError = 'Failed to save Treatments backup.';
        } finally {
          state.admin.treatmentsSaving = false;
          render();
        }
        break;
      }
      case 'tr-restore-backup': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.treatmentsSaving = true;
        state.admin.treatmentsError = '';
        render();
        try {
          const bak = await fb.fetchTreatmentsBackup();
          if (bak) {
            state.admin.treatmentsDraft = sanitizeTreatments(bak, false);
            state.admin.treatmentsStatus = 'Backup loaded into editor. Click "Save Treatments" to publish.';
          } else {
            state.admin.treatmentsHasBackup = false;
            state.admin.treatmentsError = 'No backup snapshot found.';
          }
        } catch {
          state.admin.treatmentsError = 'Failed to load backup.';
        } finally {
          state.admin.treatmentsSaving = false;
          render();
        }
        break;
      }
      case 'tr-confirm-reset-all':
        state.admin.treatmentsConfirmResetAll = true;
        render();
        break;
      case 'tr-cancel-reset-all':
        state.admin.treatmentsConfirmResetAll = false;
        render();
        break;
      case 'tr-do-reset-all': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.treatmentsSaving = true;
        state.admin.treatmentsError = '';
        render();
        try {
          await fb.resetTreatmentsToDefaultAdmin(state.hasCustomTreatmentsOverride ? state.treatments : null);
          if (state.hasCustomTreatmentsOverride) state.admin.treatmentsHasBackup = true;
          const fresh = cloneDefaultTreatments();
          state.treatments = fresh;
          state.hasCustomTreatmentsOverride = false;
          state.admin.treatmentsDraft = sanitizeTreatments(fresh, false);
          state.admin.treatmentsConfirmResetAll = false;
          state.admin.treatmentsStatus = 'Restored original default Treatments! Previous edits were backed up.';
        } catch {
          state.admin.treatmentsError = 'Failed to restore original default Treatments.';
        } finally {
          state.admin.treatmentsSaving = false;
          render();
        }
        break;
      }
      case 'tr-export-json': {
        const clean = sanitizeTreatments(state.admin.treatmentsDraft || state.treatments, true);
        const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sunshine-treatments-${getTodayISO()}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        state.admin.treatmentsStatus = 'Treatments backup JSON downloaded.';
        render();
        break;
      }
      // --- Phase 3: Guide Videos Actions ---
      case 'vid-set-lang':
        state.admin.videosEditLang = target.getAttribute('data-lang') || 'gu';
        render();
        break;
      case 'vid-toggle': {
        const id = target.getAttribute('data-id');
        state.admin.videosExpandedId = state.admin.videosExpandedId === id ? null : id;
        render();
        break;
      }
      case 'vid-add': {
        const items = sanitizeGuideVideos(state.admin.videosDraft || state.guideVideos, false);
        const id = `vid_${Date.now()}`;
        items.push({
          id,
          title: { gu: 'નવો વિડિયો', en: 'New Video', hi: 'नया वीडियो' },
          summary: { gu: 'દર્દીનો અનુભવ વિડિયો.', en: 'Patient experience video.', hi: 'मरीज़ का अनुभव वीडियो।' },
          duration: '0:45',
          poster: '',
          videoUrl: '',
          relatedTopicId: '',
          thumbPosition: 'top',
        });
        state.admin.videosDraft = items;
        state.admin.videosExpandedId = id;
        render();
        break;
      }
      case 'vid-remove': {
        const idx = Number(target.getAttribute('data-idx'));
        const items = sanitizeGuideVideos(state.admin.videosDraft || state.guideVideos, false);
        items.splice(idx, 1);
        state.admin.videosDraft = items;
        render();
        break;
      }
      case 'vid-move': {
        const idx = Number(target.getAttribute('data-idx'));
        const dir = Number(target.getAttribute('data-dir'));
        const items = sanitizeGuideVideos(state.admin.videosDraft || state.guideVideos, false);
        const nextIdx = idx + dir;
        if (nextIdx >= 0 && nextIdx < items.length) {
          const tmp = items[idx];
          items[idx] = items[nextIdx];
          items[nextIdx] = tmp;
          state.admin.videosDraft = items;
          render();
        }
        break;
      }
      case 'vid-save-backup': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.videosSaving = true;
        state.admin.videosError = '';
        render();
        try {
          await fb.saveGuideVideosBackupAdmin(state.admin.videosDraft || state.guideVideos);
          state.admin.videosHasBackup = true;
          state.admin.videosStatus = 'Guide Videos backup snapshot saved!';
        } catch {
          state.admin.videosError = 'Failed to save Guide Videos backup.';
        } finally {
          state.admin.videosSaving = false;
          render();
        }
        break;
      }
      case 'vid-restore-backup': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.videosSaving = true;
        state.admin.videosError = '';
        render();
        try {
          const bak = await fb.fetchGuideVideosBackup();
          if (bak) {
            state.admin.videosDraft = sanitizeGuideVideos(bak, false);
            state.admin.videosStatus = 'Backup loaded into editor. Click "Save Guide Videos" to publish.';
          } else {
            state.admin.videosHasBackup = false;
            state.admin.videosError = 'No backup snapshot found.';
          }
        } catch {
          state.admin.videosError = 'Failed to load backup.';
        } finally {
          state.admin.videosSaving = false;
          render();
        }
        break;
      }
      case 'vid-confirm-reset-all':
        state.admin.videosConfirmResetAll = true;
        render();
        break;
      case 'vid-cancel-reset-all':
        state.admin.videosConfirmResetAll = false;
        render();
        break;
      case 'vid-do-reset-all': {
        const fb = window.SunshineFirebase;
        if (!fb) break;
        state.admin.videosSaving = true;
        state.admin.videosError = '';
        render();
        try {
          await fb.resetGuideVideosToDefaultAdmin(state.hasCustomGuideVideosOverride ? state.guideVideos : null);
          if (state.hasCustomGuideVideosOverride) state.admin.videosHasBackup = true;
          const fresh = cloneDefaultGuideVideos();
          state.guideVideos = fresh;
          state.hasCustomGuideVideosOverride = false;
          state.admin.videosDraft = sanitizeGuideVideos(fresh, false);
          state.admin.videosConfirmResetAll = false;
          state.admin.videosStatus = 'Restored original default Guide Videos! Previous edits were backed up.';
        } catch {
          state.admin.videosError = 'Failed to restore original default Guide Videos.';
        } finally {
          state.admin.videosSaving = false;
          render();
        }
        break;
      }
      case 'vid-export-json': {
        const clean = sanitizeGuideVideos(state.admin.videosDraft || state.guideVideos, true);
        const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sunshine-guide-videos-${getTodayISO()}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        state.admin.videosStatus = 'Guide Videos backup JSON downloaded.';
        render();
        break;
      }
      // --- Media Compressor Actions ---
      case 'mc-set-mode':
        state.admin.mcMode = target.getAttribute('data-mode') || 'image';
        render();
        break;
      case 'mc-img-preset': {
        const pid = target.getAttribute('data-preset');
        const p = IMAGE_COMPRESS_PRESETS.find((x) => x.id === pid);
        if (!p) break;
        state.admin.mcImgPreset = pid;
        state.admin.mcImgMaxWidth = p.maxWidth;
        state.admin.mcImgQuality = Math.round(p.quality * 100);
        if (state.admin.mcImgFile) {
          state.admin.mcImgBusy = true;
          state.admin.mcImgError = '';
          render();
          compressImageAdvanced(state.admin.mcImgFile, {
            maxWidth: p.maxWidth,
            quality: p.quality,
            format: state.admin.mcImgFormat || 'image/webp',
          }).then((res) => { state.admin.mcImgResult = res; })
            .catch(() => { state.admin.mcImgError = 'Could not compress image.'; })
            .finally(() => { state.admin.mcImgBusy = false; render(); });
        } else {
          render();
        }
        break;
      }
      case 'mc-img-run': {
        if (!state.admin.mcImgFile) break;
        state.admin.mcImgBusy = true;
        state.admin.mcImgError = '';
        render();
        try {
          state.admin.mcImgResult = await compressImageAdvanced(state.admin.mcImgFile, {
            maxWidth: Number(state.admin.mcImgMaxWidth) || 960,
            quality: (Number(state.admin.mcImgQuality) || 74) / 100,
            format: state.admin.mcImgFormat || 'image/webp',
          });
        } catch {
          state.admin.mcImgError = 'Could not compress image.';
        } finally {
          state.admin.mcImgBusy = false;
          render();
        }
        break;
      }
      case 'mc-img-download': {
        const r = state.admin.mcImgResult;
        const f = state.admin.mcImgFile;
        if (!r || !f) break;
        const base = f.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 48) || 'image';
        triggerBlobDownload(r.blob, `${base}-compressed.${r.ext}`);
        break;
      }
      case 'mc-vid-preset':
        state.admin.mcVidPreset = target.getAttribute('data-preset') || 'balanced';
        render();
        break;
      case 'mc-vid-run': {
        const f = state.admin.mcVidFile;
        if (!f || state.admin.mcVidBusy) break;
        const p = VIDEO_COMPRESS_PRESETS.find((x) => x.id === state.admin.mcVidPreset) || VIDEO_COMPRESS_PRESETS[1];
        if (state.admin.mcVidResult && state.admin.mcVidResult.objectUrl) {
          URL.revokeObjectURL(state.admin.mcVidResult.objectUrl);
        }
        state.admin.mcVidResult = null;
        state.admin.mcVidError = '';
        state.admin.mcVidProgress = 0;
        state.admin.mcVidBusy = true;
        const ac = new AbortController();
        state.admin.mcVidAbort = ac;
        render();
        try {
          state.admin.mcVidResult = await compressVideoInBrowser(
            f,
            { maxSide: p.maxSide, videoBitsPerSecond: p.videoBitsPerSecond, audioBitsPerSecond: p.audioBitsPerSecond, fps: p.fps },
            (pct) => { state.admin.mcVidProgress = pct; render(); },
            ac.signal
          );
        } catch (err) {
          const msg = err && err.message ? err.message : 'Video compression failed.';
          if (msg !== 'Compression cancelled.') state.admin.mcVidError = msg;
        } finally {
          state.admin.mcVidBusy = false;
          state.admin.mcVidAbort = null;
          render();
        }
        break;
      }
      case 'mc-vid-cancel':
        if (state.admin.mcVidAbort) {
          state.admin.mcVidAbort.abort();
          state.admin.mcVidAbort = null;
        }
        state.admin.mcVidBusy = false;
        state.admin.mcVidProgress = 0;
        render();
        break;
      case 'mc-vid-poster': {
        const f = state.admin.mcVidFile;
        if (!f) break;
        state.admin.mcPosterBusy = true;
        state.admin.mcVidError = '';
        render();
        try {
          state.admin.mcPosterResult = await captureVideoPoster(f, 0.5, 480);
        } catch {
          state.admin.mcVidError = 'Could not extract poster frame from this video.';
        } finally {
          state.admin.mcPosterBusy = false;
          render();
        }
        break;
      }
      case 'mc-poster-download': {
        const r = state.admin.mcPosterResult;
        const f = state.admin.mcVidFile;
        if (!r || !f) break;
        const base = f.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 48) || 'poster';
        triggerBlobDownload(r.blob, `${base}-poster.${r.ext}`);
        break;
      }
      case 'mc-vid-download': {
        const r = state.admin.mcVidResult;
        const f = state.admin.mcVidFile;
        if (!r || !f) break;
        const base = f.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 48) || 'video';
        triggerBlobDownload(r.blob, `${base}-compressed.${r.ext}`);
        break;
      }
      case 'admin-set-date-mode':
        state.admin.dateFilterMode = target.getAttribute('data-mode');
        render();
        break;
      case 'admin-download-pdf': {
        if (state.admin.pdfDownloadingId) break;
        const id = target.getAttribute('data-id');
        const apt = state.admin.appointments.find((a) => a.id === id);
        if (!apt) break;
        state.admin.pdfDownloadingId = apt.id;
        render();
        downloadTicketPdf(apt, state.config, state.lang).finally(() => {
          state.admin.pdfDownloadingId = null;
          render();
        });
        break;
      }
      case 'admin-confirm-delete':
        state.admin.confirmDeleteId = target.getAttribute('data-id');
        render();
        break;
      case 'admin-cancel-delete':
        state.admin.confirmDeleteId = null;
        render();
        break;
      case 'admin-do-delete': {
        const id = target.getAttribute('data-id');
        const apt = state.admin.appointments.find((a) => a.id === id);
        if (!apt || !window.SunshineFirebase) break;
        state.admin.busyAptId = apt.id;
        render();
        try {
          await window.SunshineFirebase.deleteAppointmentAdmin(apt);
          state.admin.confirmDeleteId = null;
        } catch (err) {
          console.error(err);
          state.admin.dataError = 'Failed to delete appointment.';
        } finally {
          state.admin.busyAptId = null;
          render();
        }
        break;
      }
      case 'admin-rev-star': {
        const starVal = Number(target.getAttribute('data-star'));
        if (starVal >= 1 && starVal <= 5) {
          state.admin.reviewStars = starVal;
          render();
        }
        break;
      }
      case 'admin-rev-toggle': {
        const id = target.getAttribute('data-id');
        const r = state.admin.reviews.find((x) => x.id === id);
        if (r && window.SunshineFirebase) {
          window.SunshineFirebase.updateReviewAdmin(r.id, !r.approved, Boolean(r.verifiedByClinic)).catch(() => {});
        }
        break;
      }
      case 'admin-rev-verify': {
        const id = target.getAttribute('data-id');
        const r = state.admin.reviews.find((x) => x.id === id);
        if (r && window.SunshineFirebase) {
          window.SunshineFirebase.updateReviewAdmin(r.id, r.approved, !r.verifiedByClinic).catch(() => {});
        }
        break;
      }
      case 'admin-rev-del': {
        const id = target.getAttribute('data-id');
        if (id && window.SunshineFirebase) {
          window.SunshineFirebase.deleteReviewAdmin(id).catch(() => {});
        }
        break;
      }
      case 'admin-revoke-email': {
        const email = target.getAttribute('data-email');
        if (email && window.SunshineFirebase) {
          window.SunshineFirebase.removeAdminEmail(email).catch(() => {});
        }
        break;
      }
      case 'toggle-menu':
        state.mobileMenuOpen = !state.mobileMenuOpen;
        render();
        break;
      case 'close-menu':
        state.mobileMenuOpen = false;
        render();
        break;
      case 'set-lang':
        state.lang = target.getAttribute('data-lang');
        persistAll();
        render();
        break;
      case 'copy-address':
        navigator.clipboard?.writeText(state.config.addressEn).catch(() => {});
        state.addressCopied = true;
        render();
        setTimeout(() => { state.addressCopied = false; render(); }, 2200);
        break;
      case 'open-dosha':
        state.wellnessTab = 'dosha';
        render();
        scrollToId('wellness');
        break;
      case 'book-doctor':
        state.form.doctorId = target.getAttribute('data-id');
        state.activeBookingId = null;
        persistAll();
        render();
        scrollToId('book');
        break;
      case 'view-treatment':
        state.activeTreatmentId = target.getAttribute('data-id');
        render();
        break;
      case 'book-topic':
        state.form.topic = target.getAttribute('data-topic');
        state.activeTreatmentId = null;
        state.activeBookingId = null;
        persistAll();
        render();
        scrollToId('book');
        break;
      case 'bm-set-view':
        state.bodyMapViewSide = target.getAttribute('data-side') === 'back' ? 'back' : 'front';
        render();
        break;
      case 'bm-toggle-view':
        if (state.bodyMapViewSide === 'front') {
          state.bodyMapViewSide = 'back';
          state.bodyMapZoneId = 'spine';
        } else {
          state.bodyMapViewSide = 'front';
          if (state.bodyMapZoneId === 'spine') state.bodyMapZoneId = 'digestion';
        }
        render();
        break;
      case 'bm-select-zone': {
        const zId = target.getAttribute('data-zone');
        const zone = BODY_MAP_ZONES.find((item) => item.id === zId);
        if (zone) {
          state.bodyMapZoneId = zone.id;
          if (!zone.coords[state.bodyMapViewSide]) {
            state.bodyMapViewSide = zone.defaultView;
          }
          render();
        }
        break;
      }
      case 'bm-book-zone': {
        const zone = BODY_MAP_ZONES.find((item) => item.id === state.bodyMapZoneId) || BODY_MAP_ZONES[0];
        state.form.topic = t(zone.bookingTopic, state.lang);
        state.activeBookingId = null;
        persistAll();
        render();
        scrollToId('book');
        break;
      }
      case 'set-wellness-tab':
        state.wellnessTab = target.getAttribute('data-tab');
        render();
        break;
      case 'answer-dosha': {
        const q = target.getAttribute('data-q');
        const d = target.getAttribute('data-dosha');
        state.doshaAnswers[q] = d;
        render();
        if (state.doshaStep < DOSHA_QUESTIONS.length - 1) {
          setTimeout(() => { state.doshaStep = Math.min(DOSHA_QUESTIONS.length - 1, state.doshaStep + 1); render(); }, 150);
        }
        break;
      }
      case 'dosha-prev':
        state.doshaStep = Math.max(0, state.doshaStep - 1);
        render();
        break;
      case 'dosha-next':
        state.doshaStep = Math.min(DOSHA_QUESTIONS.length - 1, state.doshaStep + 1);
        render();
        break;
      case 'dosha-jump':
        state.doshaStep = Number(target.getAttribute('data-idx'));
        render();
        break;
      case 'reset-dosha':
        state.doshaAnswers = {};
        state.doshaStep = 0;
        render();
        break;
      case 'attach-dosha': {
        const counts = { vata: 0, pitta: 0, kapha: 0 };
        Object.values(state.doshaAnswers).forEach((d) => { counts[d] += 1; });
        const domKey = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
        state.form.doshaResult = `${DOSHA_PROFILES[domKey].name.en} (V:${counts.vata}/P:${counts.pitta}/K:${counts.kapha})`;
        state.activeBookingId = null;
        persistAll();
        render();
        scrollToId('book');
        break;
      }
      case 'book-weight':
        state.form.topic = t({ gu: 'વજન નિયંત્રણ', en: 'Weight Management', hi: 'वजन नियंत्रण' }, state.lang);
        state.activeBookingId = null;
        persistAll();
        render();
        scrollToId('book');
        break;
      case 'clear-dosha':
        state.form.doshaResult = '';
        render();
        break;
      case 'download-pdf': {
        if (state.pdfDownloading) break;
        const id = target.getAttribute('data-id');
        const rec = state.appointments.find((a) => a.id === id) || getActiveBooking();
        if (!rec) break;
        state.pdfDownloading = true;
        render();
        downloadTicketPdf(rec, state.config, state.lang).finally(() => {
          state.pdfDownloading = false;
          render();
        });
        break;
      }
      case 'mark-wa-sent':
        state.leftForWhatsApp = true;
        break;
      case 'view-ticket':
        state.activeBookingId = target.getAttribute('data-id');
        state.historyOpen = false;
        persistAll();
        render();
        scrollToId('book');
        break;
      case 'dismiss-booking-banner':
        state.bannerDismissed = true;
        render();
        break;
      case 'new-booking':
        state.activeBookingId = null;
        state.returnedFromWhatsApp = false;
        state.form.notes = '';
        persistAll();
        render();
        break;
      case 'open-history':
        state.historyOpen = true;
        render();
        break;
      case 'cancel-apt': {
        const id = target.getAttribute('data-id');
        state.appointments = state.appointments.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a));
        if (state.activeBookingId === id) {
          state.activeBookingId = null;
          state.returnedFromWhatsApp = false;
        }
        persistAll();
        render();
        break;
      }
      case 'set-showcase':
        state.playingGuideId = null;
        state.showcasePanel = target.getAttribute('data-panel');
        render();
        break;
      case 'play-guide-video':
        state.playingGuideId = target.getAttribute('data-id');
        render();
        break;
      case 'guide-prev': {
        const videos = Array.isArray(state.guideVideos) ? state.guideVideos : GUIDE_VIDEOS;
        if (videos.length) {
          state.playingGuideId = null;
          state.guideIndex = (state.guideIndex - 1 + videos.length) % videos.length;
          state.shouldScrollGuideThumb = true;
        }
        render();
        break;
      }
      case 'guide-next': {
        const videos = Array.isArray(state.guideVideos) ? state.guideVideos : GUIDE_VIDEOS;
        if (videos.length) {
          state.playingGuideId = null;
          state.guideIndex = (state.guideIndex + 1) % videos.length;
          state.shouldScrollGuideThumb = true;
        }
        render();
        break;
      }
      case 'guide-set':
        state.playingGuideId = null;
        state.guideIndex = Number(target.getAttribute('data-idx'));
        state.shouldScrollGuideThumb = true;
        render();
        break;
      case 'rev-prev': {
        const len = state.reviews.filter((r) => r.approved).length;
        if (len) state.reviewIndex = (state.reviewIndex - 1 + len) % len;
        render();
        break;
      }
      case 'rev-next': {
        const len = state.reviews.filter((r) => r.approved).length;
        if (len) state.reviewIndex = (state.reviewIndex + 1) % len;
        render();
        break;
      }
      case 'toggle-faq': {
        const id = target.getAttribute('data-id');
        state.openFaqId = state.openFaqId === id ? '' : id;
        render();
        break;
      }
      case 'open-lightbox':
        state.lightboxId = target.getAttribute('data-id');
        render();
        break;
      case 'lightbox-prev': {
        const effGal = getEffectiveGallery();
        const len = effGal.length;
        const idx = effGal.findIndex((g) => g.id === state.lightboxId);
        if (len && idx >= 0) {
          state.lightboxId = effGal[(idx - 1 + len) % len].id;
          render();
        }
        break;
      }
      case 'lightbox-next': {
        const effGal = getEffectiveGallery();
        const len = effGal.length;
        const idx = effGal.findIndex((g) => g.id === state.lightboxId);
        if (len && idx >= 0) {
          state.lightboxId = effGal[(idx + 1) % len].id;
          render();
        }
        break;
      }
      case 'open-studio':
        state.studioOpen = true;
        render();
        break;
      case 'set-studio-tab':
        state.studioTab = target.getAttribute('data-tab');
        render();
        break;
      case 'toggle-rev': {
        const id = target.getAttribute('data-id');
        state.reviews = state.reviews.map((r) => (r.id === id ? { ...r, approved: !r.approved } : r));
        persistAll();
        render();
        break;
      }
      case 'del-rev': {
        const id = target.getAttribute('data-id');
        state.reviews = state.reviews.filter((r) => r.id !== id);
        persistAll();
        render();
        break;
      }
      case 'del-gal': {
        const id = target.getAttribute('data-id');
        state.gallery = state.gallery.filter((g) => g.id !== id);
        persistAll();
        render();
        break;
      }
      case 'install-pwa': {
        if (state.pwa.deferredPrompt) {
          const promptEvt = state.pwa.deferredPrompt;
          promptEvt.prompt();
          promptEvt.userChoice.then((res) => {
            if (res && res.outcome === 'accepted') {
              state.pwa.isInstalled = true;
              state.pwa.deferredPrompt = null;
              state.mobileMenuOpen = false;
              render();
            }
          }).catch(() => {});
        } else if (state.pwa.isIOS) {
          state.pwa.iosGuideOpen = true;
          state.mobileMenuOpen = false;
          render();
        }
        break;
      }
      case 'close-modals':
      case 'close-modals-bg':
        state.activeTreatmentId = null;
        state.historyOpen = false;
        state.lightboxId = null;
        state.studioOpen = false;
        state.pwa.iosGuideOpen = false;
        render();
        break;
    }
  });

  // --- FIREBASE PUBLIC & ADMIN LIFECYCLE SYNC ---
  let publicReviewsUnsub = null;
  let adminAuthUnsub = null;
  let adminAptsUnsub = null;
  let adminReviewsUnsub = null;
  let adminEmailsUnsub = null;

  function startPublicFirebaseSync() {
    const fb = window.SunshineFirebase;
    if (!fb) return;

    fb.fetchPublicClinicConfig(state.config).then((remoteCfg) => {
      state.config = remoteCfg;
      if (!isAdminRoute()) render();
    }).catch(() => {});

    fb.fetchPublicSiteContent().then((res) => {
      state.siteContent = res.content;
      state.hasCustomSiteOverride = res.hasCustomOverride;
      if (!isAdminRoute()) render();
    }).catch(() => {});

    fb.fetchPublicTeamContent().then((res) => {
      state.teamContent = res.team;
      state.hasCustomTeamOverride = res.hasCustomOverride;
      if (!isAdminRoute()) render();
    }).catch(() => {});

    fb.fetchPublicGalleryData().then((res) => {
      state.gallerySettings = res.settings;
      state.customGalleryItems = res.customItems;
      state.hasCustomGalleryOverride = res.hasCustomOverride;
      if (!isAdminRoute()) render();
    }).catch(() => {});

    fb.fetchPublicFaqs().then((res) => {
      state.faqs = res.faqs;
      state.hasCustomFaqsOverride = res.hasCustomOverride;
      if (state.faqs.length && !state.faqs.some((f) => f.id === state.openFaqId)) {
        state.openFaqId = state.faqs[0].id;
      }
      if (!isAdminRoute()) render();
    }).catch(() => {});

    fb.fetchPublicTreatments().then((res) => {
      state.treatments = res.treatments;
      state.hasCustomTreatmentsOverride = res.hasCustomOverride;
      if (!isAdminRoute()) render();
    }).catch(() => {});

    fb.fetchPublicGuideVideos().then((res) => {
      state.guideVideos = res.guideVideos;
      state.hasCustomGuideVideosOverride = res.hasCustomOverride;
      if (state.guideVideos.length && state.guideIndex >= state.guideVideos.length) {
        state.guideIndex = 0;
        state.playingGuideId = null;
      }
      if (!isAdminRoute()) render();
    }).catch(() => {});

    if (publicReviewsUnsub) {
      publicReviewsUnsub();
      publicReviewsUnsub = null;
    }
    publicReviewsUnsub = fb.subscribeApprovedReviews((remoteReviews) => {
      const seen = new Set(remoteReviews.map((r) => r.id));
      const seededOnly = INITIAL_REVIEWS.filter((r) => !seen.has(r.id));
      state.reviews = [...remoteReviews, ...seededOnly];
      if (!isAdminRoute()) render();
    });
  }

  function stopAdminDataListeners() {
    if (adminAptsUnsub) { adminAptsUnsub(); adminAptsUnsub = null; }
    if (adminReviewsUnsub) { adminReviewsUnsub(); adminReviewsUnsub = null; }
    if (adminEmailsUnsub) { adminEmailsUnsub(); adminEmailsUnsub = null; }
  }

  function startAdminDataListeners() {
    stopAdminDataListeners();
    const fb = window.SunshineFirebase;
    if (!fb) return;
    state.admin.dataError = '';
    fb.fetchSiteContentBackup().then((bak) => {
      state.admin.contentHasBackup = Boolean(bak);
      if (isAdminRoute() && state.admin.activeNav === 'layout') render();
    }).catch(() => {});
    fb.fetchTeamBackup().then((bak) => {
      state.admin.doctorsHasBackup = Boolean(bak);
      if (isAdminRoute() && state.admin.activeNav === 'doctors') render();
    }).catch(() => {});
    fb.fetchGallerySettingsBackup().then((bak) => {
      state.admin.galleryHasBackup = Boolean(bak);
      if (isAdminRoute() && state.admin.activeNav === 'gallery') render();
    }).catch(() => {});
    fb.fetchFaqsBackup().then((bak) => {
      state.admin.faqsHasBackup = Boolean(bak);
      if (isAdminRoute() && state.admin.activeNav === 'faqs') render();
    }).catch(() => {});
    fb.fetchTreatmentsBackup().then((bak) => {
      state.admin.treatmentsHasBackup = Boolean(bak);
      if (isAdminRoute() && state.admin.activeNav === 'treatments') render();
    }).catch(() => {});
    fb.fetchGuideVideosBackup().then((bak) => {
      state.admin.videosHasBackup = Boolean(bak);
      if (isAdminRoute() && state.admin.activeNav === 'videos') render();
    }).catch(() => {});
    adminAptsUnsub = fb.subscribeAllAppointmentsAdmin(
      (items) => {
        state.admin.appointments = items;
        if (isAdminRoute()) render();
      },
      (err) => {
        console.error(err);
        state.admin.dataError = 'Could not load bookings from Firestore.';
        if (isAdminRoute()) render();
      }
    );
    adminReviewsUnsub = fb.subscribeAllReviewsAdmin(
      (items) => {
        state.admin.reviews = items;
        if (isAdminRoute()) render();
      },
      (err) => console.error(err)
    );
    if (state.admin.isOwner) {
      adminEmailsUnsub = fb.subscribeAdminEmails(
        (items) => {
          state.admin.adminEmails = items;
          if (isAdminRoute()) render();
        },
        (err) => console.error(err)
      );
    }
  }

  function syncAdminPanelLifecycle() {
    if (!isAdminRoute()) {
      stopAdminDataListeners();
      if (adminAuthUnsub) {
        adminAuthUnsub();
        adminAuthUnsub = null;
      }
      return;
    }
    const fb = window.SunshineFirebase;
    if (!fb) {
      state.admin.authReady = false;
      return;
    }
    if (!adminAuthUnsub) {
      state.admin.authReady = false;
      adminAuthUnsub = fb.onAuthChange(({ user, isAdmin, isOwner }) => {
        state.admin.user = user;
        state.admin.isAdmin = isAdmin;
        state.admin.isOwner = isOwner;
        state.admin.authReady = true;
        if (user && isAdmin && isAdminRoute()) {
          startAdminDataListeners();
        } else {
          stopAdminDataListeners();
          state.admin.appointments = [];
          state.admin.reviews = [];
          state.admin.adminEmails = [];
        }
        if (isAdminRoute()) render();
      });
    }
  }

  function handleRouteChange() {
    syncAdminPanelLifecycle();
    render();
  }
  let popupHistorySeq = 0;
  let popupHistoryToken = null;
  let popupInitialHash = '';
  let popupClosedByPop = false;

  function readModalToken(st) {
    return st && typeof st === 'object' && typeof st.__sunshineModal === 'string'
      ? st.__sunshineModal
      : undefined;
  }

  function hasAnyOpenPopup() {
    return Boolean(
      state.activeTreatmentId ||
      state.historyOpen ||
      state.lightboxId ||
      state.studioOpen ||
      state.mobileMenuOpen ||
      state.pwa.iosGuideOpen
    );
  }

  function syncPopupBackHistory() {
    const isOpen = hasAnyOpenPopup();
    if (isOpen && !popupHistoryToken) {
      const token = `sunshine-modal-${++popupHistorySeq}-${Date.now()}`;
      const base =
        window.history.state && typeof window.history.state === 'object'
          ? window.history.state
          : {};
      popupHistoryToken = token;
      popupInitialHash = window.location.hash;
      popupClosedByPop = false;
      window.history.pushState({ ...base, __sunshineModal: token }, '');
    } else if (!isOpen && popupHistoryToken) {
      const prevToken = popupHistoryToken;
      const prevHash = popupInitialHash;
      const wasPop = popupClosedByPop;
      popupHistoryToken = null;
      popupClosedByPop = false;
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
  }

  window.addEventListener('hashchange', handleRouteChange);
  window.addEventListener('popstate', (e) => {
    if (popupHistoryToken && readModalToken(e.state) !== popupHistoryToken) {
      popupClosedByPop = true;
      state.activeTreatmentId = null;
      state.historyOpen = false;
      state.lightboxId = null;
      state.studioOpen = false;
      state.mobileMenuOpen = false;
      state.pwa.iosGuideOpen = false;
      render();
      return;
    }
    handleRouteChange();
  });
  window.addEventListener('dhanvantari-book-topic', (e) => {
    const topic = e.detail?.topic || '';
    if (topic) state.form.topic = topic;
    state.activeBookingId = null;
    persistAll();
    render();
    scrollToId('book');
  });

  window.addEventListener('sunshine-firebase-ready', () => {
    startPublicFirebaseSync();
    syncAdminPanelLifecycle();
    if (isAdminRoute()) render();
  });

  if (window.SunshineFirebase) {
    startPublicFirebaseSync();
    syncAdminPanelLifecycle();
  }

  function handleReturnFromWhatsApp() {
    if (document.visibilityState === 'visible' && state.leftForWhatsApp && getActiveBooking()) {
      state.leftForWhatsApp = false;
      state.returnedFromWhatsApp = true;
      render();
    }
  }
  document.addEventListener('visibilitychange', handleReturnFromWhatsApp);
  window.addEventListener('focus', handleReturnFromWhatsApp);
  window.addEventListener('blur', () => {
    const active = getActiveBooking();
    if (active && active.whatsappSharedAt) state.leftForWhatsApp = true;
  });

  window.addEventListener('keydown', (e) => {
    if (!state.lightboxId) return;
    const effGal = getEffectiveGallery();
    const len = effGal.length;
    const idx = effGal.findIndex((g) => g.id === state.lightboxId);
    if (e.key === 'Escape') {
      state.lightboxId = null;
      render();
    } else if (e.key === 'ArrowRight' && len && idx >= 0) {
      state.lightboxId = effGal[(idx + 1) % len].id;
      render();
    } else if (e.key === 'ArrowLeft' && len && idx >= 0) {
      state.lightboxId = effGal[(idx - 1 + len) % len].id;
      render();
    }
  });

  // PWA Install Prompt, Connectivity & Service Worker
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.pwa.deferredPrompt = e;
    if (!isAdminRoute()) render();
  });
  window.addEventListener('appinstalled', () => {
    state.pwa.isInstalled = true;
    state.pwa.deferredPrompt = null;
    if (!isAdminRoute()) render();
  });
  window.addEventListener('online', () => {
    state.pwa.isOnline = true;
    if (!isAdminRoute()) render();
  });
  window.addEventListener('offline', () => {
    state.pwa.isOnline = false;
    if (!isAdminRoute()) render();
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    });
  }

  // Initial render
  render();
})();

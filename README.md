# Sunshine Ayurveda Clinic — Surat

Official web application for **Sunshine Ayurveda Clinic** (Sarthana Jakatnaka, Surat) — featuring multilingual patient support (**ગુજરાતી / English / हिंदी**), authentic Ayurvedic care guides, free Nadi Parikshan details, interactive wellness tools, and WhatsApp-ready appointment booking.

---

## Features

- **Trilingual Support (`ગુજરાતી` · `EN` · `हिंदी`)** — Instant language switching across the entire website, persisted in browser `localStorage`.
- **Live IST Clinic Status** — Real-time OPD status badge based on Indian Standard Time (`10:00 AM – 12:30 PM` & `3:30 PM – 7:00 PM`) plus one-click address copy and Google Maps directions.
- **Founders & Doctors Section** — Profiles and registration details for **Dr. Chandrika Ladumor** (`BAMS (GAU) · Reg. GB I 21835`) and **Dr. Feni Mavani** (`BAMS (GAU) · Reg. GB I 26026`) with quick-book triggers.
- **Ayurvedic Treatments Directory** — Filterable by category (`Digestive`, `Women's Care`, `Joint & Pain`, `Lifestyle`) and searchable by keyword, with modal guides covering symptoms, consultation approach, *Pathya* (helpful foods), and *Apathya* (foods to limit).
- **Nadi Parikshan Overview** — Step-by-step introduction to traditional wrist-pulse diagnosis included free with consultation.
- **Interactive Wellness Tools**
  - **Dosha / Prakriti Quiz** — 3-step self-assessment with percentage breakdown and one-click attachment to the booking form.
  - **Asian-Indian BMI Calculator** — Evaluates BMI against Asian-Indian health thresholds (`18.5 – 22.9 kg/m²`) with tailored recommendations.
- **Smart Appointment Booking** — Select doctor, concern, consultation mode (`In-Clinic`, `Online Video`, `Phone Call`), date, and OPD slot to generate a booking reference slip with direct WhatsApp send, `.ics` calendar download, printable pass, and local booking history.
- **Doctor Guidance Videos & Patient Reviews** — Swipeable video player + verified patient reviews carousel, plus an interactive review submission form (text & optional photo).
- **Clinic Gallery, FAQ & Footer** — Responsive photo gallery with lightbox, expandable FAQs, quick contact numbers, Google Maps link, and official Instagram & YouTube links.
- **Responsive Mobile-First Layout** — Zero horizontal overflow across mobile, tablet, and desktop viewports, with a compact mobile Call / WhatsApp / Book bar.

---

## Project Structure

This repository contains both the **React + Vite** source application and a **zero-build standalone HTML/CSS/JS** version used for GitHub Pages deployment:

```text
.
├── .github/workflows/
│   └── deploy-pages.yml      # GitHub Actions workflow deploying ./html-css-js
├── html-css-js/              # Standalone static site (zero build step required)
│   ├── .nojekyll
│   ├── assets/               # Optimized clinic WebP assets & transparent logo
│   ├── data.js               # Multilingual clinic copy, doctors, treatments, FAQs
│   ├── index.html            # Entry HTML page
│   ├── script.js             # Complete interactive application logic
│   └── style.css             # Compiled Tailwind CSS bundle
├── src/                      # React + TypeScript + Vite source
│   ├── assets/clinic/        # Clinic images & logo
│   ├── components/           # Modular UI sections (HeaderHero, Team, Treatments, etc.)
│   ├── data/clinicData.ts    # Multilingual content & clinic config
│   ├── utils/clinicHelpers.ts# IST clock, BMI, WhatsApp URL & .ics helpers
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

---

## Getting Started Locally

### Option 1: Standalone HTML / CSS / JS (Fastest)

No Node.js or build tools are required. Open `html-css-js/index.html` directly in your browser, or serve it with any static server:

```bash
npx serve html-css-js
```

### Option 2: React + Vite Development

**Prerequisites:** Node.js 20+

```bash
# Install dependencies
npm install

# Start development server on http://localhost:3000
npm run dev

# Type-check & lint
npm run lint

# Build production bundle to dist/
npm run build
```

> **Note:** If you modify UI styles in `src/`, rebuild with `npm run build` and copy the generated stylesheet to `html-css-js/style.css` to keep the standalone static site synchronized.

---

## Deploying to GitHub Pages

Automatic deployment is configured via `.github/workflows/deploy-pages.yml`:

1. Push this repository to `main` or `master` on GitHub.
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Every push to `main`/`master` will automatically publish `./html-css-js` to your live GitHub Pages URL.

---

## Clinic Information & Links

- **Address:** 3rd Floor, Prime Shoppers, Near Rajpat Party Plot, Opp. Infinity Baug, Sarthana Jakatnaka, Surat
- **OPD Timings:** Morning `10:00 AM – 12:30 PM` · Evening `3:30 PM – 7:00 PM` (IST)
- **Phone / WhatsApp:** `+91 95375 31791` · `+91 94296 21753`
- **Google Maps:** [Open Location](https://maps.app.goo.gl/mN8NNS1zcH54LvQd7)
- **Instagram:** [@\_sunshine\_ayurveda\_](https://www.instagram.com/_sunshine_ayurveda_/?hl=en)
- **YouTube:** [@SunshineAyurveda1](https://www.youtube.com/@SunshineAyurveda1)

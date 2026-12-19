# CIVISTA Portal (`civista-webs2`) — GPTC Meenangadi

Public-facing website for **CIVISTA**, the Civil Engineering Association of **Government Polytechnic College Meenangadi** (Wayanad, Kerala), including the dedicated `/techfest` architectural blueprint deck, `/gallery`, `/notices`, `/labs`, `/committee`, `/faculty`, `/lensfed`, `/recruiters`, `/links`, `/feedback`, and `/admin`.

*(The earlier portal version is kept separately in [civista-webs1](../civista-webs1).)*

---

## Tech Stack

- **Frontend:** React 18 + Vite + Tailwind CSS 3 + React Router v6 (SPA)
- **Backend Services (Client-side):** Firebase Firestore, Firebase Authentication (Email/Password), Firebase Storage
- **Hosting:** Vercel (`vercel.json` SPA rewrite included)

---

## First-Time Setup

### 1. Create the Firebase Project

1. Open [Firebase Console](https://console.firebase.google.com/) and create a new project.
2. **Authentication:** Go to **Build → Authentication → Sign-in method**, enable **Email/Password**, and create admin users under **Users → Add user**.
3. **Firestore Database:** Go to **Build → Firestore Database → Create database**, and start in **production mode**.
4. **Storage:** Go to **Build → Storage → Get started** to enable image uploads from `/admin`.
5. **Web App Config:** Under **Project Settings → Your apps → Web (`</>`)**, register a web app and copy the six Firebase config values.

### 2. Deploy or Paste Security Rules

The exact rules live in [`firestore.rules`](firestore.rules) and [`storage.rules`](storage.rules) (and `firebase.json` maps both):

- In **Firestore Database → Rules**, paste the contents of `firestore.rules` (covers `portal_slideshow`, `portal_gallery`, `portal_notices`, `portal_committee`, `portal_faculty`, `portal_labs`, `portal_fests`, `portal_recruiters`, `portal_useful_links`, `portal_fest_events`, `portal_fest_config`, `portal_config`, `portal_feedback`, and `portal_registrations`) and publish.
- In **Storage → Rules**, paste the contents of `storage.rules` and publish.

### 3. Configure Authorised Admin Emails & Environment Variables

1. Add authorised Firebase Auth email addresses to `ADMIN_EMAILS` in `src/lib/constants.js` (default: `admin@gptcmeenangadi.ac.in`).
2. Copy `.env.example` to `.env.local` for local development and fill in all six `VITE_FIREBASE_*` values.

> Before `.env.local` is configured, `/admin` runs in Temporary Local Preview Mode (`admin@gptcmeenangadi.ac.in` / `civista-admin`) backed by browser `localStorage`/`sessionStorage`. Once all `VITE_FIREBASE_*` environment variables are set, `/admin` switches automatically to real Firebase Authentication and Firestore.

---

## Deploying to GitHub & Vercel

1. Push this directory (`civista-webs2`) to a new GitHub repository.
2. Import the GitHub repository into [Vercel](https://vercel.com/):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add all six `VITE_FIREBASE_*` environment variables in Vercel **Project Settings → Environment Variables**.
4. Deploy (`vercel.json` handles SPA routing for all routes).

---

## Admin Controls (`/admin`)

- **Content Tabs (`CollectionEditor`):** `Slideshow`, `Gallery`, `Notices`, `Committee`, `Faculty`, `Labs`, `Tech Fest`, `Tech Fest Events`, `Recruiters`, `Useful Links` — add, edit, upload images, hide/show, or delete entries.
- **Contact & Social:** Edit the top bar & footer email address, phone number, and Instagram/YouTube/LinkedIn/Website icon redirect URLs (stored in `portal_config/contact`).
- **Visibility:** Show or hide individual pages (`/labs`, `/techfest`, `/gallery`, `/notices`, `/about`, and all `/committee`..`/feedback` Association pages) plus Home/Header sections cleanly.
- **Registrations & Fest Config:** Filter Tech Fest entries, confirm status, export `.csv`, switch between the built-in `/techfest/register` form and a Google Form URL, or open/close registrations.

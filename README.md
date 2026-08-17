# Bia Party RSVP

A mobile-first, jungle-themed invitation and RSVP website for Bia's birthday party.

Guests log in with a **login + 4-digit PIN** (no account creation), view their invitation,
and submit an RSVP (attending, food choices, allergies). The admin manages every invitation
and RSVP from a dashboard at `/#/admin`, protected by Firebase Authentication.

- **Frontend:** React + Vite + React Router (`HashRouter`), deployed to **GitHub Pages**
- **Backend:** Firebase Firestore + Cloud Functions (callable), Firebase Authentication (admin only)
- **Email:** [Resend](https://resend.com), called only from Cloud Functions (never from the browser)

---

## Requirements

- Node.js 20+
- npm
- A Firebase project (Blaze plan — required for Cloud Functions with secrets)
- A [Resend](https://resend.com) account
- The [Firebase CLI](https://firebase.google.com/docs/cli): `npm install -g firebase-tools`
- A GitHub account with push access to this repository

---

## Installation

```bash
git clone https://github.com/witleyseong/biaParty.git
cd biaParty
npm install
```

---

## Firebase Setup

1. Go to the [Firebase Console](https://console.firebase.google.com) and open (or create) your project.
2. Add a **Web App** if you haven't already:
   `Project Settings → General → Your apps → Web App`
3. Copy the Firebase SDK config values — you'll need them in the next step.
4. Enable **Firestore Database** (production mode is fine — rules are provided in this repo).
5. Enable **Cloud Functions** (requires the Blaze pay-as-you-go plan).

This project is already configured for Firebase project **`biaparty-f5c21`** (see `.firebaserc`).
If you use a different project, update `.firebaserc`.

---

## Where to Paste Firebase Credentials

Firebase **Web App config** (`apiKey`, `authDomain`, etc.) is safe to ship in the frontend bundle —
it identifies your project, it is not a secret. It goes in a `.env.local` file for local development:

```bash
cp .env.example .env.local
```

Edit `.env.local` and paste the values from
`Firebase Console → Project Settings → General → Your apps → Web App → SDK setup and configuration → Config`:

```env
VITE_FIREBASE_API_KEY=AQUI_COLO_MINHA_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=AQUI_COLO_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID=AQUI_COLO_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=AQUI_COLO_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID=AQUI_COLO_SENDER_ID
VITE_FIREBASE_APP_ID=AQUI_COLO_APP_ID
```

`src/lib/firebase.js` reads these via `import.meta.env.VITE_*`. `.env.local` is git-ignored and
never committed — see [GitHub Secrets](#github-secrets) for how the CI build gets these same values.

**Never** put a Firebase **Service Account** key, a Resend API key, or any other private credential
in this file or anywhere under `src/` — those belong only in Firebase Functions secrets (below).

---

## Firestore Setup

Two collections are used, both created automatically the first time a document is written:

- **`invitations`** — one document per guest family (child name, parent name, login, PIN,
  party details, `parentEmail` — starts empty, `responded` flag).
- **`responses`** — one document per invitation (same document ID as the invitation), holding
  the RSVP answer (attending, sandwich, bread, crisps, allergies, timestamps).

Deploy the security rules and indexes:

```bash
firebase login
firebase use --add   # select biaparty-f5c21 (or your project)
firebase deploy --only firestore:rules,firestore:indexes
```

`firestore.rules` allows read/write **only** to an authenticated Firebase user (the admin).
Guests never sign in to Firebase — they reach their invitation and submit RSVPs exclusively
through the `getInvitation` / `submitRsvp` Cloud Functions, which use the Admin SDK and are
not subject to these rules. This keeps the guest list from being publicly listable while
keeping the whole setup simple.

---

## Authentication Setup

Admin login uses Firebase Authentication (Email/Password) — there is no public sign-up flow.

1. `Firebase Console → Authentication → Sign-in method → Email/Password → Enable`
2. `Firebase Console → Authentication → Users → Add user` — create your own admin account
   with your email and a password.
3. Sign in at `https://biabirthday.co.uk/#/admin` with those credentials.

See [Creating the Admin Account](#creating-the-admin-account) for more detail.

---

## Resend Setup

1. Create a free account at [resend.com](https://resend.com).
2. Verify a sending domain (or use Resend's test domain while developing).
3. Create an API key: `Resend Dashboard → API Keys → Create API Key`.

The API key is used **only** inside Cloud Functions (`functions/src/index.js` via
`RESEND_API_KEY`) — it is never bundled into the frontend.

---

## Firebase Functions Secrets

Cloud Functions read three secrets at runtime (Firebase Secret Manager — never committed to git):

```bash
firebase login
firebase use --add

firebase functions:secrets:set RESEND_API_KEY
# paste your Resend key when prompted, e.g. re_xxxxxxxxxxxxxxxxx

firebase functions:secrets:set ADMIN_NOTIFICATION_EMAIL
# the email address that should receive "New RSVP" notifications, e.g. meuemail@example.com

firebase functions:secrets:set RESEND_FROM_EMAIL
# the verified "from" address/name, e.g. Bia's Party <party@meudominio.com>
```

| Secret | Example value |
|---|---|
| `RESEND_API_KEY` | `re_xxxxxxxxxxxxxxxxx` |
| `ADMIN_NOTIFICATION_EMAIL` | `meuemail@example.com` |
| `RESEND_FROM_EMAIL` | `Bia's Party <party@meudominio.com>` |

`RESEND_FROM_EMAIL` must use a domain you've verified in Resend (or Resend's sandbox domain
for testing). Never commit these values anywhere in the repository.

---

## Local Development

```bash
git clone https://github.com/witleyseong/biaParty.git
cd biaParty
npm install
cp .env.example .env.local
# paste your Firebase Web App config into .env.local
npm run dev
```

The app runs at `http://localhost:5173/`. Since it uses `HashRouter`, the admin dashboard is at
`http://localhost:5173/#/admin`.

To run Cloud Functions locally against the emulator:

```bash
cd functions
npm install
firebase emulators:start --only functions,firestore
```

To seed one sample invitation (`login: sarah`, `pin: 1234`) for testing, see
`functions/scripts/seed.js` (requires a local service account key — never commit it).

---

## GitHub Pages Deployment

The frontend deploys automatically via GitHub Actions (`.github/workflows/deploy.yml`) on every
push to `main`:

```text
git push
  → GitHub Actions
    → npm ci
    → npm run build   (base: '/', reads VITE_* from GitHub Secrets)
    → upload dist/
    → publish to GitHub Pages
```

`vite.config.js` sets `base: '/'` (the site is served from a custom domain's root, not a
`/biaParty/` subpath), and the app uses `HashRouter` so client-side routes (`/#/admin`) survive
a hard refresh on GitHub Pages without any server-side rewrite rules. `public/CNAME` tells
GitHub Pages which custom domain to serve.

Live site: **https://biabirthday.co.uk/**
(the default `https://witleyseong.github.io/biaParty/` URL auto-redirects here once the
custom domain is verified in GitHub Pages settings)

### Custom domain (biabirthday.co.uk)

Two things need to point at each other — GitHub needs to know the domain, and the domain's
DNS needs to point at GitHub:

1. **In this repo**: `public/CNAME` already contains `biabirthday.co.uk`, and
   `GitHub Repository → Settings → Pages → Custom domain` should show the same.
2. **At your domain registrar (IONOS)**, add these DNS records for `biabirthday.co.uk`:
   - Four `A` records at the apex (`@`) pointing to GitHub Pages' IPs:
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - If you also want `www.biabirthday.co.uk` to work, add a `CNAME` record for `www`
     pointing to `witleyseong.github.io`
3. DNS propagation can take anywhere from a few minutes to a few hours. GitHub Pages
   automatically provisions an HTTPS certificate for the domain once it verifies.

---

## GitHub Secrets

The GitHub Actions build needs the same `VITE_FIREBASE_*` values as your local `.env.local`.
Add them once at:

`GitHub Repository → Settings → Secrets and variables → Actions → New repository secret`

| Secret name | Value |
|---|---|
| `VITE_FIREBASE_API_KEY` | from Firebase Web App config |
| `VITE_FIREBASE_AUTH_DOMAIN` | from Firebase Web App config |
| `VITE_FIREBASE_PROJECT_ID` | from Firebase Web App config |
| `VITE_FIREBASE_STORAGE_BUCKET` | from Firebase Web App config |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | from Firebase Web App config |
| `VITE_FIREBASE_APP_ID` | from Firebase Web App config |

These are Firebase **Web App** identifiers, not secrets in the security sense (they're visible
in any deployed Firebase web app's bundle) — but they still need to be supplied to the CI build
since `.env.local` is git-ignored and not present on GitHub's runners.

You'll also need to enable GitHub Pages once, manually (see [Troubleshooting](#troubleshooting)
if the first deploy fails with a Pages-not-enabled error):

`GitHub Repository → Settings → Pages → Build and deployment → Source → GitHub Actions`

---

## Firebase Backend Deployment

The frontend is **not** deployed with Firebase Hosting — only Firestore rules/indexes and
Cloud Functions are deployed to Firebase:

```bash
firebase login
firebase use --add   # select biaparty-f5c21

# make sure the three secrets above are set first, then:
firebase deploy --only functions,firestore:rules,firestore:indexes
```

---

## Creating the Admin Account

There is no public admin sign-up — you create your own account directly in the Firebase Console:

1. `Firebase Console → Authentication → Sign-in method → Email/Password → Enable` (if not already).
2. `Firebase Console → Authentication → Users → Add user`.
3. Enter your email and a password.
4. Sign in at `https://biabirthday.co.uk/#/admin`.

---

## Troubleshooting

**"We couldn't find an invitation with those details"**
The login/PIN pair doesn't match any invitation. Check for typos, or confirm the invitation
was actually created in the Admin Dashboard.

**Admin dashboard shows a permission error**
Make sure Firestore rules have been deployed (`firebase deploy --only firestore:rules`) and
that you are signed in with an account created in `Authentication → Users`.

**RSVP saved but no email arrived**
The RSVP is always saved to Firestore first — email sending is a best-effort step after that.
Check `firebase functions:log` for Resend errors (invalid API key, unverified sending domain,
etc.). The guest sees "Your RSVP was saved successfully, but we couldn't send the confirmation
email" in this case, so no data is ever lost.

**GitHub Pages shows a 404 after refreshing `/admin`**
This shouldn't happen — the app uses `HashRouter` (`/#/admin`), which doesn't depend on
server-side rewrites. If you see a raw 404, confirm the URL includes the `#`.

**GitHub Actions build fails on `npm run build`**
Confirm all six `VITE_FIREBASE_*` repository secrets are set (see [GitHub Secrets](#github-secrets)).

**First GitHub Pages deploy fails with "Pages site not found" / 404 from `deploy-pages`**
GitHub Pages must be switched to "GitHub Actions" as its source once, manually, before the
first deploy can succeed: `Settings → Pages → Build and deployment → Source → GitHub Actions`.

---

## Project Structure

```text
biaParty/
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD
├── functions/                     # Cloud Functions (getInvitation, submitRsvp)
│   ├── src/index.js
│   ├── src/email.js                # Resend HTML email templates
│   └── scripts/seed.js             # optional local sample-data seeder
├── src/
│   ├── components/                 # OptionCard, modals, badges, decor
│   ├── pages/                      # Login, Invitation, Success, AdminLogin, AdminDashboard
│   ├── lib/                        # firebase.js, guestSession.js, adminData.js, format.js
│   ├── styles/                     # theme.css, components.css
│   ├── App.jsx                     # HashRouter routes
│   └── main.jsx
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── .firebaserc
├── .env.example
├── public/CNAME                    # biabirthday.co.uk
└── vite.config.js                  # base: '/'
```

---

## What's Not Included On Purpose

- No Firebase Hosting (GitHub Pages hosts the frontend).
- No public sign-up for guests or admins — invitations and the admin account are both
  created manually.
- No parent email collected upfront — it's supplied by the parent on their first RSVP.

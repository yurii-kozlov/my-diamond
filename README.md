# Для тебе ❤️ — "Reasons Why I Love You"

A Tinder-style card deck: each card is one reason. At the end there is a final
card, "Свайпни вправо, якщо ти моя" ("Swipe right if you're mine"), followed by a letter.

Next.js 16 (App Router) + React + TypeScript, Tailwind CSS v4, Framer Motion,
PWA (custom service worker + `app/manifest.ts`), deployed on Vercel.

## Running locally

```bash
npm i
cp .env.example .env.local   # then set your code: ACCESS_CODE=1234
npm run dev                  # http://localhost:3000
```

To open it from a phone on the same Wi‑Fi, run `npm run dev -- -H 0.0.0.0` and
visit `http://<your-computer-IP>:3000`.

| command | what it does |
|---|---|
| `npm run build` | production build (includes type checking) |
| `npm start` | runs the production build (the service worker / offline mode works here) |
| `npm run typecheck` | type checking only |
| `npm run icons` | regenerates the PNG icons from `public/icons/heart.svg` |

## Deploying to Vercel

1. Push the project to GitHub (preferably a **private** repository — `src/server/cards.ts` contains personal texts).
2. On [vercel.com](https://vercel.com) → **Add New… → Project** → import the repository.
   The Framework Preset is detected as **Next.js** — nothing to change.
3. **Settings → Environment Variables** → add `ACCESS_CODE` with your code (Production, and optionally Preview).
4. **Deployments → Redeploy** so the variable is picked up.

Alternative without GitHub: run `npx vercel` in the project folder, then
`npx vercel env add ACCESS_CODE` and `npx vercel --prod`.

## Editing the texts

All cards, the letter and the compliments live in **`src/server/cards.ts`** (the `CARDS`
array, the `LETTER` string and the `COMPLIMENTS` array — one compliment is shown in a small
celebration after every 5 cards; they repeat in a loop if there are more milestones than compliments). The file is marked with `import 'server-only'`: it runs only on the
server and is returned by `POST /api/cards` only after the correct code is entered —
it never ends up in the client bundle (if it is accidentally imported from client
code, the build fails). Any number of cards works — the counter and progress bar adapt.

The final card and welcome screen texts are in `src/components/FinalCard.tsx` and
`src/components/Welcome.tsx`. The UI language is Ukrainian.

## How it works

- `src/app/api/cards/route.ts` — code check (constant-time comparison + a delay on wrong attempts).
- `src/app/ClientApp.tsx` — the app renders in the browser only (it uses localStorage) and registers `public/sw.js`.
- `src/components/CodeGate.tsx` — code entry screen; the code and cards are cached in `localStorage`,
  so the code is only entered once, and the home-screen app works offline.
- `src/components/Deck.tsx` + `SwipeCard.tsx` — the deck, swipes (threshold: 120px offset or velocity 500), buttons, undo.
- `src/components/FinalCard.tsx` — the final card, the runaway 😏 button, confetti.
- `src/components/Letter.tsx` — the envelope and letter, "Add to Home Screen" instructions.
- `src/hooks/useProgress.ts` — persists the current card index and whether the finale was completed.
- `public/sw.js` — offline cache. Bump `VERSION` after changing it.

## A note on code security

A 4-digit code (`DDMM`) can in theory be brute-forced. For better protection use
6–8 characters (e.g. `DDMMYY`). To "log out" on a device, clear the site data in the browser.

# Palate (Team Outlier, SANKALP 2.0 Round 1 prototype)

A social food diary for India. Log where you eat, give the spot and every dish an honest verdict
(Skip · Okay-ish · Get It · Must Try), and share your go-to order. The flow is modelled on Letterboxd
and Moctale: spot pages like film pages, a diary, lists, follows and a friends feed.

**This is a demo.** All spots, reviews and users are fictional. There is no backend: seed data lives in
`data/`, and anything you create is saved in your browser's localStorage.

## Run it locally

Needs Node.js 20 or newer. Extract the zip with Windows Explorer "Extract All" or 7-Zip.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Enter any valid mobile number (e.g. 98765 43210), any 6-digit code and your name, then pick a city and follow a few regulars. "Fill this step for me" under the form does each step for you.

Production check: `npm run build && npm start`.

## Deploy to Vercel (free tier, no environment variables)

1. Push this folder to a GitHub repo. `.gitignore` already skips `node_modules` and `.next`.
2. vercel.com → **Add New → Project → Import** the repo. Leave every setting on its default. **Deploy**.
3. Open the URL on a phone and run the demo script once.
4. To start fresh before a demo: Profile → Settings → hold **Hold to reset demo data** for a second.

## 60-second demo script

0. **Landing (10s):** open `/`. The logo loader plays once per browser tab (open a new tab to see it again). Hover the dish accordion, drag the
   stars-versus-verdicts handle, flip the theme switch in the corner (dark is the default). Press **Start tasting**.
1. **Sign in (10s):** number → 6-digit code → your name → pick **Hyderabad** → Follow all → Start exploring.
2. **Home (8s):** New from friends, Popular this week, Hidden gems (community-added carts).
3. **Dish ranking (6s):** tap the **Biryani** chip: every biryani in the city ranked by % loved.
4. **Spot page (20s):** open *Lantern Lane Biryani House*. The meter is the exact vote split, never stars.
   **What to order** card. Dishes tab with the Skip box. Reviews tab → **From friends** / **Verified only**.
   Top reviewers' picks with credibility scores.
5. **Log (12s):** open *Kothapet Dum Pukht Biryani* → tap **Must Try** in the action panel (one-tap verdict),
   then **Log a visit with dishes** → tick Mutton dum biryani → Must Try → GPS → Save. The meter count goes up.
6. **Share (6s):** Share verdict card → Download PNG.

## Pages

| URL | What |
|---|---|
| `/` | Public landing page (intro, dish accordion, stars versus verdicts, how it works, cities) |
| `/login`, `/welcome` | Phone → OTP → name, then city picker and follow suggestions |
| `/home` | Signed-in home for your city |
| `/explore` | All spots in the city: search, sort, filters, grid/map toggle |
| `/spot?id=hyd-01` | Spot page |
| `/dish?q=biryani` | Dish ranking across the city |
| `/log` | Log a visit (also opens as a modal from any spot page) |
| `/friends` | Friends activity and people to follow |
| `/profile`, `/user?id=u01` | Profiles: favourites, recent visits, diary, reviews, want to try, lists, likes |
| `/lists`, `/list?id=…` | Lists |
| `/share?id=…` | Square verdict card, downloadable as PNG |
| `/add-spot` | Add a community spot (pending until 3 check-ins) |

Routes use `?id=` rather than `[id]` folders so the project extracts cleanly with any unzip tool.

## How it works

| Where | What |
|---|---|
| `data/spots-*.ts` | 40 hand-written spots with full menus |
| `data/spots-more.ts` | 80 more spots, one line each (30 per city in total) |
| `data/kinds.ts` | Kinds of place (biryani house, tiffin centre, chaat cart…) with dish banks and defaults |
| `data/photos.ts` | Dish photos from Pexels (free licence), ~6 per category, rotated across spots |
| `data/generate.ts` | Seeded generator: turns dish hints into votes and 5–12 reviews per spot, plus addresses |
| `data/users.ts`, `data/lists.ts` | 40 fictional users + the demo user, 8 curated lists |
| `components/user/Avatar.tsx` | Illustrated avatars (DiceBear Notionists, CC0), generated in the browser, never real photos |
| `lib/selectors.ts` | Every rule: vote split, what to order, rankings, gems, trending, open now, dish search, taste match |
| `lib/store.tsx` | One localStorage key (`palate:v2`): login, city, visits, follows, likes, want to try, lists, added spots |

Rules worth knowing:
- **Vote split** = base votes + every review's verdict + your one-tap verdict (replaced once you log a visit).
- **What to order** = the well-loved dishes with the most Must Try votes.
- **Most loved** sort = share of Get It + Must Try, weighted by number of verdicts.
- **Hidden gems** = under 500 verdicts and ≥ 40% Must Try.
- **Trending** = most reviews in the 3 weeks before the newest review.
- **Taste match** = overlap in cuisines you both like + agreement on spots you both reviewed.

Photos load from images.pexels.com. If a photo fails, the card tries the next photo in the same category, then falls back to a gradient with an emoji.

The demo notice can be closed with its ×; it then shrinks to a "Demo data" pill in the corner that brings it back,
so every page still says the data is fictional.

Theme: dark by default, light from the switch in the navbar. The choice is kept in localStorage (`palate:theme`) and applied
before the first paint by a small inline script in `app/layout.tsx`, so there is no flash.

Motion (in `components/motion/`, built on the `motion` package):

| Interaction | Where |
|---|---|
| Theme switch with squash and a circular reveal (View Transitions API) | Navbar, landing, login |
| Tab pill that stretches as it glides | Bottom nav, desktop nav, spot/friends/profile tabs |
| Button that fills while it works, then confirms | Login steps, Save to diary, Download PNG |
| Hold to confirm | Reset demo data, Sign out, remove from a list |
| Magnetic button | Landing CTA, desktop "Log a visit" |
| Liquid heart | Like on a spot page |
| Verdict picker pill with a rubber-band spring | Everywhere a verdict is picked |
| Shared photo morph | Explore grid → spot page |
| Origin-aware city menu, expanding search | Desktop navbar |
| Logo loader: the four bars pulse while photos load, then the gold bar fills the screen | First visit to `/` |
| Word-by-word heading reveal | Every page title and section heading |
| Sort menu that grows from its button, cards that glide to their new order | Explore |
| Follow button that resizes and rings, review hearts that burst, counts that roll | Everywhere |
| Count-up numbers and meters that grow in | Spot verdict, profile stats, dish rankings |
| Tilting spotlight card | Home |
| Rise-in on every route change, press feedback on every button | Whole app |

All motion is switched off when the system asks for reduced motion.

Simulated: OTP login, GPS/QR/UPI verification, AI summaries (pre-written).

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · react-leaflet + OpenStreetMap tiles · html-to-image ·
lucide-react icons · motion. Fonts (Bricolage Grotesque for display, Geist for text, both SIL Open Font License) are
bundled in `app/fonts`; `assets/BricolageGrotesque-Bold.ttf` is used for the link-preview image (`app/opengraph-image.tsx`).

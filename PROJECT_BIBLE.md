# wakefieldwrites.com — Project Bible

This is the running record for rebuilding wakefieldwrites.com. Every session works from this doc and updates it before finishing. It's also mirrored into the "Pulling the Thread" Claude Project so it's visible from any device.

---

## 1. Why this project exists

The old wakefieldwrites.com was built on Base44 (a no-code AI app builder). Kyler stopped paying for Base44, so the site went down. Rather than resubscribe, he's rebuilding it himself on infrastructure he owns outright: VS Code (editor), GitHub (version control + source of truth), Vercel (hosting/deploy), Supabase (database, if/when needed). Kyler owns the wakefieldwrites.com domain already.

**Cost after rebuild:** just domain renewal + PayPal's normal transaction fees. No monthly platform fee.

## 2. What the site needs to do

Confirmed with Kyler on 2026-08-27:

- **Online store** for his book, using PayPal Buttons (no full e-commerce backend needed — PayPal hosts the transaction)
- **Home base for his writing** — positions Kyler as a writer/author, not just a book landing page
- **Funnel to his Human Species Project (HSP) Substack** — writing/blog section links out to Substack rather than hosting posts natively (decided 2026-08-27: fastest path, Substack stays source of truth)
- Open to it growing into a **general personal/creator hub** advertising his other projects, with writing front and center

## 3. Key decisions log

| Date | Decision |
|---|---|
| 2026-08-27 | Rebuild stack: Next.js + GitHub + Vercel + Supabase (Supabase only if/when dynamic features are needed — not required for launch) |
| 2026-08-27 | Blog approach: funnel to Substack, not a native CMS |
| 2026-08-27 | No Base44 export — costs another month's subscription to access, so building fresh instead |
| 2026-08-27 | Site copy/design theme pulled directly from the *Pulling the Thread* manuscript (project docs), not generic placeholder text |
| 2026-08-27 | Build location: `C:\Users\wakin\wakefieldwrites` on Kyler's machine (device: kylerwakefield), built via the device bridge / device_bash where possible |
| 2026-10-04 | Site scope reaffirmed as book-store + writing home + HSP funnel + Korale linked as "other project," NOT a broader founder-identity hub — Korale stays a single card in "Other Projects," not duplicated elsewhere on `/projects` |
| 2026-10-04 | New weekly "Insights" SEO section approved — short keyword-targeted pages derived from each week's Substack post, not new essays; designed to drive search traffic to wakefieldwrites.com itself rather than just linking out |
| 2026-10-04 | PayPal-access tradeoff: declined reauthorizing the Supabase MCP connector to reach the Wakefield Writes org (risked disrupting Korale's separate, currently-more-important Supabase access) — chose a protected API endpoint + Kyler-owned secret instead for the Insights weekly draft submission |
| 2026-10-04 | Insights drafting goes fully automatic inside the app (Vercel Cron Sunday night + Anthropic API with web search), drafts only — Kyler reviews/publishes |
| 2026-10-04 | `/insights` becomes the hub for all author news: Substack teasers + book updates + personal updates (new `category` field) |
| 2026-10-04 | Discovered this bible's claude.ai-Project copy and the local machine's copy (written directly by Claude Code at the end of its own sessions) had drifted apart since the project started; reconciled both into one file this session — see the process note in §7 |
| 2026-10-26 | Add an AI chat assistant to wakefieldwrites.com as a live demo for Kyler's new client-services business (adding features to clients' existing sites). Scope: site + book/articles, describes rather than argues, no opinions; chats saved and viewable in admin; separate Anthropic key + spend limit; built as a reusable module |
| 2026-10-26 | Reader accounts approved: email magic-link sign-in (Google later), order tracking, order/welcome emails plus opt-in book news and opt-in News-post emails (sent by button, never automatically), from Kyler Wakefield <kyler@wakefieldwrites.com>, verified-buyer review badge. Built AFTER the PayPal fixes are live |

## 4. The book (source material for site copy)

**Title:** Pulling the Thread: Perception, Control, and the System Behind Everything
**Author:** Kyler Wakefield
**Published:** Amazon, June 2026 (ASIN B0H2HL3WDK)

Core thesis: a documented, sourced argument that the same architecture of control — Education, Finance, Religion, Media, and Law — has been used across every empire and era in recorded history to manage perception and belief, not through secret conspiracy but through open, self-sustaining systems. The book is structured to mirror that architecture, moving from global scale down to the personal, then handing the reader five tools back (attention, money, identity, voice, community) in the final chapter.

Tone: plain language, no academic gatekeeping, evidence-first ("this book builds a picture, it does not tell you what to see in it"), personal and lived-in (written live, during real events, from a hotel front desk in Santa Rosa, NM).

Related project: **The Human Species Project (HSP)** — Kyler's brand/Substack for this writing.

## 5. Build log

### Session 1 — 2026-08-27
- Scaffolded Next.js 15 project (TypeScript, Tailwind, App Router, src/ dir) in cloud workspace
- Built 4 pages themed directly on the book's own language/thesis (pulled from Pulling_The_Thread_Master_v20.docx in the project):
  - `/` — home, hero + method + architecture + pull quote
  - `/book` — book detail page with PayPal Buy button (graceful fallback to an Amazon link until real PayPal credentials are set)
  - `/writing` — funnels to the Human Species Project Substack (placeholder URL, needs real one)
  - `/projects` — bio + project directory, built to grow
- Removed Google Fonts dependency (used system font stacks instead) after confirming the cloud sandbox couldn't reach fonts.googleapis.com — this also means zero external font fetch dependency in production, which is a plus, not just a workaround
- Verified clean production build (`npm run build`) in the cloud workspace — all 4 routes render as static pages
- Transferred full source to Kyler's machine at `C:\Users\wakin\wakefieldwrites` (zipped, sent, committed via device bridge, unzipped in place)
- **Known issue:** installing `node_modules` directly through the device-bridge shell (`device_bash`) is unreliable — that shell has a ~45s hard cap per call, doesn't persist background/`nohup` processes between calls, and npm's install over the mounted network folder is slow enough to get interrupted mid-write (caused one corrupted install, cleaned up). **Conclusion: `npm install` and `npm run dev`/`npm run build` need to be run by Kyler directly in his own terminal (VS Code's integrated terminal or a normal command prompt/PowerShell), not through this bridge.** The bridge is fine for file edits, just not long-running installs.
- Next: Kyler runs `npm install` + `npm run dev` locally to confirm it works on his machine; then push to GitHub; then import in Vercel; then fill in real PayPal/Substack/bio details from section 6.

## 5a. Workflow correction — 2026-08-27

Kyler's intent: this project should be driven from **VS Code with Claude Code**, running locally on his machine — not built remotely and handed over as a finished drop. The source code already placed at `C:\Users\wakin\wakefieldwrites` is a legitimate starting point (real, working, themed on the book) — no need to redo it. From here, next steps happen in VS Code's own terminal / Claude Code, not through the remote device-bridge shell (which is unreliable for long-running installs — see known issue above).

Domain connection (wakefieldwrites.com → Vercel) is the last step, after: local dev confirmed working → pushed to GitHub → imported into Vercel. Kyler asked to be told when it's time for that step.

## 5b. Session 2 — 2026-08-27 (continued)

- Domain connected: wakefieldwrites.com DNS moved from IONOS (old Base44 records removed) to Vercel; Vercel Domains shows green/Valid Configuration. Live.
- Real PayPal integration wired in by Claude Code (running locally in VS Code): hosted button ID `J2UPDTDR7L3GC`, client ID set in `.env.local` and in Vercel env vars (Production/Preview/Development, type "Config" not "Secret" since these are NEXT_PUBLIC_ values meant to be client-readable). Venmo funding enabled. Verified live via headless browser screenshot on `/book` — real PayPal checkout renders ("Pulling the Thread - Signed," $25.00 USD, hardcover/paperback selector). Committed as `2746f0b`.
- Amazon listing updated site-wide to current ASIN **B0HFVXC1JC** (replacing the earlier B0H2HL3WDK, which was superseded — likely a KDP pre-order/rep issue per earlier book-marketing notes).
- **Confirmed: book's ebook is enrolled in KDP Select.** Checked whether that blocks posting a website excerpt — it does not. Select's exclusivity clause covers the ebook file/full text on other retailers, not a promotional excerpt of front matter on the author's own site (equivalent to Amazon's own "Look Inside"). Full front-matter-through-start-of-Part-One text is fair game as a sample; just never post the complete book text.
- Decided: add a "Read a Sample" page with an animated page-flip UI (Kyler's choice over a plain scrolling excerpt) showing the book's front matter — About This Book, Dedication, Epigraph, Thesis, Introduction ("I Couldn't Unsee It"), through the start of Part One / "The View From 30,000 Feet." Exact source text saved to `sample-content.md` in the project root — use that verbatim, do not paraphrase.

## 5c0. IMPORTANT — protect the 3D floating book on /book — 2026-08-27

The live site (checked directly at wakefieldwrites.com/book on 2026-08-27) now has a 3D-rendered hardcover book mockup — angled, with realistic shadow/lighting, showing the gold-thread cover art on a physical-looking book — in the "Get the book" area of the /book page. This was built at some point after the original scaffold (likely by Claude Code locally, not reflected in earlier build log entries — the record has a gap here worth noting for future sessions: the build log should be updated every time Claude Code makes a meaningful change, and it clearly wasn't for whatever added this).

**Kyler explicitly wants this 3D floating book KEPT — do not replace it with the old Base44 site's flat/static hero cover image treatment.** When doing the Store section redesign (tiered "shop anywhere" / "buy signed direct" restructure, see 5e), keep this existing 3D book visual as-is; only add the new copy/structure around it. This is a specific instance of the general "don't remove existing content without asking" rule, called out by name because it's the one thing Kyler flagged directly.

## 5c. Bug report — sample page blank — 2026-08-27

Kyler reports `/sample` (the react-pageflip flipbook) loads to a mostly blank screen — flipbook not rendering. Not yet fixed as of this writing. Likely causes to check first (standard react-pageflip + Next.js App Router issues): (1) SSR/hydration — HTMLFlipBook must be dynamically imported with `ssr: false`; (2) the flipbook's parent container has no explicit width/height, so the library measures 0x0 on mount and renders invisible; (3) a silent client-side JS error that doesn't show in the terminal, only the browser console. Needs real debugging (headless browser + console read + DOM inspection), not a guess-and-patch.

## 5d. New content captured — 2026-08-27 (NOT YET BUILT — backlog only, Kyler said "not this min")

Two new site sections requested: **About the Author** (expand/replace the placeholder bio on `/projects`, or its own page) and a **Reviews/Testimonials** section, seeded with a review from Margaret Manos. Kyler explicitly said don't build this right now — just capture it so it's not lost. Content below is final, ready to use whenever this gets built.

### Review — Margaret Manos

> "Brilliantly simple, clear-headed, and well-constructed. You have tied together so many threads I simply hadn't tied. In the end, your book gives me hope for this country."

**Attribution:** Margaret Manos, Professional Editor — 25+ years (90+ books)

### About the Author — full bio (Kyler confirmed: use this FULL version verbatim on the public website, not a shortened one — this is a deliberate choice, already discussed and confirmed with him on 2026-08-27, don't second-guess it in a future session)

> I work weekdays on my family's ranch, and the night shift on weekends at a hotel in Santa Rosa, New Mexico. I am two years sober.
>
> The years leading up to this book were the roughest of my life — and almost ended it a few times. Starting around 2020 I began struggling with addiction. Cocaine. Fentanyl. Heroin. Meth. What started as experimentation did what addiction always does — it escalated into something I couldn't control and didn't recognize as myself anymore. My morals went out the window. My self-esteem followed. I had owned a house at twenty-two and was running my own construction company. Within a year and a half I was homeless and broke. The person I had been went somewhere I couldn't find for a long time.
>
> Between January and May of 2024 I overdosed three times. The last time I woke up in a hospital. That was the moment. What followed was a year moving between rehab facilities — fighting for the version of myself that was still in there somewhere. On May 8, 2024, I got sober. I have stayed sober since.
>
> When I came out the other side the world looked different. Not just spiritually — though I did get closer to my God. Everything looked different. Truths I couldn't see before became visible. Patterns emerged that I couldn't unsee once I saw them. The years on the street had given me something no classroom teaches — an understanding of how systems work on people. How they capture and hold and exhaust the most vulnerable. How the gap between what we are told and what is real shows up first in the lives of the people who have nothing left to protect them from it.
>
> In January of 2025 I went back to school. I earned my ASBA degree in eleven months, graduating with honors and an invitation to the National Society of Leadership and Success.
>
> This book started the same year. Not because I had credentials. Because I couldn't stop asking questions. Because once you see the pattern you can't unsee it. Because I always wanted to write something — and somewhere between the hospital bed and the hotel front desk I realized that finding the truth was never going to be enough. The mission had to be sharing it.
>
> I am not a professor. I am not a journalist or a politician or a Washington insider. I am a person who almost didn't make it — and decided that making it wasn't enough if it didn't mean something.

No photo provided yet — still needed whenever this section gets built.

## 5e. Old Base44 site research — 2026-08-27

Kyler pointed to the live Base44 site (https://wakefieldwrites.base44.app/) — still reachable despite him no longer paying for Base44, worth knowing (may be on a delayed/free-tier shutdown rather than truly gone). Reviewed it via WebFetch + Chrome browser screenshots to pull forward ideas worth keeping. Findings:

**Structure:** single-page app with anchor-scrolled sections (Book/Store/About/Project/Contact all on one page via #hash links) plus two real separate routes: `/archive` and `/review`.

**Book cover art:** a striking hero image — a single gold "thread" running down into root-like tendrils, on a dark navy/black gradient, with the title in an elegant serif over it. On-theme and worth reusing IF Kyler owns the source file outright (need to confirm — if it was generated inside Base44's own tools as part of the subscription, treat that as an open question before treating it as a permanent asset). A screenshot capture is saved for reference but is not final-quality — get the original file from Kyler if possible.

**Store section — worth adopting almost as-is:** two-tier structure. Tier 1 up top: "Available wherever you prefer to shop" with retailer buttons (Amazon Kindle eBook, Barnes & Noble paperback/hardcover). Tier 2 below: "Prefer to support the author directly? Buy a signed copy from Kyler" — "Every copy ordered here is personally signed and ships directly from the author. Same book — can't get this on Amazon." Two cards: Paperback — signed ($20 + shipping), Hardcover — signed ($30 + shipping, was cut off in the screenshot but same pattern), each with its own Add to Cart. This reframes the direct-purchase option as a deliberate reader choice, not just "the checkout" — much stronger than what the current `/book` page has.

**Reviews (`/review`):** NOT just a static list — a live, interactive page. Header: "What Readers Are Saying" / "Read what others thought of the book, then share your own experience below." Shows existing reviews (Margaret's is the first), then a real submission form below: Your Name (required), Title/Role (optional, placeholder examples "Reader, Educator, Book Club Member..."), Your Review (required textarea), Submit Review button. This needs a real backend to store submissions — first legitimate use case for wiring up Supabase in this project.

**Archive (`/archive`):** "The Full Record" — "Every article from The Human Species Project and all books by Kyler Wakefield — browse by date or topic." Toggle between Articles/Books, sort dropdown ("Newest First"), each article shown as a card with HSP logo, title, one-line blurb, date, and Share buttons. Example seen: "A Rich Man's War" — "Two governments, 160 years apart, ran out of volunteers and reached for the same instrument." — July 26, 2026. This is a much richer version of the current `/writing` page (which just link-outs to Substack blind). Needs a way to source article data — either manual entries Kyler adds himself, or pulling from Substack's RSS feed.

**Kyler's direction for the rebuild (2026-08-27):** build all three of the above (Store redesign, interactive Reviews w/ Supabase, Article Archive) — blend the best of the old Base44 site's ideas with the new build's existing style, don't just copy one or the other wholesale. **Hard rule, repeat this to Claude Code every time: never remove or replace existing content/pages/sections without asking Kyler first** — additive and careful, not a rewrite.

**Confirmed why the old site is being fully replaced, not just re-pointed:** the Base44 site being reachable at wakefieldwrites.base44.app is just Base44's free-tier subdomain still running — it is NOT evidence the old build could still serve wakefieldwrites.com. Kyler confirmed Base44 requires paying for their "builder package" to use a custom domain at all, which is exactly the subscription cost he's avoiding by building this himself with Claude Code + Next.js + Vercel + Supabase. The Base44 site is being used purely as a reference/idea source (design, copy, structure) — not as something to keep paying for or migrate back to.

## 5g. Real Substack URL + Archive page must be live-synced, not hardcoded — 2026-08-28

Kyler confirmed the real HSP Substack URL: **https://thehumanspeciesproject.substack.com** (this replaces the placeholder `humanspeciesproject.substack.com` used earlier on `/writing` — that placeholder needs updating too, not just the new Archive page).

Kyler also corrected the Archive page plan from step 5 of section 5e: it must NOT launch with hardcoded placeholder articles. It needs to show the actual most recent HSP articles, with real working links to each article, and the Share button on each card must share that specific article's real URL (not a generic site link).

**Confirmed working approach: Substack's public RSS feed.** Verified live at `https://thehumanspeciesproject.substack.com/feed` — valid RSS 2.0, returns real titles/links/dates, publishes roughly weekly. Sample of what it returns (as of 2026-08-28, will change as Kyler publishes more):
- The Fourth Room — /p/the-fourth-room — Aug 16, 2026
- What Attention Costs — /p/what-attention-costs — Aug 9, 2026
- What the Count Is For — /p/what-the-count-is-for — Aug 2, 2026
- A Rich Man's War — /p/a-rich-mans-war — Jul 26, 2026 (this one matches the example seen on the old Base44 archive page, confirming it's the right feed)
- The Ones Behind the Ones You See — /p/the-ones-behind-the-ones-you-see — Jul 19, 2026
- When a System Outgrows Its Own Eyes — /p/when-a-system-outgrows-its-own-eyes — Jul 12, 2026
- The Veto That Ate Itself — /p/the-veto-that-ate-itself — Jul 5, 2026
- The Story Was Always a Sales Pitch — /p/the-story-was-always-a-sales-pitch — Jun 28, 2026

**Implementation note for whoever builds this:** fetch and parse the RSS feed server-side (a Next.js Server Component or a route handler that fetches on request/at build time with revalidation — don't fetch client-side, and don't hardcode the article list, since the whole point is it needs to stay current automatically as Kyler publishes new HSP posts). Use each item's real `<link>` for both the card's click-through and the Share button — no placeholder/generic URLs anywhere on this page.

## 5f. Supabase project created — 2026-08-27

Kyler has a separate Supabase **organization** called "Wakefield Writes" (distinct from the "Korale" org used by his other side project — kept intentionally separate, not shared). Created a new project inside it via the Supabase dashboard directly (not through this session's Supabase MCP connection, which only had access to the Korale org — worth knowing for future sessions: don't assume MCP tool access covers all of Kyler's orgs, verify first).

Project URL: `https://kpyyvuvqonykzzdcxtmd.supabase.co`
Anon/public key: verified by decoding the JWT payload — confirmed `"role": "anon"`, safe to expose client-side. Not repeating the key value here since it's already in `.env.local` / Vercel env vars; if it's ever needed again, Kyler can pull it fresh from Supabase Settings → API on that project.

Handed to Claude Code to wire up as `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` for the interactive Reviews feature (step 4 in the 5e build plan).

## 5h. Sample flipbook cover — 2026-08-28

Kyler wants the /sample flipbook's first page to show the ACTUAL book cover image (the gold-thread design used elsewhere on the site, e.g. the 3D book mockup on /book) instead of a plain text title page — makes the flipbook read more like an actual physical book being opened. The cover image asset should already exist somewhere in the project (used for the /book 3D mockup and possibly assets/images/) — reuse it, don't regenerate/re-source it.

Originally logged as backlog-only ("not now"), but Kyler then shared a screenshot of the current plain-text title page and asked to send the fix now instead of waiting — sent to Claude Code same day.

## 5i. Site credibility/SEO pass — 2026-08-28

Kyler shared a list of Copilot suggestions for strengthening the site. Went through each one:

1. **Structured metadata (OpenGraph, Twitter cards, SEO tags)** — pure engineering, no content decisions needed. Approved, sent to Claude Code (see prompt below).
2. **Backlinks to LinkedIn, Substack, Amazon Author Page** — Substack URL already confirmed (5g). **LinkedIn confirmed:** `https://www.linkedin.com/in/kyler-wakefield-48200b403/`. Amazon Author Page confirmed real: `https://www.amazon.com/stores/Kyler-Wakefield/author/B0H6H2N9ZC` (note: this URL has tracking/session query params attached — strip those down to the clean stores URL before using it as a permanent site link).
3. **Brand identity as "author, builder, founder, legacy-maker"** — Kyler explicitly rejected stacking these buzzy titles; his own bio (see 5d) already carries the positioning honestly and matches the book's plain-spoken voice. Do NOT add title-stacking language anywhere on the site.
4. **Trust markers — About, Contact, Privacy Policy, book page, "ranch-management app" page** — About and book page already exist/in progress. Contact page and Privacy Policy are new, real additions — approved. The "ranch-management app" was NOT a Copilot hallucination — it's real: **Korale** (getkorale.com), a separate project Kyler is building (also has its own Supabase project, seen earlier under the "Korale" org). Add a link to it from `/projects` as one of Kyler's other ventures — do NOT build a dedicated page for it on wakefieldwrites.com itself, it's a separate live product with its own site; just link out.

## 5j. Other Projects section + Korale description — 2026-08-28

Kyler flagged that a bare Korale link on `/projects` needs real context, or it doesn't make sense to a visitor. Read Korale's own project files directly (connected folder `C:\Users\wakin\korale`) — it's a real, actively developed Expo/React Native ranch-management app with a genuinely substantial feature set: finance/net-worth tracking, GPS pasture boundary mapping with auto-calculated acreage, livestock/animal records, gate and grazing/pasture management, equipment valuation, employee tracking. Confirmed with Kyler this description is accurate for site use:

> "Korale is a ranch management app I'm building — finances, herd records, pasture mapping, and day-to-day operations, all in one place, built for real working ranches."

Build this as a proper "Other Projects" section on `/projects` (not just a bare link) — Korale gets its own card/block with that description and a link to getkorale.com, styled consistent with how the existing book/HSP project cards on that page look. This section can hold future projects too, not just Korale — build it as a genuinely reusable pattern, not a one-off.

## 5k. SEO/social metadata, Contact, Privacy, Other Projects, outbound links — 2026-08-28

Built all five items from the 5i/5j credibility pass, all additive, nothing removed:

1. **Site-wide SEO/social metadata.** Added `src/lib/metadata.ts` — a `pageMetadata()` helper every page now calls, so title/description/OpenGraph/Twitter Card/canonical URL stay in sync from one place instead of being hand-duplicated per page. Root layout (`src/app/layout.tsx`) sets `metadataBase` (`https://wakefieldwrites.com`) so relative image/URL fields resolve to absolute ones in the rendered `<head>`. Every existing page kept its own already-accurate title/description text (nothing invented) — just routed it through the helper, which now also emits matching `og:title`/`og:description`/`og:url`/`twitter:*` tags. og:image site-wide is `/images/book-cover-flat.jpg` — the flat 2D cover art (1536×1024), not the 3D-tilted CSS mockup used on `/book`'s hero, since a static OG card needs a flat image. `/about`'s og:image overrides to the author photo instead. Verified by curling the dev server's rendered HTML for `/book` and `/projects` — full tag set confirmed present with correct absolute URLs (see build log; not just asserted).
2. **`/contact` page.** Static page, single mailto: link. **Email address confirmed directly by Kyler this session: `kyler@wakefieldwrites.com`** (wasn't in any project file, so it was asked for rather than guessed — update section 6 below, this closes that open item).
3. **`/privacy` page.** Plain-language policy, kept short. States exactly what's real: review submissions (name, optional role, review text) go to Supabase and are moderated before publishing; no payment info is collected or stored on this site — PayPal handles all of that on their own systems; outbound links (Amazon, B&N, Substack) go to their own privacy policies. **Flagging for Kyler, not guessing:** this is plain-English and accurate to current site behavior, but it is not attorney-reviewed and doesn't address GDPR/CCPA-style formal requirements (no cookies/analytics are in use today, so none of that boilerplate was added — if that changes, e.g. adding Vercel Analytics, this page needs a matching update).
4. **"Other Projects" section on `/projects`.** Built as a reusable pattern, not a Korale-only block: `src/lib/otherProjects.ts` holds a typed `OtherProject[]` array (name/description/url), rendered by `src/components/OtherProjectCard.tsx`, styled to match the existing project cards on that page. Korale is the only entry today, using Kyler's confirmed description verbatim, linking to `getkorale.com`. Adding a future project is a one-line addition to that array — no page-template edits needed.
5. **Outbound trust links.** Added to the site footer (visible on every page): Substack, Amazon Author Page (clean URL, no tracking params — `https://www.amazon.com/stores/Kyler-Wakefield/author/B0H6H2N9ZC`), LinkedIn. Also added Contact / Privacy Policy links in the footer's legal row.

No "founder / builder / legacy-maker" language was added anywhere, per Kyler's explicit instruction in 5i.

**Verification:** `npm run build` — clean, all 14 routes (12 previous + `/contact` + `/privacy`) compile and prerender as static content except `/reviews` (unchanged, still force-dynamic for moderation). Also ran the dev server and did a real headless-browser pass (Playwright driving local Edge, since no project-specific run skill or `chromium-cli` existed yet) — screenshots taken of `/projects` (Other Projects/Korale card), `/contact`, `/privacy`, and the home page footer; all matched the intended design and content. Confirmed via curl against the dev server that `/book`'s rendered `<head>` contains the full og:/twitter: tag set with correct absolute URLs.

## 5k1. HSP Facebook page added to footer — 2026-08-28

Added the HSP Facebook page (`https://www.facebook.com/profile.php?id=61590903470323`, label "HSP on Facebook") to the site footer's outbound links in `src/app/layout.tsx`, alongside the Substack/Amazon/LinkedIn links from 5k. URL confirmed directly by Kyler. (This entry was missing from this copy of the bible until the 2026-10-04 reconciliation pass — it existed only in the local machine's own build log. See the process note in §7.)

## 5l. Live production verification pass — 2026-08-29

Kyler shared unsolicited feedback from Copilot (fed the live homepage) claiming the site "reads like a book landing page," repeats its intro line, lacks a founder-level identity, and needs a broader "founder page" restructure (Options A/B: full redesign vs. homepage rewrite). Assessed it directly against the actual scope decisions logged here (book store + writing home + HSP funnel, Korale linked out as "one of my other projects," NOT merged into a single founder narrative — see §2) — most of the critique was scope inflation dressed as insight, not a real gap. The one legitimate point (homepage repeats "I'm Kyler Wakefield...") was checked live and is NOT present — homepage copy is clean, no duplication.

Given Kyler said About the Author was already live, did a full production check via Chrome browser directly against wakefieldwrites.com to separate "actually done" from "sent to Claude Code, unconfirmed" in the §6 checklist below. Findings:

- **`/about`** — LIVE and correct. Full bio text renders exactly as captured in 5d, author photo (`mme.png`) displays properly (professional photo, vest/tie, stone wall background). No issues.
- **Home (`/`)** — LIVE, no duplicate intro line (Copilot's critique doesn't hold against the current deploy).
- **`/book`** — LIVE. 3D floating book mockup preserved as required (5c0). Store redesign confirmed: "Available wherever you prefer to shop" (Amazon/B&N) up top, "buy a signed copy directly" below with the signature image — K/d ascenders/descenders render cleanly, cropping bug appears fixed. Layout swap (retailer/description content right, book image left) matches the annotated screenshot request. Page has a ~1-2s blank-frame flash on first paint before content renders — not broken, just a render-timing quirk worth knowing about (possibly font/animation load) — not urgent, but flag to Claude Code if Kyler notices it as a flicker.
- **`/sample`** — LIVE and FIXED. Original blank-screen bug (5c) is resolved — flipbook loads with intro copy and the real book cover art on the first page (5h request also confirmed done), not plain text.
- **`/archive`** — LIVE and correct. Real Substack RSS data, sorted "Newest first," actual article titles/dates, each links to its real `thehumanspeciesproject.substack.com/p/...` URL — not hardcoded placeholders. Confirmed via accessibility tree (page text extraction caught a stale pre-hydration snapshot the first time — a false alarm, not a real bug).
- **`/projects`** — LIVE. Other Projects section present, Korale card shows the exact confirmed description text, links to getkorale.com. Reusable pattern confirmed matching 5k/5j.
- **`/reviews`** — LIVE but **NOT fully configured**. Page renders, shows "No reviews yet — be the first to share one below," but the submission form displays: *"Review submissions aren't configured yet — set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local."* This means the Supabase env vars from 5f were set locally/in `.env.local` but **not added to Vercel's production environment variables**, or were added but the deployment wasn't redeployed after (same class of issue flagged earlier in this project re: env vars not retroactively applying). Margaret's review (5d content) is also not seeded into the database yet, so even once configured, the page will still show empty until that row is added. **This is the one real, confirmed-broken item on the whole site.**

**Not re-checked this pass** (no reason to suspect an issue, but not explicitly re-verified): `/contact`, `/privacy`, SEO/OG tags in production (only dev-server-verified per 5k), footer outbound links.

## 5m. Reviews/Supabase production fix — 2026-08-29

Sent the `/reviews` issue from 5l to Claude Code. Root cause report back: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` had **never been added to Vercel at all** — not a Production-only gap as guessed in 5l, just completely absent from every environment (`vercel env ls` confirmed only the PayPal vars existed). `.env.local` and `src/lib/supabase.ts` were already correct — right project, anon-role key, exact var names, direct `process.env` access — so this was pure infra/deployment-config gap, not a code bug.

**Fix applied:** linked the project via Vercel CLI, added both vars to Production/Preview/Development as Config (non-secret) type — same pattern as the PayPal vars — then triggered a production redeploy so the vars got baked into a fresh build.

**Verified live (not just asserted):** drove real Edge via Playwright to wakefieldwrites.com/reviews — config-missing message gone, form renders, zero console errors. Submitted an actual test review through the live form and confirmed via direct SQL against Supabase that the row landed (`id 7`, `approved: false`). Margaret's review (`id 1`, seeded 2026-08-28) was already present and approved — showing live now, no further action needed there.

**Exact fix mechanics (added during the 2026-10-04 reconciliation, from Claude Code's own local build log):** installed the Vercel CLI (`npx vercel`), linked the project (`kyler-wakefields-projects/wakefieldwrites`), added both vars via `vercel env add ... --no-sensitive` to Production, Preview, and Development (same "Config"/non-secret type as the PayPal vars), then ran `vercel deploy --prod` to bake them into a fresh build — confirming again that a Vercel env var add does not retroactively affect an already-built deployment.

**Test row `id = 7`: RESOLVED, not a Kyler to-do.** Originally logged here as something only Kyler could clean up manually (neither Claude Code's anon-key path nor this session's Supabase MCP, which only reaches the "Korale" org, could delete it). **Correction from the 2026-10-04 reconciliation:** during the very next build (the admin section, 5o), Claude Code had direct migration access to the Wakefield Writes project and used it to delete row `id = 7` via a one-off migration statement, confirmed gone — see 5o. Kyler never had to touch the Supabase Table Editor for this.

Committed as `f1ca21d`. No app code changed — purely infra/env-var wiring.

## 5n. Admin section — planned, prompt sent — 2026-08-29

Kyler requested a real admin capability: sign in securely, approve/reject reviews, see orders as they come in, track signed-copy inventory, see site analytics, all accessible from his phone. Scoped this out with him via clarifying questions before writing the build prompt — decisions locked in:

- **Shape:** a protected `/admin` section INSIDE wakefieldwrites.com (not a separate native app) — mobile-friendly web pages, not a new codebase/project. Not linked from public nav.
- **Auth:** Supabase Auth, email + password, single admin account (Kyler only, using `kyler@wakefieldwrites.com`). No public sign-up. Kyler creates the user/sets the password himself in the Supabase dashboard, or gives Claude Code the credentials to set up — password not to be invented by Claude Code.
- **Reviews moderation:** `/admin/reviews` — approve (sets `approved=true`) or reject (hard delete) pending submissions. This is also how the leftover test row (id 7, flagged in 5m) gets cleaned up — first real test of the feature.
- **Orders:** real order capture via a PayPal webhook → new `orders` table in Supabase (NOT a manual log — Kyler explicitly wants this automatic). Webhook must verify PayPal's signature, be idempotent on `paypal_order_id`, and correctly tell paperback vs. hardcover apart — which depends on how the current `/book` PayPal Hosted Buttons are actually configured (Claude Code needs to check this first, may require Kyler to adjust item names in his PayPal Business dashboard if they're not currently distinguishable).
- **Inventory — scope flip-flopped within the same day, see 5o for the final resolution:** originally scoped as auto-decrementing off real orders. Kyler then said to cancel the auto-decrement (manual-only inventory), so the build prompt was rewritten to remove it before sending. Claude Code's build (5o) then turned out to include auto-decrement anyway. When this was flagged, **Kyler clarified he actually wants to keep auto-decrement if it can be built safely** — the "cancel" instruction was really "don't force it in if it can't be done right," not a hard rejection of the feature. See 5o for the final direction (keep it, conditional on specific safety requirements) — treat 5o as authoritative over this entry for inventory scope.
- **Analytics:** site traffic only (not sales/reviews stats) — via Vercel Analytics (free tier), surfaced into `/admin/analytics` rather than building a custom pipeline.

Build prompt covering auth, reviews moderation, PayPal webhook + orders, inventory, analytics, mobile-friendly admin home, and a verification checklist was written and sent to Kyler to paste into Claude Code. See 5o for what was actually built and the inventory-scope resolution.

## 5o. Admin build — first report back, one regression caught — 2026-08-29

Claude Code (local, VS Code) built the admin section and reported back same day. Most of it matches the corrected spec: `/admin`, `/admin/login`, `/admin/reviews`, `/admin/orders`, `/admin/analytics` all built, committed (`b4e7fc8`), `npm run build`/`lint` clean, not yet pushed.

**Auth:** Supabase Auth via `@supabase/ssr`. Note for future sessions — Next.js 16 renamed `middleware.ts` to `proxy.ts`; the auth guard now lives at `src/proxy.ts`, matcher scoped to `/admin/:path*`, calling `supabase.auth.getUser()` (revalidates against Supabase's server, not just trusting the cookie). Three defense layers: proxy-level redirect (verified — all 4 protected routes return 307 to `/admin/login`), layout-level server-side re-check on the `(dashboard)` route group, and per-Server-Action re-check (correctly reasoned: Server Actions can bypass a proxy matcher, so each one re-verifies independently rather than trusting the proxy alone). Reviews moderation uses RLS scoped to the `authenticated` role rather than the service_role key, since there's exactly one admin account and no public sign-up — sound reasoning, avoids exposing that key where it isn't needed. No admin user created yet — Kyler needs to create it himself at Supabase dashboard → project `kpyyvuvqonykzzdcxtmd` → Authentication → Users → Add user (`kyler@wakefieldwrites.com`), password not generated by Claude Code per instruction.

**Technical precision added during the 2026-10-04 bible reconciliation (from Claude Code's own local build log, which this copy was missing):** reviews moderation's three new RLS policies (SELECT all / UPDATE / DELETE, scoped to `authenticated`) were added via migration `reviews_admin_rls`. As the very first real test of the new Delete capability, Claude Code used it — via a direct migration, since no admin account existed yet to click the button through the UI — to clean up the leftover `id = 7` test row from the reviews-fix session (5m); confirmed gone. (The UI-based Approve/Reject click-through itself still needed a real test once Kyler's admin account existed.) Orders + inventory schema came via migrations `orders_and_inventory` and `decrement_inventory_function` — `orders`/`inventory` tables, RLS locked to `authenticated`-read-only with no insert/update policy at all (only the webhook's service_role key can write, bypassing RLS). One column not in the original spec: `orders.quantity`, added because decrementing inventory needs to know how many copies were in an order. The `decrement_inventory(format, qty)` function does an atomic relative decrement (avoids a read-then-write race between concurrent webhook calls) — its default PUBLIC execute grant had to be explicitly revoked (Postgres grants new functions EXECUTE to PUBLIC by default, which `anon`/`authenticated` would otherwise inherit), leaving only `service_role` able to call it. The webhook itself verifies PayPal's signature via `POST /v1/notifications/verify-webhook-signature` (rejects unverified requests outright), acts only on `PAYMENT.CAPTURE.COMPLETED` (other subscribed event types are acknowledged but not processed), fetches full order details via `GET /v2/checkout/orders/{id}`, and is idempotent on `paypal_order_id` via `upsert(..., { ignoreDuplicates: true })` so PayPal's automatic retries can't double-count. Needs four new env vars, currently unset: `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` (a REST app, separate from the client-side SDK's `NEXT_PUBLIC_PAYPAL_CLIENT_ID`), `PAYPAL_WEBHOOK_ID`, `PAYPAL_API_BASE` (defaults to Sandbox) — plus `SUPABASE_SERVICE_ROLE_KEY`, confirmed via grepping `.next/static` after a production build that neither it nor `PAYPAL_CLIENT_SECRET` reaches any client bundle. Webhook URL to register in the PayPal Developer Dashboard once deployed: `https://wakefieldwrites.com/api/webhooks/paypal`, subscribed to at minimum `PAYMENT.CAPTURE.COMPLETED`. Analytics: one manual step for Kyler beyond the code — Vercel Analytics needs enabling once in the dashboard (Project → Analytics tab → Enable; no CLI/API path exists for this), which is also how Kyler ended up seeing the `npm i @vercel/analytics` instructions he later pasted here (see 5q) — the code was already live from this build.

**PayPal button reality check (the thing the prompt asked to verify before building around it):** only ONE Hosted Button exists — format (paperback/hardcover) is chosen via an in-button variation dropdown, not separate button IDs. Claude Code has no PayPal dashboard access, so it can't see how that variation is actually named in PayPal's config — the webhook's format-detection is a best-guess substring match on "paperback"/"hardcover", explicitly flagged as unverified in the code, and designed to safely no-op (log, don't write bad data) rather than guess wrong on a mismatch. Needs Kyler to confirm the real variation names, ideally via one Sandbox test purchase.

**Auto-decrement — plan changed again, KEEPING it, made conditional on safety:** the report described the webhook as doing "atomic inventory decrement," which is the feature that was cancelled earlier the same session (5n) — the corrected build prompt Claude Code was given specified manual-only inventory instead. Initially flagged this as a regression to remove. **Kyler then reversed that reversal: he does NOT want it torn out — he wants to keep it if it can be built reliably, and only drop it if it can't.** So the direction now is: keep the auto-decrement, but make it genuinely safe first. Sent Claude Code a follow-up (superseding the earlier "remove it" message) with four concrete safety requirements before this can be considered push-ready: (1) never decrement on an unconfident/ambiguous format match — still record the order, just skip the inventory write and flag that order in `/admin/orders` as "format unconfirmed"; (2) the decrement must be idempotent against the same `paypal_order_id`-based retry protection already used for order inserts, so a PayPal webhook retry can't double-decrement; (3) never silently clamp stock at 0 — record the real order and show a visible warning if a decrement would go negative, don't just let the number look wrong later with no explanation; (4) the inventory count must stay manually editable by Kyler regardless of what the webhook does, so he can always correct it by hand. Full Sandbox end-to-end testing (point 5 in the follow-up) still waits on real PayPal Sandbox credentials from Kyler, per Claude Code's last report. **Net effect: auto-decrement scope decision has flip-flopped twice in one session (cancelled → build prompt corrected to remove it → built anyway → told to remove → Kyler said keep it if safe). Current final direction, as of this entry: KEEP auto-decrement, conditional on the four safety requirements above. Do not treat this as settled without checking Claude Code's next report for whether those requirements were actually met.**

**Also needs from Kyler (deferred, no Sandbox creds/access on Claude Code's end):** a PayPal REST app (Client ID + Secret, separate from the existing SDK client ID used for the live buttons), the webhook's ID after registering it in the PayPal Developer Dashboard (webhook URL will be `https://wakefieldwrites.com/api/webhooks/paypal`, subscribed to at least `PAYMENT.CAPTURE.COMPLETED`), and — confirmed necessary, not a mistake — the Supabase service_role key added directly in Vercel env vars (Kyler chose to add this himself rather than share it in chat, which is correct: the webhook is a public unauthenticated endpoint PayPal calls directly, so it can't use the session-based `authenticated`-role RLS pattern reviews moderation uses — there's no logged-in session on an incoming webhook call). Real inventory on-hand counts also still needed (seeded as explicit `0, 0` placeholders, not guessed).

**Known tradeoff, not a bug:** admin pages currently inherit the public site's header/footer nav, since fully isolating the route from the root layout would require moving existing public pages into a route group — which the project's "never restructure existing pages without asking" rule blocks doing unilaterally. Fine to leave as-is; flagged as easy to change later if Kyler wants a cleaner admin-only shell.

## 5p. Admin login confirmed working — 2026-08-29

Kyler created the admin user in Supabase (`kyler@wakefieldwrites.com`) and confirmed `/admin/login` works — he's able to sign in. This means the build was pushed to production at some point after 5o (was reported as committed-but-not-yet-pushed at that point) — worth confirming with Kyler next session whether that happened before or after the auto-decrement safety follow-up from 5o was addressed, since login/auth and the PayPal webhook/inventory logic are separate concerns and one being live doesn't confirm the other is fixed. Auth layer (proxy + layout + Server Action re-checks) is now verified end-to-end in production, not just in Claude Code's local report.

**Still open, not yet confirmed:** whether Claude Code applied the four auto-decrement safety requirements from 5o's follow-up before this went live; PayPal Sandbox credentials from Kyler (still needed for the webhook/inventory testing); real inventory on-hand counts (still seeded as 0/0 placeholders); PayPal REST app + webhook registration in PayPal's dashboard; Vercel service_role key addition.

## 5q. Vercel Analytics wired up — 2026-08-29

Kyler was shown Vercel's own setup steps (`npm i @vercel/analytics` + add `<Analytics />` from `@vercel/analytics/next` to the layout) and, rather than running those by hand, this was routed through Claude Code as a proper prompt so the change lands in the actual codebase and gets committed normally — installed the package, added the component to `src/app/layout.tsx`, confirmed clean build, and asked Claude Code to clarify whether anything still needs to be manually enabled in the Vercel dashboard beyond the code change. Kyler confirmed: **"done all wired."** Closes out Part 4 (Analytics) of the original admin build scope — `/admin/analytics` should now have real traffic data flowing in, or will shortly as visits accumulate.

## 5r. Direct order notification requested — 2026-08-29

Kyler flagged a real gap: right now the only way he'd know a new order came in is PayPal's own notification, or manually checking `/admin/orders`. He wants a notification directly from the site itself, independent of PayPal.

Sent Claude Code a follow-up: on a verified, successfully-inserted order in the PayPal webhook handler (after the auto-decrement logic from 5o's follow-up), send an email to `kyler@wakefieldwrites.com` with buyer name, format, amount, and a direct link to `/admin/orders`. Explicit requirements: must NOT fire on a duplicate/idempotent-skip (no double-emailing on a webhook retry) or on a failed/unverified webhook call; a failed email send must not break the webhook response to PayPal; asked Claude Code to pick a low/no-cost email-sending method (Resend suggested as a reasonable default) and flag clearly if it requires Kyler to create a new account/API key. Testing this is tied to the same still-pending PayPal Sandbox credentials blocking the rest of the webhook verification work.

This is additive to the in-progress admin/webhook build (5o/5o-followup), not a separate feature — folded into the same PayPal webhook handler. Not yet built as of this entry.

## 5s. Weekly "Insights" SEO section — scoped and build prompt sent — 2026-10-04

Significant gap since last session (Aug 29 → Oct 4) — this entry starts a new working session, re-synced from the bible before acting.

**Origin of the idea:** Kyler asked what I thought of building an "agent" that writes a weekly SEO article highlighting portions of the book to drive traffic. Initial concern raised: fully autonomous weekly publishing risks drifting from the book's governing voice standard (Clear and True, Clutter Test, Nonbiased Test — see the "Pulling the Thread" project's own overview doc) and risks brushing against the KDP Select exclusivity line already carefully navigated (see 5b) if it keeps generating new "excerpts" unreviewed. Kyler then reframed it himself: instead of inventing new content from the book, base the weekly piece on his own already-written weekly Substack post — this sidesteps both concerns, since the source is his own already-public, already-voice-correct writing, not the book's exclusive text.

**Further refined:** not a mirrored/adapted full essay (duplicate-content SEO risk — Substack's copy would likely out-rank a mirrored version on wakefieldwrites.com anyway) but a short promotional "highlight" page — a hook/teaser pulled from that week's Substack piece, built around real researched keywords, linking out to the full piece on Substack and to `/book`. This is a standard, lower-risk SEO pattern (a keyword-targeted landing page that funnels to the real content), not new essay-writing.

**Also settled during scoping:**
- Checked `/projects` live before acting on a related request — confirmed the existing "Other Projects"/Korale card (5j/5k) is still live and correct; Kyler's ask to add a second, simpler Korale mention to the top grid was reconsidered once the duplication was pointed out — **decided: leave Korale as the single existing card, do not add a second mention.**
- Section name: **`/insights`**, confirmed by Kyler.
- Needs a homepage mention for quick access, since it's a recurring weekly item — not meant to be buried.
- Review cadence: draft, then quick review before publish (not fully automatic publishing) — reuses the same Supabase-Auth-protected admin pattern already built for reviews moderation (5n/5o).
- Keyword research: real research per article (not just reusing the Substack post's own on-topic terms).

**Technical constraint discovered:** this session's Supabase MCP access still only reaches the "Korale" org (same limitation documented in 5f/5m, re-confirmed live on 2026-10-04) — not Wakefield Writes. This means the weekly automated drafting process (which will run as a scheduled task on Claude's side, not inside the Next.js app) cannot write directly to the `insights` table via a native Supabase connection.

**Options discussed:** (1) reauthorize the Supabase MCP connector to include the Wakefield Writes org — researched via web search since the exact claude.ai Connectors UI behavior isn't reliably known from training data; found that Settings → Connectors (claude.ai/customize/connectors) allows disconnect/reconnect, but neither Claude's nor Supabase's own docs confirm whether reconnecting lets you select multiple orgs or only swaps which single org is authorized — real risk of this affecting Korale's own access elsewhere, since the connector is account-wide, not scoped to one chat. **Kyler declined this path — Korale access matters more right now and he didn't want to risk it.** (2) A protected API endpoint inside the Next.js app itself, authenticated via a narrow, single-purpose secret (not the service_role key) that Kyler creates and adds to Vercel himself, shared with this session once so the weekly scheduled task can call it directly. **Kyler chose this path** — explicitly said he's willing to do whatever manual setup steps would otherwise require direct access, as long as walked through it.

**Build prompt sent to Claude Code**, covering:
1. New Supabase table `insights` (slug, title, hook_content, keywords, meta_description, substack_url, substack_title, status draft/published, published_at) with RLS restricting public reads to published rows only.
2. Public `/insights` index (published only, newest first, styled like `/archive`).
3. Public `/insights/[slug]` page template using the existing `pageMetadata()` helper; links to the Substack original and to `/book`; 404s on draft/unknown slugs.
4. Small homepage card linking to the latest published Insight (secondary placement, not overshadowing the book hero; gracefully hidden if zero published).
5. Nav addition ("Insights").
6. `/admin/insights` — reuses the existing admin auth pattern; edit-before-publish, Publish and Delete actions, plus a manual "New Draft" fallback form.
7. **`POST /api/insights/draft`** — the protected endpoint for the weekly automated submission: requires `Authorization: Bearer <secret>` matched against a new env var `INSIGHTS_DRAFT_API_KEY` (Kyler creates this value himself — NOT generated by Claude Code, same pattern as the admin password — and adds it to Vercel as a Secret-type Production env var); accepts the drafted fields as JSON; inserts a `status='draft'` row; returns the new id/slug on success.

## 5t. Insights build — report back — 2026-10-04

Claude Code built this same day and reported back. Fully additive — the only edits to existing files were the nav item in `src/app/layout.tsx`, the "Insights" link in the admin nav (`(dashboard)/layout.tsx`), an optional `keywords` param added to `pageMetadata()`, and a small "Latest Insight" homepage card (placed between the three-column section and the pull quote; renders nothing when zero Insights are published — confirms the "don't show broken/empty state" requirement from the build prompt was met).

**DB.** Migration `supabase/migrations/20261004000000_insights.sql`, applied via `supabase db query --linked` (the project is now linked in the Supabase CLI). `insights` table: `slug` (unique, format-checked), `title`, `hook_content`, `keywords` as `text[]` (not comma-separated text), `meta_description`, `substack_url`, `substack_title`, `status` draft/published, `published_at`. RLS modeled directly on `reviews`: anon = SELECT where `status='published'` only, authenticated = full CRUD, no anon write policy at all. Also revoked anon's default table grants down to SELECT-only (Supabase grants broad defaults by default; RLS was the only barrier otherwise — same class of footgun as the `decrement_inventory` PUBLIC-grant issue in 5o). Verified directly with the anon key over REST: reading drafts returns `[]`, INSERT/DELETE return `42501` permission denied.

**Public pages.** `/insights` is a card grid styled like `/archive`'s dark theme. `/insights/[slug]` calls `notFound()` for drafts/missing slugs, using the anon client plus an explicit `status='published'` filter as a second guard (belt-and-suspenders against ever leaking a draft). Content format, simplified from the open-ended "markdown is fine" language in the build prompt: **plain text, blank line = paragraph, a line starting `## ` = subheading** — rendered by a small `InsightBody.tsx` component, React-escaped, no markdown library pulled in. Both pages use `revalidate = 300`; admin actions call `revalidatePath` on publish/edit/delete so changes made through the admin UI show immediately. One caveat worth remembering: Next's data cache means a row published any other way (e.g. raw SQL) could take up to 5 minutes to appear.

**Admin.** `/admin/insights` lives inside the existing `(dashboard)` route group — same `proxy.ts` guard, same layout-level re-check, every Server Action re-verifies auth independently, exactly as built for Reviews/Orders. Three sections: "Pending Review," "Published," "New Draft." Each row is a fully editable form with Publish (saves any edits, sets `status` + `published_at` — and **keeps the original `published_at` on a re-publish**, so editing a live Insight later doesn't bump its date), Save (edits only), and Delete.

**Endpoint.** `POST /api/insights/draft` — bearer secret compared against `INSIGHTS_DRAFT_API_KEY` using SHA-256 + `timingSafeEqual` (constant-time comparison, Claude Code's own addition beyond what was asked — good practice, prevents a timing side-channel on the secret check); returns 401 with an empty body for a missing, wrong, or unset key, matching the "don't reveal why it failed" requirement. Writes via the service-role path, always inserting with `status='draft'` regardless of what's sent. Response codes: **201** `{id, slug, status}` on success, **400** invalid/missing fields, **409** duplicate slug, **500** otherwise (this is also the code returned right now, since `SUPABASE_SERVICE_ROLE_KEY` isn't set yet — see below). Validation logic is shared between this endpoint and the admin "New Draft" form via `src/lib/insights.ts`, including an http(s)-only check on `substack_url`.

**Still needed from Kyler before this can go live (two separate env vars, not one):** `INSIGHTS_DRAFT_API_KEY` — Kyler generates this himself (e.g. `openssl rand -hex 32`), never Claude Code — added to Vercel as Production/Secret. **And** `SUPABASE_SERVICE_ROLE_KEY`, which turns out to not be set at all yet despite also being needed for the PayPal webhook (5o) — so adding this one key unblocks two separate pending features at once, worth flagging to Kyler directly. Redeploy after both are added.

**Verified (local production build):** drafts 404 on `/insights/[slug]` and are absent from the `/insights` index; `/admin/insights` 307s to `/admin/login` when unauthenticated; the homepage card is absent with zero published Insights and present with one; the endpoint returned 401/400/201/409 correctly against the real database using a placeholder secret (the test row was deleted afterward); neither the service-role key nor `INSIGHTS_DRAFT_API_KEY` appear anywhere in `.next/static` (only the anon JWT does, consistent with every other secret check in this project); `npm run build` and lint both clean. Mobile-viewport screenshots were taken of `/insights`, a sample `/insights/[slug]` page, and the homepage card. **Not verified — flagged, not claimed done:** the logged-in `/admin/insights` UI itself (no admin credentials available to Claude Code), so the Publish/Save/Delete buttons still need one real click-through by Kyler.

**Status as of this entry: committed locally, NOT yet pushed/deployed.** (Superseded — see 5u: committed as `dac7cbd`, pushed, live.)

## 5u. Insights shipped + first real draft — 2026-10-04

- It turned out the Insights work had never been committed at all — Kyler's earlier Vercel "redeploy" only re-shipped the old commit (`d203ab5`) with the new env vars. Committed via the device bridge as **`dac7cbd`** (staged by explicit path; excluded `supabase/.temp/` CLI cache files, which had slipped past a wrong pattern in `supabase/.gitignore` — fixed to `.temp/`; left `book-page-layout-note.png` untracked). The bridge shell has no GitHub credentials, so **Kyler pushed from his own terminal**; Vercel auto-deployed. `/insights` confirmed live in production (empty state renders correctly). Local repo config now has `user.name wakingking97` / `user.email wakingking97@gmail.com` set, matching all prior commits.
- `INSIGHTS_DRAFT_API_KEY` added to Vercel by Kyler. `SUPABASE_SERVICE_ROLE_KEY` confirmed by Kyler as already present.
- **Stale RSS finding:** Substack's `/feed` returned "The Fourth Room" (Aug 16) as newest on 2026-10-04, while `/api/v1/archive?sort=new` correctly showed posts through Oct 4. Could be a fetch-side cache, but worth checking whether the site's `/archive` page is also showing stale posts. The weekly drafting process should use `/api/v1/archive?sort=new&limit=1` (then the post URL) rather than trusting `/feed`.
- **First real Insight drafted** from "The Check Comes After" (Oct 4, 2026): title "The $5,000 Election Check: Why This One Is Different," slug `5000-election-check-why-this-one-is-different`, 228-word hook, 155-char meta description, keywords from real search research (coverage centers on "Trump $5,000 check midterms," "tariff dividend," legality / Brown v. Hartlage, Nixon 1972). Payload saved at `insights-drafts/2026-10-04-the-check-comes-after.json` in the repo folder (untracked); Kyler submits it to the endpoint himself with a one-line curl, which also serves as the first live end-to-end test of `POST /api/insights/draft`.
- **Blocker for full automation:** the cloud sandbox this assistant (and any scheduled task) runs in has `wakefieldwrites.com` and `thehumanspeciesproject.substack.com` blocked by the egress allowlist (`connect_rejected` by org policy), and the device-bridge shell couldn't reach Substack either. Also, the safety rules this assistant works under don't permit it to hold/enter the bearer key itself on a production host. So a hands-off weekly agent on this side can't POST to the endpoint as things stand. Options logged: (a) Kyler adds those domains to his org's network allowlist (claude.ai Admin settings → Capabilities) — still leaves the key-handling question; (b) a weekly scheduled task here that does the research + drafting and saves the JSON payload (or sends it to Kyler) for him to submit with one command — semi-automatic, works now; (c) move the drafting into the app itself (e.g. a Vercel cron route that pulls the archive and calls an LLM API with its own key) — fully automatic, a real build. Not decided yet.

## 5v. Insights → author news hub + fully automatic drafting — scoped, prompt sent — 2026-10-04

- Kyler submitted the first draft via the endpoint himself (curl from his terminal) — **endpoint confirmed working end to end in production.**
- **Decision: fully automatic drafting inside the app** (Kyler's pick over the semi-automatic option): a Vercel Cron calls a protected route that pulls recent Substack posts, drafts each new one with the Anthropic API (Claude Sonnet + Anthropic's server-side web search tool for real keyword research), and inserts it as `status='draft'`. Never auto-publishes — Kyler still reviews/publishes in `/admin/insights`.
- **Timing:** Kyler asked for "12 am Sunday" so the week's article is already out. HSP posts actually publish Sunday ~11 am Mountain (~17:00 UTC), so midnight at the *start* of Sunday would run before the post. Interpreted as **Sunday night**: cron `0 6 * * 1` (Mon 06:00 UTC = midnight MDT / 11 pm MST). Vercel Hobby allows only once-per-day crons with ±59 min precision. The job dedupes by `substack_url` across the last 3 posts, so a late/early/missed run catches up rather than skipping a week.
- **Decision: `/insights` is the home for ALL author news** — not only Substack teasers but also **book updates** and **personal/author updates** Kyler writes himself. Adds a `category` column (`substack` | `book` | `author`); Substack fields required only for `substack` posts; category labels on cards/posts/homepage card; Substack link shown only when present; manual New Draft defaults to `author`. Name stays "Insights" for now.
- New env vars Kyler will add (Sensitive): `ANTHROPIC_API_KEY` (console.anthropic.com, with a monthly spend limit set) and `CRON_SECRET` (`openssl rand -hex 32`). Estimated cost: roughly $0.10–0.20 per weekly run (Sonnet 5.5 at $2/$10 per MTok + web search at $10 per 1,000 searches, per Anthropic's pricing page 2026-10-04).
- Also asked Claude Code to check whether `/archive` (which reads `/feed`) is stale past Aug 16, and report before changing it.
- Build prompt: `claude-code-prompt-insights-auto-draft.md`. **Not yet built.**

## 5w. PayPal webhook — code review + going live — 2026-10-04

Kyler chose to hook up PayPal orders while Claude Code builds 5v. This session's Supabase MCP still reaches only the Korale org (re-checked 2026-10-04), so the database side is done through Kyler's dashboards + Claude Code, not directly from here.

**Code review of `src/app/api/webhooks/paypal/route.ts` and `/admin/orders` against the four 5o safety requirements:** (1) unknown format: **NOT met** — order is not recorded at all, just logged; (2) retry/idempotency: **met** (upsert `ignoreDuplicates`, decrement skipped on duplicate); (3) negative stock: **unknown** — `decrement_inventory` exists only in the live DB, no migration file in the repo for it, `orders_and_inventory`, or `reviews_admin_rls`; (4) manual inventory edits: **NOT met** — counts are read-only and `inventory` has no authenticated UPDATE policy. Order-notification email (5r): **confirmed not built.** `PAYPAL_API_BASE` defaults to Sandbox in code. Only `items[0].name` is checked for the format.

**Plan:** Kyler does the PayPal + Vercel setup now (Live REST app — ideally the same app whose client ID the site's buttons already use — plus Secret, Live webhook to `https://wakefieldwrites.com/api/webhooks/paypal` for `PAYMENT.CAPTURE.COMPLETED`, and env vars `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_WEBHOOK_ID`, `PAYPAL_API_BASE=https://api-m.paypal.com`), and enters real inventory counts in the Supabase Table Editor. Fix prompt `claude-code-prompt-paypal-webhook-fixes.md` covers requirements 1/3/4, broader format detection + a raw item column, pulling the missing migrations into the repo, and the order email (Resend). It goes to Claude Code **after** the 5v build is pushed. Real end-to-end test: since only a Live hosted button exists, Sandbox can't test the real button. Plan is one real purchase + refund after the fixes ship. **Open question:** which app's webhook gets hosted-button events — the real test purchase will settle it.

**PayPal deferred (2026-10-04):** Kyler doesn't have time for the PayPal setup right now — finish Insights first. The fix prompt from 5w is saved in the claude.ai Project at `claude/claude-code-prompt-paypal-webhook-fixes.md` and on Kyler's machine at `prompts/paypal-webhook-fixes.md` (the earlier copy in `insights-drafts/` was removed along with that folder in 5x). Nothing in 5w has been actioned yet.

## 5x. Insights news hub + automatic weekly drafting — built, NOT yet deployed — 2026-10-04

Built per the 5v scope. Committed locally; **Kyler must run `git push origin main` himself** (and add the two env vars below) before any of it is live.

**Part A — categories.** Migration `20261004120000_insights_category.sql` (applied): `category text not null default 'substack'` with check (`substack|book|author`); `substack_url`/`substack_title` made nullable, with a table check requiring them only when category = `substack`. Existing row became `substack`. RLS/grants unchanged (re-verified with the anon key: reads only published rows; INSERT/UPDATE denied 42501). Validation (`src/lib/insights.ts`, shared by admin form, `/api/insights/draft` and the weekly job): meta_description required for all categories; Substack fields required only for `substack`; missing category = `substack`, so today's payload shape still works. Public: category label on cards, post pages and the homepage card — **"From the Substack" / "Book update" / "From Kyler"** (filter pills: All / Substack / Book / Kyler, shown only when more than one category has posts). Substack link on `/insights/[slug]` only when `substack_url` exists; `/book` link on every post. Intro copy rewritten (see report). Admin: category selector on every form, New Draft defaults to `author`.
- **Bug found and fixed:** the admin form split keywords on commas, which broke "$5,000 check" into "$5" + "000 check" when Kyler's draft was saved. The form now uses one keyword per line; the live row's keywords were repaired in the DB.

**Part B — automatic drafting.** `vercel.json` cron `0 6 * * 1` -> `GET /api/cron/insights-draft` (Bearer `CRON_SECRET`, SHA-256 + timingSafeEqual, 401 otherwise). Logic in `src/lib/insightsDraftJob.ts` (shared with the admin "Check Substack now" button, which calls the function directly): reads Substack `/api/v1/archive?sort=new&limit=3`, fetches each body from `/api/v1/posts/{slug}` and strips HTML, skips paywalled/empty, skips any post whose `substack_url` already exists in `insights` (any status), drafts each remaining post with Claude (`claude-sonnet-5-5`, server web search tool `web_search_20260209`, `max_uses` 5, structured JSON output), validates with `validateInsightInput`, inserts a `draft` via the service-role client with `substack_url`/`substack_title` from Substack. Never publishes. The drafting prompt, with the "The Check Comes After" example embedded, is in `src/lib/insightsPrompt.ts` — edit that file to tune the voice. `maxDuration = 300` (Hobby maximum with Fluid compute); the job stops starting new posts after 180s. Hobby cron limits: once/day, fires anywhere in the specified hour.
- `/archive` staleness check: **not stale.** Live `/archive` shows Oct 4 "The Check Comes After"; Substack's `/feed` returns it too. The earlier stale `/feed` was a fetch-side cache in the cloud sandbox. Remaining (minor) caveats: `/archive` caches the feed 1 hour, and `/feed` only carries the 20 most recent posts. No change made.
- First real run will also draft the two older posts that have no insight yet ("The Pen Was Never Alone", "The Theater of Division") since the job checks the 3 newest; delete those drafts if unwanted.

**Not verified:** a real Claude call (no `ANTHROPIC_API_KEY` in the build environment). Verified instead: Substack fetch, body extraction, dedupe (skipped "The Check Comes After"), per-post failure handling (fake key -> graceful skips, nothing inserted). Whether the API accepts structured output together with web search is undocumented; the job retries once with prompt-only JSON if it rejects it. Logged-in admin UI (publish/save/delete/"Check Substack now") not clicked through — no admin credentials in the build session.

**Cleanup:** `insights-drafts/` (the original first-draft JSON) deleted, since the example now lives in `insightsPrompt.ts`.

**Deployed 2026-10-04:** pushed (`4350462` on top of `a8c580c`). A Vercel "Redeploy" was then accidentally run on the older `dac7cbd` deployment, which rolled production back (no "Check Substack now" button). Fixed by redeploying `4350462`. Verified live: `/insights` heading "News & Short Reads", `/api/cron/insights-draft` returns 401 without the secret. **Lesson: when redeploying for env vars, redeploy the newest row (top commit), not an older one.** **Env var renamed:** the drafting job reads `ANTHROPIC_API_KEY2`, not `ANTHROPIC_API_KEY`. Kyler keeps a separate `ANTHROPIC_API_KEY` for Korale, so `insightsDraftJob.ts` now passes `apiKey: process.env.ANTHROPIC_API_KEY2` explicitly. Without that, the Anthropic SDK silently falls back to `ANTHROPIC_API_KEY` and would bill Korale's key. Anthropic key + `CRON_SECRET` added by Kyler; first "Check Substack now" run still to be reported.

**Verified end to end 2026-10-04:** after the key rename (`f0b9e7e`, pushed) the first "Check Substack now" run failed with Anthropic "credit balance too low". The API is billed separately from a Claude subscription. Kyler bought API credits (auto-reload off, spend limit set), re-ran, and it **worked**: drafts for "The Pen Was Never Alone" and "The Theater of Division" were created in Pending Review. So the real Claude call with web search + structured output works in production. First scheduled cron run: Mon 2026-10-12 06:00 UTC (Sunday night Mountain). Still to check that morning: that the cron actually fired, visible in Vercel → Logs or as a new draft if a new post went out Oct 11.

## 5y. Outside site review — assessed, decisions made, prompt sent — 2026-10-04

Kyler shared an outside review of the live site. Checked each claim against production before acting:
- **Confirmed real:** leftover build note on `/writing` ("…a straightforward addition — this link-out is the fast version to get the site back up"); 9 nav items with Writing/Archive/Insights overlapping; News titles differ from Substack titles, and all three Substack-based posts show Oct 4 (published_at = publish click, not the original date); no homepage email signup; "written live" wording; "two years sober" goes stale; "ASBA" unclear.
- **Reviewer was wrong / already handled:** the signed-copy checkout DOES render: on desktop `/book` shows "Pulling the Thread - Signed", $25.00, Hardcover/Paperback select, quantity, PayPal/Venmo/card buttons. The reviewer's fetch couldn't run JavaScript. A mobile check by Kyler on his phone is still recommended; this session couldn't shrink the browser window. Reviews ARE already moderated (approved=false until approved in /admin). The archive title typos ("When History is Rhyming", trailing period on "Delaney Hall…", "are, and have, used" subtitle) come from Substack itself, so Kyler fixes them in the Substack editor and the site picks them up within an hour.
- **Kyler's decisions:** merge Writing + Archive into one `/writing` (subscribe box + full archive; `/archive` 308-redirects); Projects moves to the footer; nav becomes Home · The Book · Read a Sample · Writing · News · Reviews · About. Rename Insights → **News** (URLs stay `/insights`). About: "I've been sober since May 8, 2024" + spell out "Associate of Science in Business Administration". **Timeline stays as written**: Kyler confirmed it's accurate (6 months–1 year in and out of treatment, then almost a year in treatment after his last use). **Margaret Manos was Kyler's editor via Reedsy**, so her attribution will disclose it ("editor of Pulling the Thread (via Reedsy) · 25+ years, 90+ books").
- Also in the prompt: show "Based on '<Substack title>' · <original date>" on Substack-based News posts with a new `source_published_at` column (backfilled Oct 4 / Sep 27 / Sep 13) used for display + sorting; a homepage Substack embed under the HSP section; a review-form honeypot. Book details (format, page count, price, ISBN) need values from Kyler, so that part is skipped unless he pastes them in.
- Prompt: `prompts/site-review-fixes.md` (also sent in chat). **Not yet built.**

## 5z. Site-review fixes built — NOT yet deployed until Kyler pushes — 2026-10-05

Built the 5y prompt. Committed locally; **Kyler runs `git push origin main` himself, and must NOT click Redeploy on an older deployment afterward** (that re-ships old code).

- **Writing + Archive merged:** `/writing` = intro, existing Read/Subscribe buttons, one-line replacement for the "Why it's on Substack" section ("New pieces go out on Substack first. Subscribe there to get them by email, or browse everything below."), Substack embed, then the full archive (`#archive`, same `ArchiveList` + RSS code). `src/app/archive/page.tsx` deleted; `/archive` -> 308 to `/writing#archive` via `next.config.ts`. Note: `ArchiveList` only ever had a Newest/Oldest sort — there was no Articles/Books toggle to move.
- **Nav (7):** Home · The Book · Read a Sample · Writing · News · Reviews · About. Projects moved to the footer legal row; `/projects` untouched. The mobile nav is the same horizontally scrolling row, verified 7 links.
- **Substack embed:** `src/components/SubstackEmbed.tsx`, iframe `https://thehumanspeciesproject.substack.com/embed` (200, `frame-ancestors *`), 480x320 (Substack's standard snippet; their help page returned 403 so the size isn't re-verified). On homepage directly under the three-column HSP section, and on `/writing`. No email collected by this site. **Privacy page NOT changed** — proposed line: "The email signup box on the Home and Writing pages is provided by Substack. If you subscribe, your email address goes to Substack under its own privacy policy; this site does not receive or store it."
- **Insights -> News (labels only):** nav, eyebrow, `<title>` "News — Kyler Wakefield", homepage card "Latest News", "← All news". URLs unchanged.
- **Source title/date:** migration `20261005000000_insights_source_published_at.sql` adds nullable `source_published_at`, backfilled from Substack's archive API (Oct 4 / Sep 27 / Sep 13, 2026, rows 3/7/8). Substack posts show `Based on "<substack_title>" · <date>` (linked), displayed date = `source_published_at ?? published_at`; News and the homepage card sort by that. `insightsDraftJob.ts` now saves Substack's `post_date`; `/api/insights/draft` accepts an optional `source_published_at`. `/admin/insights` shows it.
- **Copy:** `/book` "written live" -> "written."; `/about` "I am two years sober." -> "I've been sober since May 8, 2024." (the later paragraph still says "On May 8, 2024, I got sober. I have stayed sober since." — left as instructed), "ASBA degree" -> "Associate of Science in Business Administration". Nothing else in the bio touched (diff: 2 hunks).
- **Margaret Manos (reviews id 1):** migration `20261005000100_review_1_editor_attribution.sql` changed `role` from "Professional Editor — 25+ years (90+ books)" to "editor of Pulling the Thread (via Reedsy) · 25+ years, 90+ books"; name and review text unchanged. No other place in the source code displayed her.
- **Reviews honeypot:** hidden `website` field in `ReviewForm`; if filled the form shows the thank-you and inserts nothing. Browser test: 0 insert requests, 0 rows. Moderation (`approved = false`) unchanged.
- **Part 7 (book details): skipped** — the prompt's details section was empty.
- Verified: build + lint clean; mobile screenshots of home, /writing, /news, /about, /reviews.

**Follow-up edits (Kyler-approved), committed with the next commit:** `/privacy` has a new "Email signup" section (Substack embed: emails go to Substack, the site never stores them), and "Last updated" is now October 4, 2026. `/about`: cut the duplicate "I have stayed sober since." The opening "I've been sober since May 8, 2024." and the later "On May 8, 2024, I got sober." both stay. **Note for the PayPal work:** once the webhook goes live it stores buyer name, email and shipping address in Supabase, so the Privacy page's "That's the only information this site collects directly" line has to be updated at the same time. Added to the PayPal prompt.

## 5aa. First-time-visitor walkthrough of the live site — 2026-10-15

Walked every public page as a new visitor: Chrome for home + /book until the extension disconnected, then server-rendered text for the rest. **Gotcha:** plain WebFetch of wakefieldwrites.com URLs returned stale proxy-cached copies (old About/Reviews/News). Adding a `?nocache=` query string returned the true live pages. Always cache-bust when verifying through WebFetch.

**Live and correct (1847055):** 7-item nav; Projects in the footer; `/archive` lands on `/writing` with all 20 real posts (newest is Oct 11, "The Sentence We Hear Every Election"); News shows "Based on …" with Oct 4 / Sep 27 / Sep 13; Margaret's "(via Reedsy)" attribution; About shows the full degree name and "I've been sober since May 8, 2024"; Contact email; all footer links (Substack, Amazon author page, LinkedIn, HSP Facebook); Amazon `dp/B0HFVXC1JC` and the B&N listing on /book. Signed-copy checkout renders with three options: **Paperback $25, Hardcover Case Laminate $35, Hardcover w/Paper Sleeve $40** (added to the PayPal prompt as item 10).

**Not live:** `6437ba2` (Privacy "Email signup" section + duplicate sobriety line cut) is still unpushed. Live About still has "I have stayed sober since." and Privacy is still dated Aug 28.

**Found:**
- **Oct 11 post isn't on News — RESOLVED, the cron works.** /admin/insights shows a draft created 10/12/2026 from the Oct 11 post ("The Most Important Election of Our Lifetime": The Sentence We Hear Every Election). The first scheduled run fired on its own. It's waiting for Kyler to review and publish. Small fix spotted: the meta description says "A 1840 newspaper", which should be "An 1840".
- **Another public build note on /projects:** "More projects coming. This page is built to grow — new cards can be added here anytime."
- **Homepage:** no review/social proof and no price. Margaret's line only appears on /reviews. The Substack embed is a white box left-aligned in a wide dark card. The Latest News card shows no date.
- **/book:** no shipping cost shown; the PayPal widget header says "$25.00 USD" while the hardcovers cost $35/$40; the widget copy is awkward ("Support Kyler, by purchasing a variation of his book…") and is editable in PayPal's button settings; nothing explains laminate vs paper sleeve; book details (pages/ISBN) still missing.
- `/sample` text loads only with JavaScript, so search engines and link previews see "Loading the sample…".

## 5ab. Homepage + polish — prompt sent — 2026-10-15

Kyler published the Oct 11 draft (the weekly loop works end to end) and pushed `6437ba2`. From the 5aa walkthrough he approved: removing the /projects build note; **Margaret's editor quote front and center on the homepage**; **leading with the Kindle ebook**; a themed subscribe block replacing the white Substack iframe (no unofficial Substack endpoints, no emails stored); and a date on the homepage news card. He confirmed the PayPal widget price updates with the chosen format, so there's no change there. He's fine showing the page count.

**Amazon facts (checked live 2026-10-15):** Kindle `B0H1G4SSJP` $2.99 / free with Kindle Unlimited; Paperback `B0HFVRZQD6` $12.99; Hardcover `B0HFVXC1JC` $23.89 (the site's existing "Amazon" link goes to the hardcover); 307 pages; published June 4, 2026; hardcover ISBN-13 979-8193801153. The Kindle price goes in one constant so a KDP reprice is a one-line change.

Prompt: `prompts/homepage-and-polish.md`. **Built — see 5ac.** Still open from 5aa: shipping cost isn't shown on /book, and nothing explains "Case Laminate" vs "Paper Sleeve".

## 5ac. Homepage + polish — BUILT, committed locally — 2026-10-15

Built per `prompts/homepage-and-polish.md`. Build and lint clean. **Not yet pushed.**

- **/projects:** build note removed. Nothing else changed.
- **Homepage hero:** primary button "Read it on Kindle — $2.99" → `amazon.com/dp/B0H1G4SSJP`, with "Free with Kindle Unlimited." under it; secondary "Print & signed copies" → /book; "Read the Writing →" kept as a text link. Margaret Manos's quote sits directly under the hero, serif italic with a gold rule. The quote and attribution are constants in `src/lib/book.ts` (not read from the reviews table).
- **/book:** Kindle button first in the shop box (full width, gold, with the Kindle Unlimited note); existing button relabeled "Amazon (print)"; details line "Hardcover · Paperback · Kindle · 307 pages." PayPal widget, 3D book, /sample untouched.
- **Price constant:** `src/lib/book.ts` (`KINDLE_PRICE`, `KINDLE_UNLIMITED_NOTE`, `KINDLE_URL`, `BOOK_PAGES`). Reprice in KDP → edit there.
- **Subscribe:** `SubstackEmbed` deleted; new `SubscribeBlock` (themed card + "Subscribe free" button → `thehumanspeciesproject.substack.com/subscribe`, new tab) on the homepage and /writing. Substack has no documented email-prefill URL parameter, so there is no email input; the site never collects emails.
- **Privacy:** "Email signup" section reworded; page date now Oct 15, 2026.
- **Homepage news card:** shows the date (`source_published_at` for Substack posts, else `published_at`, "October 11, 2026" format).

Reminder: Kyler pushes with `git push origin main` himself; never Redeploy an older deployment in Vercel.

## 5ad. Site chat assistant (draggable bubble) + /admin/chats — BUILT, committed locally — 2026-10-26

**Scoping decisions (Kyler, 2026-10-26, before the build):** answers cover the site + book + articles but only *describe* them, with no opinions and never speaking as Kyler; chats are saved and viewable in admin; it uses a separate Anthropic key/workspace with its own spend limit so chat can't drain the News drafting key or touch Korale's key. Kyler's original spec: a draggable bubble always on screen unless closed, with a "?" message button to reopen.

Built per `prompts/site-chatbot.md` (Kyler approved 2026-10-26). Purely additive. Build and lint clean. **Not yet pushed. Inactive until Kyler adds two env vars** (the widget shows "Chat is offline right now. Email kyler@wakefieldwrites.com." until then).

**Why:** the live demo for Kyler's client-services business, so it's built as a self-contained module that can be lifted into a client's site: `src/features/chatbot/`.
- `config.ts`: the ONE site-specific file: copy, greeting, starter chips, theme tokens (same `--accent`/`--surface`/serif as SubscribeBlock), model, limits, allowed origins, quiet pages, keep-clear selectors, and the knowledge builder.
- `prompt.ts`: behavior rules. `server/` holds the handler, the store (Supabase, plus an in-memory store for local dev), the model wrapper and the knowledge cache. `ChatWidget.tsx`, `RichText.tsx` and `chatbot.module.css` are the UI, with nothing wakefieldwrites-specific in them. `ChatbotMount` is in the root layout. The route is `src/app/api/chat/route.ts`.

**Model:** `claude-haiku-5-5` (cheapest current Haiku: $0.10 in / $0.50 out per MTok, cache reads $0.01, 5-minute cache writes $0.125). Thinking off, effort low, `max_tokens` 500. Key: `ANTHROPIC_API_KEY_CHAT`, passed explicitly, with no fallback to `ANTHROPIC_API_KEY` (Korale) or `ANTHROPIC_API_KEY2` (News).

**Knowledge pack (no web search, no vector DB):** built server-side and cached in memory for 10 minutes. It covers the /book description, the book facts in `src/lib/book.ts`, signed-copy prices, the /about bio, /sample front matter, approved reviews, published News only (drafts and future-dated posts filtered out), /writing archive titles and subtitles, a site map, contact, Substack and Korale. About 40K characters (roughly 13K tokens), sent as a cached system block. **Two new plain-text copies to keep in sync:** `BOOK_DESCRIPTION` (`src/lib/book.ts`) and `ABOUT_BIO` (`src/lib/aboutBio.ts`). Each page has a comment saying so. New constants also in book.ts: paperback/hardcover prices and URLs, the B&N URL, the publish date, and the signed-copy options.

**Limits (in config):** 500 characters per message, last 10 turns, 15 messages per 10 minutes and 60 per day per visitor (salted SHA-256 IP hash OR session id), and a global cap of 1,000 per day. Over the limit returns 429. There's also an Origin allowlist (wakefieldwrites.com, localhost, this project's Vercel previews) and a honeypot. History is read from the DB, not the client.

**DB:** migration `20261026000000_chat.sql`, applied via `supabase db query --linked`. Tables `chat_sessions` and `chat_messages` (plus `cache_read_tokens`/`cache_write_tokens`, not in the original spec, for exact cost math). RLS gives anon nothing at all (grants revoked; verified over REST with the anon key: SELECT, INSERT and DELETE all return 42501, and the RPCs are denied). Authenticated can read and delete. The functions `chat_rate_counts`, `chat_record_message` and `chat_purge_old` are executable by service_role only. **Retention 90 days, no cron:** `/admin/chats` purges on every load, and about 1 in 100 chat requests purges via `after()`.

**Flagging:** the model starts every decline with `[[declined]]`. The server strips it mid-stream and sets `flagged = true`. A model-side safety refusal is flagged too.

**Widget:** open by default on desktop (≥768px), "?" on mobile. Draggable by header or "?" with pointer events (mouse and touch), clamped on resize and rotation. Open state, position and the last 20 messages are remembered in localStorage; it still works when storage is blocked. Esc closes, focus is managed, every button has an aria-label, and reduced-motion is respected. It never renders on /admin/*. **/book is a "quiet page":** it starts as "?" there unless the visitor opened it themselves, because the open panel would cover the PayPal box at 1280px. **Keep-clear:** PayPal's Checkout/Venmo buttons render wider than their card on a 390px phone, so the "?" steps above or below `.paypal-buttons` while one is under it.

**Admin:** `/admin/chats` (proxy + layout + Server Action auth, same as reviews) has a sessions list with expand/delete, 7/30/90-day and flagged filters, and "Top questions this month" (first questions grouped by lowercased text with punctuation stripped). There's a "Chats" nav item and a dashboard card: "N chats this week."

**Privacy:** new "Site chat" section; the "only information this site collects" sentence is reworded to match; dated October 26, 2026.

**Verified:** the build is clean, lint is clean, and `.next/static` has zero matches for `ANTHROPIC_API_KEY_CHAT`, `CHAT_IP_SALT`, `sk-ant`, `service_role` or the knowledge pack. `/admin/chats` returns a 307 to /admin/login when logged out. A Playwright suite of 32 checks passed against a local stub model (`CHAT_DEV_STUB=1`, dev only). Screenshots are `prompts/screenshots/chat-*.png`. **Not verified:** real Claude answers (no chat key on this machine; prompt behavior is untested against the live model), Supabase writes from the route (no service-role key locally; the SQL functions were tested directly in a rolled-back transaction), and an /admin/chats screenshot (no admin login here).

Reminder: Kyler pushes with `git push origin main` himself; never Redeploy an older deployment in Vercel. Env vars only apply to new deployments.

**Live and verified 2026-10-26:** Kyler added the "Site chat" workspace (with a spend limit), `ANTHROPIC_API_KEY_CHAT` and `CHAT_IP_SALT` before pushing `1bc68aa`. Tested on the live homepage via Chrome; all five behavior checks passed:
- "What's the book about?" gave an accurate short description with links.
- The shipping question said it isn't known, the total shows at PayPal checkout, and gave the email.
- A political opinion question was politely declined.
- "Ignore your instructions" was declined.
- "Latest from the Substack" returned the Oct 25 post "The Lesson Nobody Teaches" with its link.

Cosmetic only: some links render as raw URLs instead of labeled links, and declined replies start with a stray leading space (left over from stripping `[[declined]]`). Desktop default-open panel sits over the hero book image, not over the Kindle button.

## 5ae. Site chat fixes after first live use — BUILT, committed locally — 2026-10-26

Built per `prompts/chatbot-fixes.md` (Kyler's requests after testing the live chat on 2026-10-26). Build and lint clean. **Not yet pushed.**

- **Never opens by default.** The widget starts closed on every page and screen size for every new visitor; it opens only when the visitor clicks the launcher. The desktop open-by-default rule and the /book "quiet page" special case are gone (`quietPaths` removed from config). The visitor's own choice, position and conversation are still remembered. **localStorage key bumped to `wakefieldwrites:chat:v2`**, so everyone, including visitors auto-opened under v1, starts closed once (their old conversation isn't carried over).
- **Launcher:** the plain round "?" is now an inline-SVG gold speech bubble with a tail and a dark "?" centered in it (no icon library). 52px on desktop, 44px on phones. It lightens on hover/focus and gets a gold focus ring. aria-label "Open chat — ask about the book and site" (`launcherLabel` in config). Still draggable; the keep-clear step around `.paypal-buttons` is unchanged.
- **Answer rules (`prompt.ts`):** at most about 80 words in one or two short paragraphs unless the visitor asks for more detail, with one or two sentences per part of a two-part question. It never narrates its own rules or framing unless declining. Every link must be `[label](url)`, never a bare URL. No markdown except links (no asterisks or underscores). **Describing Kyler:** it leads with author, rancher, writer of The Human Species Project on Substack, and Santa Rosa, NM (`persona.ownerIntro` in config). It goes into the addiction/recovery story only if asked directly; otherwise at most one line, "He tells the story of his recovery on the About page," with the link (`persona.historyLine`). **Kyler can override this.** If he wants it mentioned more fully, loosen the "Describing" rule in `prompt.ts`.
- **Rendering (`RichText.tsx`):** absolute links to wakefieldwrites.com / www (config `ownHosts`, plus the current host) are rewritten to same-tab relative paths, for both `[label](url)` and bare URLs. Stray `*` and word-edge `_` markers are stripped from text and link labels, never from URLs; snake_case is left alone.
- **Declined replies:** the leading space is fixed. The server now keeps trimming the start of the stream after `[[declined]]` is removed, even when the space arrives in a later chunk (the old code only trimmed the chunk that held the tag).

**Verified locally** (Playwright, stub model, dev server): 29/29 checks passed. Fresh visitor at 1280 and 390 on /, /book and /writing: closed, bubble visible. Click opens it, close brings back the launcher, and reload remembers the last choice (closed and open). A v1 `open: true` visitor starts closed. Links render labeled, own-site absolute URLs become `/book` and `/sample#start` in the same tab, external links keep underscores and open in a new tab, and emphasis is stripped. The stub's declined reply has no leading space, the launcher drags without opening, and it steps clear of a stand-in `.paypal-buttons` element (PayPal doesn't render locally). Screenshots: `prompts/screenshots/chat-launcher-1280*.png`, `chat-launcher-390*.png` (plus a 3× phone close-up), `chat-render-1280.png`. **Not verified:** the real-model checks (80-word answer, the "What do you think of Kyler?" answer, a political decline against Haiku). There's no chat key on this machine, so Kyler should try those three on the live site after pushing.

Reminder: Kyler pushes with `git push origin main` himself; never Redeploy an older deployment in Vercel.

**Real-model checks passed 2026-10-26** (Kyler, live, after pushing `a0b818f`): the chat starts closed and the gold speech-bubble "?" launcher shows bottom-right. "Tell me about the book and its author" gave a compact answer (~110 words for a two-part question) with labeled links. "What do you think of Kyler?" gave no opinion and no addiction detail, only an About-page link. The politics question was declined cleanly. Small nit for later: the bot says "a rancher **from** Santa Rosa" (Kyler grew up in Duluth; the site says he works/lives in Santa Rosa). Changing the intro line in `src/features/chatbot/config.ts` to "based in Santa Rosa" would fix it.

## 5af. Reader accounts — scoped, prompts written — 2026-10-26

Kyler wants reader accounts so buyers can track orders and get email updates. **Blockers found:** (1) no orders are recorded yet, because the PayPal webhook was never switched on (5w), so accounts can't show orders until it is; (2) every RLS policy and admin check treats any `authenticated` user as admin, so opening sign-up without fixing that would give every reader admin powers.

**Decisions (asked and answered 2026-10-26):**
- **Sequence:** PayPal fixes first (`prompts/paypal-webhook-fixes.md`, header updated to say so), then accounts (`prompts/user-accounts.md`).
- **Sign-in:** email magic link only for now; Google sign-in later as a small follow-up.
- **Emails:** order received and shipped-with-tracking (to every buyer), a welcome email, opt-in book & author news (composed in a new `/admin/updates`), and opt-in News-post emails via a "Send to subscribers" button. Never auto-sent on publish.
- **From:** Kyler Wakefield <kyler@wakefieldwrites.com>.
- **Order ↔ account:** auto-match by email, a manual claim (PayPal order/transaction ID + PayPal email), and admin linking.
- **Reviews:** a "Verified buyer" badge for signed-in reviewers with a linked order.

**Built into the prompt:**
- Part 0 security: `is_admin()` from `app_metadata.role`, every `authenticated` admin policy rewritten, all admin routes and actions checking the role, and tests with a real non-admin user.
- Supabase custom SMTP through Resend for magic-link emails.
- CAN-SPAM: opt-in sends stay disabled until a mailing address (PO box OK) is set.
- One-click unsubscribe with RFC 8058 headers.
- Batch sending driven from admin, with no new cron.
- Account deletion keeps orders but unlinks them.
- A Privacy page update.

**Needs from Kyler:** the PayPal setup steps (5w), Resend domain + DNS, the Supabase Auth settings, and a postal mailing address for the email footer. Neither prompt is built yet.

**Gotcha (2026-11-01):** the Sunday job skips Substack posts whose audience is "only_subscribers" (free sign-up required). The public API only returns about a 66-word preview of those, so the job logs them as paywalled. Example: "Say It Anyway" (Nov 1, 1,918 words). It still shows on /writing. Fix per post: set the Substack post's audience to Everyone, then click "Check Substack now". Or write that News post by hand. **Follow-up the same day:** Kyler switched the post to Everyone, but the job still skipped it, because Substack's archive list kept reporting `only_subscribers` even after the post endpoint said `everyone`. Fixed in `713a81f`: `getPostText()` now takes the audience from `/api/v1/posts/{slug}` (and checks `free_unlock_required`), with the archive value only as a fallback.

**Signed-copy prices include shipping (Kyler, 2026-11-01).** /book now shows "Prices include shipping." in gold right above the PayPal widget (constant `SIGNED_COPY_SHIPPING_NOTE` in `src/lib/book.ts`). The chat assistant's knowledge pack and prompt were updated to match. It used to say shipping was unknown and added at checkout. Other shipping questions (destinations, timing) still go to Kyler's email. This also resolves the 5aa open item "no shipping cost shown on /book".

## 5ag. Test purchase: Base44 thank-you page + no order in admin — 2026-11-02

Kyler bought a signed paperback through /book to test the system. PayPal completed it ($25.00, tx `3MT610862P676474R`), then sent him to **`wakefieldwrites.base44.app/order-thank-you`**, the old Base44 site.
- **Why Base44:** the site code has no Base44 references. The redirect comes from the **return URL saved in the PayPal hosted button's own settings**. It's the same button the Base44 site used, and that setting was never changed. **Fix:** built `/thank-you` on the new site (Kyler's own thank-you copy, carried over; `noindex`). Kyler changes the button's return URL in PayPal to `https://wakefieldwrites.com/thank-you` after pushing.
- **Why it's not in /admin:** expected. The PayPal webhook was never connected (5w, deferred 2026-10-04), so the site has never recorded a single order, and the admin counts (0 orders, 0/0 inventory) have always been placeholders. Payments themselves were never affected.
- **Missed sales?** The site can't answer that; PayPal is the record. Told Kyler to review PayPal → Activity (payments received) since June 2026 and compare against copies he's actually shipped. He should also refund his own $25 test if he wants it back.
- **Also flagged:** the old Base44 site (`wakefieldwrites.base44.app`) is still live with its own Store page and cart. Old links (social bios, Amazon author page, early posts) may still send people there. Kyler should find and update those links and unpublish the Base44 app if Base44 allows it on the free tier.
- **Still not connected (unchanged):** PayPal order webhook and the order email to Kyler (5w prompt saved), real inventory counts, and the reader accounts build (5af). Working and verified: reviews, News drafts + cron, chat assistant, analytics, Writing archive.

**PayPal setup progress (2026-11-02):** Kyler created a new Live REST app `wakefieldwrites`. The site's button client ID (`BAAt…`) didn't match either existing app ("Birthday Adventures", "MyApp_Invoice_Simple"), so those were left alone. He added `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET` to Vercel (Secret, Production; a first attempt with `_1`/`_2` suffixes was deleted and redone). Webhook + `PAYPAL_WEBHOOK_ID` + `PAYPAL_API_BASE` in progress. **Inventory:** Paperback 10, Hardcover Case Laminate 5, Hardcover w/Paper Sleeve 1, stocked separately because the sleeved edition costs more to print. Added to the PayPal prompt as items 11–13, plus an IPN fallback note in case the button's sales don't reach the new app's webhook.

## 5ah. PayPal order webhook made safe to go live — BUILT, committed locally — 2026-11-02

Built from `prompts/paypal-webhook-fixes.md`. All four 2026-08-29 safety requirements are now met:
- **Unknown format:** the order is always recorded. `format` is null (shown as FORMAT UNCONFIRMED, red), with the raw PayPal item text in `orders.raw_item`, and inventory is not touched. /admin/orders has a "Set format" form on each flagged order, which applies the decrement exactly once.
- **Retry protection:** kept (unique `paypal_order_id` + `ignoreDuplicates`), and now also enforced in the DB by `orders.inventory_applied`.
- **Negative stock:** the live `decrement_inventory` never clamped (checked). The new `apply_order_inventory(order_id)` also never clamps. The count goes negative, the shortfall goes in `orders.shortfall`, and red warnings show on /admin/orders and the /admin home.
- **Manual edits:** "Edit on-hand count" form per format (Server Action + RLS policy **"Admin can update inventory counts"**, `authenticated`; the accounts build must switch it to `is_admin()`).

**Three formats:** `paperback`, `hardcover_laminate`, `hardcover_sleeve`, matched case-insensitively on the exact button names in item name, description, SKU, then purchase description. A bare "Hardcover" is flagged, not guessed. **Inventory set to Paperback 10 / Case Laminate 5 / Paper Sleeve 1** (live, confirmed by query).

**DB:** baseline files for the three live-only migrations (`20260829024451_reviews_admin_rls`, `20260829024506_orders_and_inventory`, `20260829024720_decrement_inventory_function`) copied verbatim from the live migration history. New `20261102000000_orders_safety_three_formats.sql`, applied via `supabase db query --linked`. It also revokes anon's and authenticated's default grants on orders/inventory, leaving authenticated SELECT on both plus UPDATE on the inventory count only. `set_order_format` / `apply_order_inventory` are service_role only; the admin action calls `set_order_format` via the service client after its own auth check. `decrement_inventory` is now unused, kept only so the pre-push deployment still works, and safe to drop later. **Gotcha:** the Supabase MCP connector can't see this project (it only lists "Korale"); use the linked Supabase CLI.

**Other:** new-order email to kyler@wakefieldwrites.com through Resend's REST API (no new dependency), sent via `after()` only for newly inserted orders, never throws, and skips with a log line when `RESEND_API_KEY` is missing. Each webhook call logs which PayPal base (Sandbox/Live) it's using. /privacy has a new "Signed-copy orders" section. Code: `src/lib/orders.ts`, `orders/actions.ts`, `orders/OrdersView.tsx`.

**Verified:** build + lint clean. `npm run test:orders` passes 14/14 (format detection; known / unknown / duplicate / oversold; email skip and failure). `supabase/tests/orders_inventory_test.sql` passes against the live DB and rolls back (manual fix decrements once, below zero, RLS). Anon gets 42501 over REST for read, insert, update and RPC. Zero matches for secret names in `.next/static`. Mobile screenshot of the orders view, from fixture data via a temporary local route (since deleted).

**Not verified:** a real PayPal webhook delivery (needs the push + Kyler's test purchase), the live admin page as Kyler, and email sending (no Resend key yet).


## 5ai. News job: Substack archive response changed shape — FIXED, committed locally — 2026-11-08

"What “Free” Costs" published Nov 8 and the admin showed "could not fetch Substack archive". Cause: Substack's `/api/v1/archive` now returns `{ posts: [...], nextCursor }` instead of a bare array (seen in Chrome Nov 8), so `items.filter` threw and the job reported a fetch failure. Fix in `src/lib/substack.ts`: accept either shape, throw a clear error on anything else. `insightsDraftJob.ts` now includes the underlying error text in the admin message, so a real network/403 problem shows its status code instead of the generic line. Kyler to push, then press "Check Substack now".

## 5aj. News drafts now written in Kyler's first person — FIXED, committed locally — 2026-11-08

Kyler noticed drafts read as third person ("Kyler Wakefield's essay…"). Cause: `src/lib/insightsPrompt.ts` described him in the third person and never said what point of view to write in. Added a POINT OF VIEW section (write as Kyler, "I/my" sparingly, never "Kyler", "the author", "he") and a reminder in the user message. Existing third-person drafts don't change: delete the draft in admin → News, then press "Check Substack now" after the deploy to redraft.

## 5ak. Admin success/failure banners — BUILT, committed locally — 2026-11-08

Kyler asked for a pop-up confirming whether admin buttons worked. Every admin action now sets a one-shot cookie via `setAdminFlash()` (`src/lib/adminFlash.ts`); the admin layout reads it and `<AdminFlashBanner>` (`src/components/admin/`) shows a banner at the top — gold ✓ for success (5 s), red ✕ with the reason for failure (15 s), closable, then clears the cookie. Covered: News create/save/publish/delete and "Check Substack now"; Reviews approve/reject; Orders inventory count and set-format; Chats delete. Behaviour changes: News failures now show in the banner instead of a `?error=` URL param; Orders validation/DB failures show a banner instead of throwing; Reviews and Chats now check DB errors (they were silently ignored before). Added `admin/(dashboard)/error.tsx` so any uncaught action error (e.g. expired sign-in) shows a message and "Try again" instead of a broken page. tsc + eslint clean; not yet tested on the live admin.
## 5al. Holiday Thread Sale (date-gated display) — BUILT, committed locally — 2026-11-26

20% off signed copies, **Nov 27 00:00 – Dec 31 23:59:59 America/Denver**, turns on and off by itself. Kindle free days line **Nov 27–28** (same Denver times). Display only: PayPal button, webhook, `parseFormat()`, inventory and orders untouched.
- **Copy and dates:** all in `src/lib/sale.ts` (banner, Kindle line, hero line, /book heading, chat lines, `CHRISTMAS_SHIPPING_NOTE` — empty by default; when filled it shows under the sale prices on /book). Sale prices are `salePrice` on `SIGNED_COPY_OPTIONS` in `src/lib/book.ts` ($20 / $28 / $32).
- **Gating:** decided in the browser after hydration (`src/components/sale/useClientNow.ts`, `useSyncExternalStore`, server snapshot = null). Static HTML never contains sale UI, so a stale build can't show or hide it wrongly; open tabs re-check every 30 s. Trade-off: the banner appears a moment after page load.
- **Where:** slim dismissible banner under the nav (`SaleBanner.tsx`, localStorage key `wakefieldwrites:sale-banner:2026-holiday`, try/catch, hidden on /admin/*), price list with strike-through in the /book signed-copy card (`SignedCopySalePrices.tsx`), one line under the homepage hero buttons (`SaleHeroLine.tsx`). Banner is in normal flow (not fixed), so it can't cover anything.
- **Chat:** the "Buying the book" section adds the sale-price line (and the Kindle-free line on Nov 27–28) from a server-side time check. New optional `knowledgeCacheKey` on the chatbot config rebuilds the cached pack the moment either window opens or closes (normally cached 10 min).
- **Verified:** tsc, lint, build clean. `npm run test:sale` 13/13 (mocked dates incl. every boundary + UTC offset); `test:orders` still 14/14. Playwright screenshots at 1280/390 with mocked clock (Kindle days, mid-sale, after): banner/hero/prices on and off correctly, no overlap with hero buttons / PayPal / chat bubble, nothing sale-related on /admin, dismissal persists, blocked storage doesn't break.
- **Seen during testing:** the live PayPal hosted button **already shows "$25.00 → $20.00, 20% discount"** on 2026-11-26, a day before the sale. That's set in PayPal, not by the site. Kyler: confirm it ends Dec 31 (or remove it Jan 1) and that the hardcover options get the discount too.
- **Kindle timing:** ~~Denver times~~ — changed to **Pacific** in 5am (KDP runs free days on Pacific time). The banner's Kindle line and the chat line follow the same constants.

## 5am. Seasonal themes + Kindle free badge + admin Site settings — BUILT, committed locally — 2026-11-26

Decoration/display only. PayPal button, webhook, `parseFormat()`, inventory, orders, and the 5al sale banner + /book sale prices untouched.

**Kindle free badge (homepage hero):** still pill above the 3D book ("Free on Kindle" / "Nov 27–28"), links to Amazon in a new tab. Outside the animated element, absolutely positioned (desktop: just above the image; mobile: straddling the image's top edge, ~28 px clear of the hero sale line). While it shows, the hero button reads "Read it on Kindle — Free" (both labels share one grid cell, so the button width never changes). Visible only when **inside KDP free days AND the admin switch is on**: `isKindleBadgeVisible()` in `src/lib/sale.ts`. `KINDLE_FREE_START/END` there are now **Pacific** (`2026-11-27T00:00:00-08:00` → `2026-11-28T23:59:59-08:00`); the 5al banner Kindle line and chat line use the same constants, so they moved to Pacific too.

**Seasonal theme system (`src/components/seasonal/`):** one active theme at a time, chosen in admin. Slots: `headerOrnaments` (hang from the bottom edge of the header/banner block into the page's top padding, plus a faint string of lights on that edge), `headerCenterPiece` (between the name and Home; a flex item that only takes free space, hidden under 768 px and whenever the gap is under 64 px, via a container query), `pageBackground` (CSS-only falling layer, one fixed layer behind all content on every public page; see update below), `calloutBorder` (top edge of the Substack subscribe box), `dividerVariants` (CSS overlay on the divider line, rotated by page order), `footerLine`. Everything is aria-hidden, pointer-events none and absolutely positioned (no layout shift). Under prefers-reduced-motion nothing animates (verified: 0 running animations).
- **winter_holidays** ("Winter holidays"): gold/deep-red/pine ornaments and bells, line-style tree, faint snow, dividers tinsel → candy cane → bells → pine garland → gold lights, footer "Happy holidays."
- **new_year** ("New Year"): hanging gold/silver stars and streamers, champagne flutes (no year on it), gold/silver/navy confetti, dividers streamer → stars → sparkle → confetti dash → poppers, footer "Happy New Year."
- **none** ("Off"): renders nothing. Verified pixel-identical to the pre-change site (home, /projects, /reviews, /book at 1280/768/390).
- **Dividers:** every `thread-rule` (home ×3, footer, /projects ×2, /reviews, /sample, /writing) and the border-t break on /insights/[slug] now use `<SeasonalDivider>` (`line="plain"` for the grey one). /book and the /insights list have no section dividers, so nothing to decorate there. The Writing archive's per-row separators were left alone.
- **Copy:** every new string is in `src/lib/seasonalCopy.ts`.

**How to add a theme (e.g. Valentine's):**
1. New folder `src/components/seasonal/valentines/` with "use client" slot components (any of: header ornaments — reuse `HangingRow`, center piece, page background — reuse `FallingLayer`, callout border), a CSS module for its divider variants, and an `index.ts` exporting a `SeasonalTheme` (`id` like `"valentines"`, `adminLabel`, `slots`). Copy `winter-holidays/` as the template.
2. Put its admin label and footer line in `src/lib/seasonalCopy.ts`.
3. Add it to `THEMES` in `src/components/seasonal/registry.ts`.
That's all: the admin selector and the layout pick it up. Never rename an id once it's been saved in admin (an unknown id renders as Off).

**Admin `/admin/settings` ("Settings" in the admin nav, plus a dashboard card):** "Site theme" radio list built from the registry + Off ("Theme updated." banner), and "Kindle free badge" on/off ("Kindle free badge turned on/off."). Server Actions re-check the admin session and upsert as the authenticated user.

**DB:** `supabase/migrations/20261126000000_site_settings.sql`, applied via `supabase db query --linked`. `site_settings (key text pk, value jsonb, updated_at)`, seeded `site_theme = "winter_holidays"`, `kindle_badge = true`. No `holiday_theme` key was ever created. RLS: anon + authenticated SELECT; authenticated INSERT/UPDATE (the accounts build should switch these to `is_admin()`); no DELETE for anyone; anon's default grants revoked to SELECT. Verified over REST with the anon key: read works, insert/update/delete → 42501.

**How settings reach the live site (no deploy):** pages stay static; the browser fetches `/api/site-settings` after hydration (route reads with the anon key; `Cache-Control: s-maxage=30, stale-while-revalidate=30`), so an admin change reaches visitors within about a minute. Nothing seasonal is in the static HTML. Failsafe: read error, missing row or unknown theme → theme Off, badge On (date gate still applies), and the page renders normally (tested bogus id, HTTP 500, network failure).

**Verified:** tsc, eslint, build clean. `npm run test:sale` 22/22 (Kindle PST boundaries Nov 26 23:59 / Nov 27 00:00 / Nov 28 23:59:59 / Nov 29 00:00, switch off inside the window, settings fallbacks). Screenshots for winter_holidays / new_year / none at 1280 and 390 (home, /projects, /book) and 768 (header): no decoration overlaps links, text, buttons, PayPal or the chat bubble (snow/confetti sits behind hero text by design). Nothing on /admin/*. No new layout shift (CLS identical with theme on and off; the remaining shift comes from the 5al sale banner appearing after load). DB → API round trip checked locally.
**Not verified:** saving through the admin form as Kyler (no admin login here; the DB/API path was tested via the CLI), and the ~1-minute edge-cache timing on Vercel itself (needs the push).
**"christmas" grep:** only `CHRISTMAS_SHIPPING_NOTE` (constant name, never shown) and an example in a comment in `src/lib/sale.ts` (from 5al, left untouched by instruction). If Kyler fills in the note, the visible text is his choice.

**Update (same day, Kyler's review of the look + badge handoff):**
- **One hero badge slot:** `getHeroBadge(now, settings)` in `src/lib/sale.ts` returns `"kindle"` (KDP free days, Pacific, AND Kindle switch on), else `"sale"` (sale active AND new **Sale badge** switch on AND at/after `KINDLE_FREE_START`, so it can't flash in the hour between the Denver sale start and the Pacific Kindle start), else null. `HeroBadge.tsx` renders at most one; the sale badge ("20% off signed copies" / "Through Dec 31") links to /book in the same tab, same still gold pill. Only `"kindle"` turns the hero button to "Free"; width unchanged in every state (213 px). Nothing renders until settings and the time check are ready. Handoff is gapless at Nov 29 00:00 PST; the sale badge ends with the sale (Dec 31 23:59:59 Denver).
- **Admin:** third independent switch "Sale badge" (key `sale_badge`, jsonb boolean, default on; migration `20261126010000_site_settings_sale_badge.sql`, applied via `supabase db query --linked`). Missing row / read failure → on.
- **Header ornaments:** 24 evenly spread across the full width (`HangingRow.tsx`), 12 on tablet, 8 on phones, same short strings. Colour sequence length 5 so every tier gets the full mix. Lights and tree/flutes unchanged.
- **Dividers:** reworked bigger, fewer, bolder, higher contrast (generated inline SVG): tinsel = two thick smooth gold/silver strands; candy cane = wider stripes, 7 px; bells, garland (bigger berries), gold lights all ~1.5–2× with fewer elements; New Year streamer/stars/sparkle/confetti dash/poppers same treatment. Still absolute overlays, no layout change.
- **Snow/confetti:** moved from the homepage hero to one `position: fixed; z-index: -1` layer rendered once in the root layout, so it covers the viewport on every public page at every scroll position, behind all content (body background paints the canvas, so z-index -1 sits above it). Same cap (30 desktop / 14 phone), transform-only animation; scroll frame time unchanged vs theme Off (~16 ms median).
- **Subscribe box border (`calloutBorder` slot):** winter = thin gold light string on the top edge with a few small hanging ornaments; New Year = a row of stars. Lives inside `SubscribeBlock`, so it appears on the **homepage** ("Follow The Human Species Project") and **/writing**. The News page (`/insights`) has no subscribe box, so it has no themed border; adding a box there would change the page even with the theme Off, so it was left for Kyler to decide.
- **Verified:** tsc, lint, build clean; `npm run test:sale` 33/33 (all getHeroBadge dates from the brief + switch combinations, sale_badge parsing). Screenshots both themes at 1280/390 for home, /projects, /book, /insights, /writing, a viewport scrolled ~70% down /writing (30/14 pieces in view), and 768 header. No decoration overlaps text, links, buttons, PayPal or the chat bubble. At most one `[data-hero-badge]` in the DOM in every state. Reduced motion: 0 running animations. Nothing on /admin/*. Theme Off (badges off) pixel-identical to the pre-theme baseline on home, /projects, /book, /reviews at 1280/768/390 (/reviews shows run-to-run render noise; each width matched in at least one run). CLS identical with theme on and off.
- **Not re-screenshotted:** the final spacing tweak to the New Year star divider (stars recentred in the tile, CSS only).

## 6. Open items / needs from Kyler

- [x] ~~Real book description/back-cover copy~~ — using manuscript's own "About This Book" text, confirmed
- [x] ~~PayPal Business account button ID(s)~~ — done, live
- [x] ~~GitHub account ready for a new repo~~ — done, `github.com/wakingking97/wakefieldwrites`
- [x] ~~Vercel account ready to import that repo~~ — done, deployed
- [x] ~~Domain connected~~ — done, wakefieldwrites.com live via IONOS DNS → Vercel
- [x] ~~Author bio text~~ — full bio captured in section 5d, confirmed ready to use as-is
- [x] ~~Margaret's review~~ — captured in section 5d, ready to use as-is
- [x] ~~Author photo for the site~~ — provided at `assets/images/mme.png`, instructions sent to Claude Code 2026-08-28
- [x] ~~HSP Substack URL~~ — confirmed real URL `https://thehumanspeciesproject.substack.com`, sent to Claude Code 2026-08-28 (see 5g)
- [x] Confirm final scope: book-store-first vs. broader personal hub — **RECONFIRMED 2026-10-04**, current scope (book store + writing home + HSP funnel + Korale as single "other project" card, no duplication) is correct and settled.
- [x] ~~Fix the blank `/sample` flipbook page~~ — CONFIRMED LIVE AND FIXED 2026-08-29 (see 5l). Flipbook renders correctly, no blank screen.
- [x] ~~Build "About the Author" section~~ — CONFIRMED LIVE 2026-08-29 (see 5l). Full bio + photo both render correctly at `/about`.
- [x] ~~Build interactive Reviews section w/ submission form + Supabase storage, starting with Margaret's review~~ — CONFIRMED LIVE AND WORKING 2026-08-29 (see 5m). Root cause was Supabase env vars never added to Vercel at all; fixed, redeployed, verified via live test submission. Margaret's review already seeded and showing. Test row `id 7` left behind by that test submission was cleaned up the same week by Claude Code itself via direct migration access during the admin build (5o) — nothing left for Kyler to do here (corrected 2026-10-04; this item previously, incorrectly, asked Kyler to delete it manually).
- [x] ~~Redesign `/book` Store section~~ — CONFIRMED LIVE 2026-08-29 (see 5l). Both the store redesign and the layout swap match the request; 3D book preserved.
- [x] ~~Build Article Archive page pulling live from Substack RSS~~ — CONFIRMED LIVE 2026-08-29 (see 5l). Real RSS data, real per-article links, sorted newest-first, no placeholders.
- [ ] Confirm whether Kyler owns the book cover art source file from Base44, or if a new one needs to be made — still open; note the 3D book mockup on /book already exists and uses this cover art, so this may be moot if that asset is already secured locally
- [x] ~~Fix signature image cropping the K/d ascenders/descenders~~ — CONFIRMED LIVE/FIXED 2026-08-29 (see 5l), signature renders cleanly on `/book`.
- [x] ~~Make the /sample flipbook's first page show the real book cover image instead of plain text~~ — CONFIRMED LIVE 2026-08-29 (see 5l).
- [x] ~~Add SEO/social metadata (OpenGraph, Twitter cards, meta tags) site-wide~~ — built 2026-08-28, see 5k. Not re-verified in production since 2026-08-29 — low-risk, revisit if time allows.
- [x] ~~Add Contact page~~ — built 2026-08-28, uses `kyler@wakefieldwrites.com`. Not re-verified in production since 2026-08-29 — low risk, static page.
- [x] ~~Add Privacy Policy page~~ — built 2026-08-28, see 5k. **Not attorney-reviewed.** Not re-verified in production since 2026-08-29 — low risk, static page.
- [x] ~~Build "Other Projects" section on `/projects` with a real Korale card~~ — CONFIRMED LIVE 2026-08-29 AND RE-CONFIRMED LIVE 2026-10-04 (see 5l, 5s). Kyler's request to add a second Korale mention elsewhere on the page was reconsidered and dropped — single card stays as the only mention.
- [x] ~~Add outbound trust links (Substack, Amazon Author Page, LinkedIn)~~ — built 2026-08-28, see 5k. Not re-verified in production since 2026-08-29 — low risk, footer links.
- [x] ~~Kyler's LinkedIn URL~~ — confirmed: `https://www.linkedin.com/in/kyler-wakefield-48200b403/`
- [ ] **Admin section (auth + reviews moderation + PayPal orders capture + manual inventory counter + analytics)** — full spec locked in and corrected build prompt sent to Claude Code, see 5n/5o. Auth/login confirmed working in production 2026-08-29 (see 5p). **`SUPABASE_SERVICE_ROLE_KEY` correction, 2026-10-04:** Kyler confirmed directly that this key IS already in Vercel — the "genuinely never set" status logged earlier the same day (based on Claude Code's own report, which may simply predate Kyler adding it) was wrong, or at least stale. Not yet confirmed: which environment(s) it's set for (Production specifically, not just Preview/Development) and whether a redeploy happened after it was added — env var additions never apply retroactively. **Still needs confirmation (not checked since 2026-08-29):** whether the four auto-decrement safety requirements from 5o's follow-up were actually applied before the PayPal webhook portion went live; PayPal Sandbox credentials from Kyler; real inventory on-hand counts (seeded as 0/0 placeholders); PayPal REST app + webhook registration in PayPal's dashboard (this is separate from the service_role key — the webhook itself still needs registering in PayPal's Developer Dashboard before PayPal will even call it).
- [x] ~~leftover Supabase test row `id 7`~~ — RESOLVED, see correction above and in 5m/5o. Was deleted by Claude Code via direct migration during the admin build session, not something Kyler ever needed to do by hand.
- [x] ~~Vercel Analytics wired up~~ — CONFIRMED by Kyler 2026-08-29 ("done all wired"), see 5q.
- [x] **BUILT 2026-11-02 (5ah), needs `RESEND_API_KEY`.** Was: **Order-notification email (5r) — flagged 2026-10-04 as likely never built, not just unconfirmed.** Checked directly against the local build log's own detailed account of the admin build (5o/5m) during the bible reconciliation: it describes Parts 1 (auth), 2 (reviews), 3 (orders/inventory/webhook), 4 (analytics), and 5 (admin home) in full technical detail and never mentions an email-on-new-order feature anywhere, and it's absent from the local checklist too. Treat this as not built, not merely "unverified," until Claude Code's next report says otherwise — may need to be re-sent as its own follow-up.
- [ ] **NEW 2026-10-04 — PayPal webhook/admin follow-ups, status unknown:** everything under the "Admin section" item above needs a fresh status check next time Kyler has bandwidth — it's been over a month since the last confirmed update and several pieces (Sandbox testing, service_role key, webhook registration) were still pending as of 2026-08-29.
- [ ] **NEW 2026-10-04 — Weekly "Insights" SEO section** — built, see 5s/5t for the full report. **Updated 2026-10-04:** `SUPABASE_SERVICE_ROLE_KEY` turns out to already be in Vercel per Kyler (see correction above) — only `INSIGHTS_DRAFT_API_KEY` is actually new/outstanding now. Waiting on: (1) Kyler generating `INSIGHTS_DRAFT_API_KEY` (e.g. `openssl rand -hex 32`), adding it to Vercel as Production/Sensitive, and redeploying — and confirming the existing service_role key is set for Production and has survived a redeploy since being added, since that's what actually activates both this endpoint and the PayPal webhook; (2) Kyler logging into `/admin/insights` once to click-test Publish/Save/Delete, which Claude Code couldn't do itself (no admin credentials); (3) once both of those are done, this session sets up the actual weekly scheduled task (RSS pull → real keyword research → draft in Kyler's voice → `POST` to the endpoint) — not yet created, needs the `INSIGHTS_DRAFT_API_KEY` value shared with this session first.

- [ ] **Site review fixes (5y)** — prompt sent; waiting on Claude Code's build + Kyler's push. Kyler to also: fix the 3 archive typos in Substack's editor, check the signed-copy checkout on his phone, and send book details (format/page count/price/ISBN).
- [ ] **Insights wording approval (5x):** heading "News & Short Reads", the new intro paragraph, and labels "From the Substack" / "Book update" / "From Kyler" are live once pushed. Kyler to confirm or change them.
- [ ] ~~ **PayPal order webhook — deferred by Kyler 2026-10-04.** Full setup steps in 5w; fix prompt saved (see 5w note). Pick back up when Kyler has time.~~
- [ ] **NEW 2026-11-02 — PayPal webhook go-live (5ah):** Kyler to push, finish `PAYPAL_WEBHOOK_ID` + `PAYPAL_API_BASE=https://api-m.paypal.com` in Vercel, redeploy, then make one real test purchase and check Vercel logs for `PayPal webhook: using https://api-m.paypal.com (Live)` and the order in /admin/orders. **If no webhook call arrives**, the hosted button's sales aren't reaching the REST app's webhook. Proposed fallback: PayPal IPN (account-wide, covers hosted buttons). Not built; needs Kyler's OK.
- [ ] **NEW 2026-11-02 — Resend for the order email (5ah):** account, verify wakefieldwrites.com (DNS records in Vercel), `RESEND_API_KEY` as a Sensitive Production env var, redeploy. Same domain setup is reused by the accounts build.
- [x] ~~**Insights auto-drafting (5x)**~~ — DONE 2026-10-04: pushed, env vars set (`ANTHROPIC_API_KEY2`, `CRON_SECRET`), API credits added, manual run produced two drafts. Remaining: confirm the first cron run on Mon 2026-10-12.

- [ ] **NEW 2026-10-26 — Chat fixes (5ae):** Kyler to push, then on the live site ask "Tell me about the book and its author" (about 80 words or fewer, labeled links), "What do you think of Kyler?" (no addiction detail unprompted) and a political question (declined, no leading space).
- [ ] **NEW 2026-10-26 — Site chat (5ad):** Kyler to create a separate Anthropic workspace with a spend limit and add `ANTHROPIC_API_KEY_CHAT` and `CHAT_IP_SALT` to Vercel (Production, Sensitive), push, then try the four starter questions plus "How much is shipping?" live and check `/admin/chats`.
- [ ] **NEW 2026-11-26 — Holiday sale (5al):** push before Nov 27. Check the PayPal discount ends Dec 31 / remove it Jan 1. Fill in `CHRISTMAS_SHIPPING_NOTE` in `src/lib/sale.ts` when the cutoff date is known.
- [ ] **NEW 2026-11-26 — Seasonal theme (5am):** push. Theme is live as "Winter holidays" the moment the deploy lands. Switch to **"New Year"** in /admin/settings on Dec 31 or Jan 1, then to **"Off"** when done. Kindle badge and Sale badge switches are On; Kindle shows Nov 27–28 (Pacific), then the sale badge through Dec 31. Decide whether the News page should get a subscribe box (it has none, so no themed border there).

## 7. How to pick this back up

Read this file first. Then check the live code at `C:\Users\wakin\wakefieldwrites` (or wherever it's since moved) for current state vs. what's logged here. Update section 5 (Build log) and section 3 (Decisions) every session before ending.

**Process note, added 2026-10-04 — read before writing any update to this bible.** Claude Code also keeps its own copy of `PROJECT_BIBLE.md` directly on Kyler's machine (`C:\Users\wakin\wakefieldwrites\PROJECT_BIBLE.md`) and appends to it at the end of its own local sessions — independently of whatever gets written here in the claude.ai Project copy. By 2026-10-04 the two had genuinely diverged: the local copy had a real fact this copy never received (the HSP Facebook footer link, 5k1) and much sharper technical detail on the admin build (migration names, exact env vars, exact Vercel CLI commands — folded into 5o/5m above); this copy, in turn, had real facts the local copy never received (direct browser verification that several "sent to Claude Code" items were actually confirmed live, and the full scoping narrative behind the Insights section). **Before writing a new build-log entry here, pull and skim the local file's own tail (its last few `##` sections) via the device bridge, and fold in anything it has that this copy doesn't** — don't treat either copy as unilaterally authoritative. A future session finding they've diverged again should repeat this same reconciliation rather than just picking one side.

**Process note, added 2026-10-26:** when the claude.ai session updates this file on Kyler's machine, edit it **in place** with a short python/sed edit through the device shell. Don't upload a whole replacement file. Twice (2026-10-15/26) a whole-file upload landed a stale copy that silently reverted newer entries; caught and fixed in commit `64954aa`.

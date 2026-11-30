---
type: memory
status: active
created: 2026-11-09
updated: 2026-12-01
tags: [memory, questions]
---
# Open questions

- [ ] Stripe Atlas or Bizee for the US company? [[US LLC for Stripe]]
- [ ] Knotwork: check on the live site that requests from one address are refused after the rate limit (needs Gigi's OK, it touches production)? [[Knotwork]]
- [ ] Knotwork: PR #17 (the 429 fix) is live since 2026-11-10. Check Security > Events in Cloudflare that the "Knotwork API" rule stops blocking ordinary visitors? [[Find out why Knotwork answers 429]]
- [ ] Knotwork: does the hub's Durable Object usage stay under the free daily allowance after a normal day? [[ADR-0009 Knotwork keeps one database connection in a Durable Object]]
- [ ] Narrow the Atlas database user from `readWriteAnyDatabase` to `readWrite` on `knotwork`? [[MongoDB Atlas]]
- [ ] Create the `iphone-obs-cam` repo? [[iPhone OBS Cam]]
- [ ] Set up Google Search Console (Domain property gigiberidze.com) so search words for the site and Rouse show up? Also add "Claude" and "MCP" to the Rouse page title and a sitemap? [[Traffic analytics]]
- [ ] Fix the slow cover image (LCP) on the site? [[Traffic analytics]]
- [ ] Knotwork plan: an AI step or not, connectors before teams? (The canvas question is settled: nested blocks, [[ADR-0010 Knotwork canvas is nested blocks drawn from the steps]].) [[Knotwork system plan]]
- [ ] Rouse: approve Claude Code's own permission prompts from the phone? Claude Code's `PermissionRequest` hook can call Rouse over HTTP and return allow or deny (default hook timeout 10 minutes, can be raised to 15 for the ladder). Not in the plan yet; offered for phase 1 on 2026-11-12. [[Rouse]]
- [ ] Rouse: which phone should it wake, and is Telegram on it? Any paid channel (Pushover 4.99 USD once, Twilio per use)? (Open to others: yes, since Gigi asked for sign-up on 2026-11-12.) [[Rouse]]
- [ ] Rouse accounts (MongoDB, live 2026-11-12): Atlas network rule and user checked 2026-11-13. Gigi to run `Rouse - connect database.cmd` on the PC so `MONGODB_URI` matches the new Atlas password, then make their own account first ([[Deploy Rouse]]). Delete the unused D1 database `rouse`? [[ADR-0024 Rouse stores its data in MongoDB Atlas]]
- [ ] Rouse dashboard: is the signed-in Rouse page the dashboard Gigi meant? Should it replace Setup as the page after sign-in? [[Rouse dashboard plan]]
- [ ] Rouse notifications (live since 2026-11-14): Gigi to pair the iPhone from the home-screen app and ring it once; that is the first real test. Calls stay undecided (Telegram free, Twilio paid, or none): [[Rouse pairing and calls plan]]
- [ ] Rouse MCP: PR #11 merged 2026-11-15. Still to do: Gigi connects a real Claude once and gets a first alert on the iPhone: [[Connect Claude to Rouse]]. [[Rouse]]
- [ ] Rouse showcase film (built 2026-11-15): does Gigi like the cut and the music, should PR #13 be merged, and where will the film be shown (the site, social, both)? A vertical or lighter cut is not made yet. [[Render the Rouse showcase film]]
- [ ] Client plan (direction set 2026-11-16): what to prepare first: Upwork and Fiverr texts, lead lists (which business type in each market?), or the suggested site changes? [[Client acquisition]]
- [ ] Lead 2 demo site (online 2026-11-24): Georgian proofread, an English version, and when Gigi sends it to the prospect. [[Client acquisition]]
- [ ] Onyx (live 2026-11-25): the final name (Onyx in use; Tvali, Nox offered)? [[gigiberidze.com]], [[ADR-0034 The site assistant answers from the site's facts on a free model]]
- [ ] Onyx script (PR #16 merged 2026-11-25): Gigi's proofread of the 126 Georgian lines; a try on a real iPhone, Safari, Firefox and a screen reader. [[ADR-0035 Onyx speaks first from a script kept in the visitor's browser]]
- [ ] Lead 2 demo site: "My tickets" is live since 2026-11-25. Gigi to proofread its Georgian wording; corrections go in a new pull request. [[Client acquisition]]
- [ ] One rate-limiting rule on the gigiberidze.com zone for the paths that run a Worker (all demos and apps share the free plan's 100,000 Worker requests a day, and every limiter today sits inside a Worker)? It is a Cloudflare dashboard setting and needs Gigi's OK. [[ADR-0036 Travellers follow a booking with a code, not an account]]
- [ ] Onyx on Claude (PR #19 merged 2026-11-26): checked 2026-11-26, the live chat answers `engine: workers-ai` with the header `X-Onyx-Claude: no_key`, so the Worker does not see a secret named `ANTHROPIC_API_KEY`. Gigi to add it as type Secret with that exact name (a Text variable is removed by every deploy), and to set the Anthropic console credit (prepaid, auto-reload off, spend limit). Then a live test and the real cost per answer. [[ADR-0037 Onyx answers first with Claude Haiku 5.5, paid per use]]
- [ ] Onyx 2 (PR #21 merged 2026-11-27): Gigi's proofread of the Georgian lines and tour captions; Gigi's OK on the branding and motion graphics wording; a try on a real iPhone, Safari, Firefox and a screen reader; whether Claude Haiku writes the move marker reliably. [[ADR-0038 Onyx hosts the site in a confident voice and moves it only from allow-listed actions]]
- [ ] PvP: does the next card have three battles (as its poster and ticket page list) or six? [[PvP Record Book]]
- [ ] PvP: who won the three one-on-one season finals? The site says "to confirm" until Gigi says or the votes are read from the videos. [[PvP Record Book]]

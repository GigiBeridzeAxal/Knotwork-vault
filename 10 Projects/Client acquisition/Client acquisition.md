---
type: project
status: active
created: 2026-11-15
updated: 2026-12-01
tags: [project, business, clients]
url: https://claude.ai/artifact/CFQBSduzK7XqgQpADcr1wq
---
# Client acquisition

The plan for turning the portfolio into paying clients. Gigi set the direction on 2026-11-16: AI automation, sold on Upwork and Fiverr and by direct messages to US and local businesses ([[ADR-0029 Lead with AI automation on Upwork, Fiverr and direct messages]]). The visual plan (private artifact, version 2) is at the `url` above.

## Positioning
"I automate the repetitive work in your business with AI: answering customers, following up leads, bookings, invoices and reports. Built to run on its own, and cheap to keep running."

- The category is crowded, so the edge to repeat everywhere is reliability: error handling, alerts when something breaks, near $0 a month to run.
- Proof: [[Knotwork]] (a whole automation engine), [[Rouse]] (an AI that reaches a human when it matters), production work on Gigr.
- Custom agents and MCP servers stay on the menu as the specialist, higher-priced offer.

## Offers and starting prices
Starting points from typical market ranges, not measured. First two or three jobs at the low end for reviews, then raise.

| Offer | Price | Time |
|---|---|---|
| **One automation, end to end** (main offer; n8n, Make or custom code) | $400 to $1,500 (first clients $150 to $400) | 3 to 7 days |
| AI assistant for customer messages (site, WhatsApp, Messenger, Instagram; several languages; lower prices for local businesses) | $500 to $2,000 | 1 to 2 weeks |
| Automation audit (plan and a short video; price comes off the build) | $150 to $300 | 2 to 3 days |
| Custom agent or MCP server (50% up front) | $1,500 to $6,000 | 2 to 4 weeks |
| Fiverr gig packages | $100 / $300 / $700 | |
| Care plan, offered at every handover | $100 to $500 a month | ongoing |
| Upwork hourly | $30 to $35, then $45 to $60 after 3 to 5 reviews | |

## Channels
1. **Upwork**: title around AI automation; 2 to 3 proposals a day to fresh jobs with verified payment, opened with a 2 minute video. Connects cost roughly $2 a proposal (about $60 to $100 a month); Upwork keeps around 10%.
2. **Fiverr**: three gigs (AI automation, AI customer assistant, custom agent or MCP server), three packages each, replies within an hour. Free to list; Fiverr keeps 20%. (Gigi changed the three gigs on 2026-11-18, see Freelance profiles below.)
3. **Messages to US businesses**: 10 a day, one business type at a time (home services, clinics, real estate agents, small marketing agencies), naming one problem visible from outside.
4. **Messages to local businesses**: 5 a day in the local language (hotels and tour operators, clinics and salons, online shops, real estate). Lower prices, faster yes, first case studies.

Getting paid does not wait for [[US LLC for Stripe]]: platforms pay out directly, direct clients can pay by invoice or bank transfer.

## Using AI on the sales work
AI prepares, Gigi sends. Fine to automate: job alerts (Rouse can ring the phone), proposal drafts, finding businesses, a reply tracker. Never: bots that send Upwork proposals (against Upwork's rules, accounts get suspended), mass identical messages, replies to interested buyers.

## Daily routine (about 90 minutes)
2 to 3 proposals, 10 US and 5 local messages, same-day replies on Fiverr and everywhere else, follow-ups and the tracker.

Planning guesses for 30 days: 300 messages give about 24 replies, 9 calls, 2 to 3 clients; 50 proposals give about 8 replies, 4 interviews, 1 to 2 clients. Replace with real rates after week two.

## 30-day plan
- **Week 1 (16 to 22 Nov)**: rewrite Upwork, publish three Fiverr gigs, record two demo videos, list 100 US and 100 local businesses, start the routine.
- **Week 2 (23 to 29 Nov)**: routine daily, job alerts to the phone, two demos for interested businesses, meet three local businesses that replied.
- **Week 3 (30 Nov to 6 Dec)**: follow-ups, one low-priced platform job for the first review, one local client as a case study, switch business type if replies are under 5%.
- **Week 4 (7 to 15 Dec)**: deliver early, ask for reviews, offer the care plan, put time into the best channel, raise prices one step, write the first client case study.

## Suggested site changes (not built; need Gigi's OK)
- A "What I automate" section with the four offers and "from" prices.
- One line under the name in the hero saying what Gigi builds. No "Hire me" button, per the 2026-10-30 request.
- Two short demo videos (a lead answered, a booking taken).
- A "Want one like this?" block at the end of each case study.
- A booking link next to the email button (Cal.com free plan).
- A local-language version of the offers section.
- Client quotes after the first two clients.

## Lead research
Briefs on single businesses live in private docs, not here: this vault is public, and a named prospect should not read our notes about them. Record only the pattern.

- **2026-11-16, lead 1 (local clothing retailer, several shops, sells through Instagram DMs):** researched, first message drafted, not contacted yet. Private brief linked from the project thread for this lead.
- **2026-11-17, lead 1:** Gigi asked for a working demo to show instead of a message alone. Built as a private repo (not named here): a store in four languages, an order form, a staff panel and a store assistant ([[ADR-0030 Lead demos are one Cloudflare Worker with a rule-based assistant]]). Version 1 went online the same day.
- **2026-11-17, lead 1, version 2:** Gigi asked for real products, the prospect's own branding, speed, a normal checkout and a panel they can manage. Built and online the same day: items with the prospect's own public photos (items showing other companies' logos left out), cart, checkout with pay on delivery or a test card page (real payments need the shop's own bank account), stock that is reserved and released, limits that keep a public demo from being emptied, demo data restored every night. Not sent yet; next is the pitch pack (short video and message).

- **2026-11-24, lead 2 (local travel agency with a large video and social audience):** researched. Signs seen from outside: the website address on their own page does not open, booking links under videos lead to a social page, and the terms sit in a shared file behind a sign-in. First message drafted in the local language and English, not contacted. Private brief linked from the project thread.
- **2026-11-24, lead 2, design first:** Gigi asked for a visual design before any build. A private design canvas with five screens (home on desktop and on phone, one tour page, the booking confirmation, the assistant) was made in the look of the prospect's own posters and videos, checked on desktop and phone in two rounds, and sent to Gigi. No demo site yet; that waits for Gigi's OK. Steps: [[Design a site concept on a canvas]].
- **2026-11-24, lead 2, booking inside an assistant app:** Gigi asked for a design of how a customer would use the agency's MCP server from the three big assistant apps and book without opening a website. A private canvas with seven phone screens: add the agency once, ask in one sentence, a departures board and a boarding pass drawn inside the chat (the pass is the booking form), the deposit paid on the bank's page, the pass kept in the chat; one app is shown in words and links only because card support there could not be confirmed. Rule kept in the design: the assistant only prepares, seats are held only by the person's own tap, and it never sees a card. Design only; the server is not built.
- **2026-11-24, lead 2, showcase film plan:** Gigi corrected the direction: the goal is a short film that shows the offer to the agency, not one more design. A plan was made (private page, linked from the project thread): about one minute, vertical, eleven scenes in three steps. The assistant knows the agency (GEO), offers the agency's connection (listings in the assistants' own directories), and books in the chat (the MCP server). The film is marked as a concept, and one scene is a real recording of what an assistant answers today. Waiting for Gigi's choice of how to make it; nothing built.
- **2026-11-24, lead 2, showcase film made:** Gigi chose the concept film in code and asked that the interface be the real one of the most used assistant app. The film is 65 seconds, vertical, silent, nothing paid. It opens with that assistant's real answer to the customer's question, asked the same day: it sends the traveller to the agency's social pages, drafts the message for them, and says it could not check the price or free seats and that the agency's website did not open. Then the same question with the agency's own app: the assistant offers it, shows the tour, fills the booking from one sentence, two taps (hold the seats, pay the deposit on a test bank page), and the booking lands in the staff panel. The made-up part carries a visible concept label. Delivered to Gigi for review; Gigi sends it.
- **2026-11-25, lead 2, research on booking inside assistant apps:** Gigi asked whether an MCP server is needed. Answer: yes, one server is the only route all three big assistant apps understand, paired with free structured data on the real site; payment stays one link out to the bank's page, because in-chat payment protocols are not open to tour services in this country today. Details and sources: [[Booking inside AI apps]].
- **2026-11-25, lead 2, "My tickets" instead of the phone number:** Gigi asked to take the agency's phone number off the demo site and put a ticket system in its place, and chose the meaning: a page for travellers, not a support inbox. Built on a branch of the private repo, merged on Gigi's OK the same evening and live (pull request #1): booking on the tour page, a deposit on a TEST bank page, a boarding pass with a booking code and four status steps, a "My tickets" page that the device remembers (elsewhere the code plus the last 4 digits of the phone open a ticket), questions to the manager on the ticket, and a staff panel. No accounts, no SMS, nothing paid. Reviewed three times and tested with 28 multi-visitor scenarios; the wording needs Gigi's proofread. Why a code and not an account: [[ADR-0036 Travellers follow a booking with a code, not an account]]. Lessons for the next demo: a limit must never be usable against other visitors (no shared cap on wrong tries); a branch build of a Worker with bindings needs them repeated in the `previews` block ([[Fix red preview build]]).

### Playbook: clothing and shoe shops that sell on Instagram
- **Signs to look for:** no website, "order by DM" in the bio, free delivery, many posts and videos, many Google reviews with no owner replies, reviews in several languages (tourist areas).
- **Lead offer:** a DM assistant on Instagram and Facebook (Meta's official messaging API) that answers price, size, stock, delivery and address in the customers' languages and hands the order to staff.
- **Follow-on offers:** comment-to-DM replies, drafted Google review replies that staff approve, a shared product sheet as the bot's memory, an order tracker with delivery updates, sale broadcasts to opted-in buyers.
- **Demo that lands:** a 2 minute video of a test account answering about the shop's own posted items.
- **Guardrail:** the bot never claims an item is original or answers authenticity questions; it passes those to staff.
- **Demo store that can be reused for the next shop of this kind:** catalog with size and price filters, order form without payment, staff panel (orders, stock per shop, phone photos), assistant that answers from live stock, review reply drafts. Sample items only, a "demo, not the official site" notice on every page, hidden from search. What the checks showed: test the pages in the shop's languages with a native reader, test on an iPhone, and keep the staff passcode out of the page before sending the link.
- **Starting price guess (local):** about $370 to $930 setup plus $55 to $110 a month for the DM assistant; a 2 week Instagram-only pilot first. Not tested.

### Playbook: travel agencies that sell through social posts
- **Signs to look for:** no working website, tours posted as pictures with the price inside the image, "book by message or phone", the same questions under every post (price, dates, what is included, visa), terms in a shared file.
- **Lead offer:** a website with every tour on one list (date, price, places left), a tour page that says what is and is not included, a booking request with a deposit, and an assistant that answers from the tour data.
- **Design idea that worked for lead 2:** take the agency's own visual signals and build one strong theme from them. There it was an airport: a departures board for the tour list, boarding passes for tour cards and the booking confirmation, passport stamps for the videos, an information desk for the assistant.
- **Guardrails:** the assistant answers only from tour data; visa, payment and changes go to a manager. Prices and dates are copied as posted and carry the date. Seat counts, waiting lists and online payment are shown as proposals until the agency confirms them. Their photos and logo are stand-ins inside a private design, never published.
- **Being found by assistants (checked 2026-11-24, check again before promising):** a connector listed in an assistant's own directory can be suggested inside a conversation, one added only by its address is never suggested, and no assistant connects by itself to a server it finds on a website. Nobody can buy or guarantee a place in an assistant's answer; structured data alone showed no clear effect in one study. What helps: every tour as plain text on its own page, the same facts in machine-readable form, one sentence repeated everywhere the business speaks, and a monthly check with a fixed list of questions. Sell it as monthly work with a report, never as a ranking.
- **Opening that works in a pitch film:** ask the assistant the prospect's customer question for real, on the day, in a temporary chat, and open with its answer word for word. Label it as real with the date, and label everything invented as a concept.
- **Making a concept look like the real app:** read the computed styles (colours, radii, type sizes, spacing) from the live page instead of working from memory, and build the app's own cards to the vendor's published rules and open design tokens, so the film shows something that could pass their review. No vendor logo, and the look-alike stage is never published as a page, only rendered to video.
- **What to show first (not tested yet):** the design canvas; a working demo only after Gigi's OK.

## Freelance platform automations (plan, 2026-11-18)
Gigi asked for automations on Upwork, Fiverr and Freelancer.com. Plan (private artifact, not built, waiting for Gigi's OK): a "Freelance Lead Desk" that collects new jobs, scores them by rules, drafts a proposal and alerts Gigi's phone; Gigi sends every proposal by hand.
- **Sources:** Upwork's own saved-search alert emails and Fiverr notification emails, forwarded to a new Email Routing address on the site's domain; Freelancer.com through its official developer API, polled by a [[Knotwork]] workflow.
- **Platform rules checked 2026-11-18:** Upwork switched off RSS and treats scripts or extensions that search or act faster than a human as bots (warnings, restriction or ban); its API needs a key approved for that use. Fiverr has no public seller API and bans spam, cold messages and off-platform payment. Freelancer.com offers a public API with search and bids; only single bids Gigi approves, never bulk.
- **Runs on:** Cloudflare free plan (email Worker, D1, Workers AI free allowance), Knotwork, [[Rouse]] for phone alerts. $0 a month.
- **Changed the same day:** Gigi chose a browser-only version instead. Claude uses Gigi's own signed-in Chrome on the laptop (the Claude extension) to read new jobs, pick the best, draft and type proposals into the form; Gigi presses Submit. No servers or APIs. On Upwork, scanning only while Gigi is at the laptop, or Gigi opens a job and asks for a draft (no bot risk); never press Submit.

## Freelance profiles (2026-11-18)
Gigi set the positioning: an agent developer with long programming experience who can set up and automate any kind of work with agents and AI. All three profiles were rewritten around **agentic engineering** the same day, in Gigi's own signed-in Chrome.
- **Upwork:** new title (AI agent developer, agentic engineering, MCP and automation), new overview, 20 skills. Portfolio: [[Knotwork]] is published (editor screenshot, link to the live site). [[Rouse]] is written and waits for Gigi to press Publish.
- **Freelancer.com:** new headline and summary, 5 skills added.
- **Fiverr:** new tagline and About. Gigi asked to delete every old gig (four, confirmed by Gigi) and replace them with three: **Agentic Engineering**, **Website Development**, **MVP Development**. All three are published and active: Agentic Engineering ($100 / $300 / $700), Website Development ($100 / $300 / $700) and MVP Development ($300 / $700 / $1,500, the longest delivery is 30 days because Fiverr offers no 28). Each has one main image made by the gig image rule below.
- **Only real work is cited:** [[Knotwork]], [[Rouse]] and production full-stack work on a live events platform.
- **Gig image rule (Gigi):** the main image of a gig is not a portfolio screenshot. It shows Gigi in the center with several agents (small robots) around, in the look of [[gigiberidze.com]], made with Higgsfield from Gigi's real profile photo. A first version was rejected because the face and hair did not look like Gigi.
- **Hourly rate** is still $15 on Upwork and Freelancer.com; the plan above suggests $30 to $35. Gigi's call.
- The texts live in the project files (`client-strategy/profiles/profile-texts.md`), not in this vault.

## Next
- [x] Profile and gig texts (done 2026-11-18, see Freelance profiles)
- [ ] Gigi: which to prepare next: lead lists (needs a business type for each market) or the site changes ([[Open questions]])
- [x] Website Development and MVP Development gigs; Knotwork in the Upwork portfolio (done 2026-11-18)
- [ ] Gigi: publish the Rouse portfolio piece on Upwork, and say whether the gig images look right (face and hair)
- [ ] Gigi: OK the Freelance Lead Desk plan, and choose for Upwork: Gigi opens jobs and Claude drafts, or Claude scans too while Gigi is at the laptop

- [ ] Gigi: OK or change the lead 2 site design (private canvas, linked from the project thread); a demo site is built only after that

## Proven models to copy (2026-12-01)
Research on business models others already proved with real revenue, ranked for Gigi (low cost, works from home country, local + US clients). Order: 1 website renewal + monthly care plan, 2 AI review-reply agent, 3 AI front desk for missed calls (text-back first), 4 AI motion/video ad studio, 5 productized subscription (Designjoy model), 6 booking system for tour operators, 7 white-label CRM (needs ~$297/mo, later). Main lesson: add a **monthly fee** to every website sale; 1 to 3 sell to the same businesses with one outreach message. Page is private, linked from the project thread. Round 2 (models that market themselves): 1 personalized song gifts in the local language, 2 personal New Year video for kids from the local Santa, 3 animated wedding/event invites with RSVP site, 4 niche AI photo product, 5 AI audio guide for tourists. Waiting for Gigi's pick.

## Related
- [[gigiberidze.com]], [[Rouse]], [[Knotwork]], [[About Gigi]]
- [[Outreach video studio]]: the fixed studio set for outreach videos ([[ADR-0031 Outreach videos are shot in one AI-built studio set]])

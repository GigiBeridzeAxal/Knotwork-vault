---
type: project
status: active
created: 2026-11-30
updated: 2026-12-01
tags: [project, pvp, agent, youtube]
---
# PvP Record Book

Reads who won each battle of a rap battle league that publishes its battles on YouTube, so records, ranks and seasons can be kept UFC style. The league, its host and its MCs are not named here: this vault is public, and names, results and briefs live in private project files.

## How a battle is read
- The host calls each round's side ("from me on the left / right") and three judges vote by side after the last round.
- Left and right are always the host's left and right. Never mirror the judges, and never map a side to a team from lyrics or praise. The side-to-team link needs a sure source: the host naming them, a frame, the bracket (who reached the next round) or Gigi.
- Ratings: none of our own. The record book counts only card battles and shows the league's own ranks; the old seasons keep their own winners ([[ADR-0040 PvP record book counts only card battles]]).
- Claude skill: `pvp-battle-results` (saved by Gigi).

## The agent
- Claude Platform agent "PvP Battle Results" (Opus 5.5, medium effort), environment with unrestricted network, credential vault "Transcripts" in the Console.
- YouTube blocks cloud machines (cloud sessions, agent sandboxes, GitHub Actions), so the agent gets captions from TranscriptAPI ([[ADR-0039 PvP agent gets YouTube captions from TranscriptAPI]]). The key lives only in that credential vault as the environment variable `TRANSCRIPT_API_KEY`, limited to transcriptapi.com.
- Use: start a session with the "Transcripts" vault, send a YouTube link. About $0.23 and 1 TranscriptAPI credit per battle.
- Known gap: some older videos only have YouTube's English auto-captions over local-language speech, which are useless. Options under discussion: a speech-to-text fallback service, a small always-on box at home, or Gigi entering old results by hand.

## Site design
- 2026-11-30: three design directions for the league's site (event cards, season bracket, record book, latest battles) in the league's own poster style. Kept as private files, marked as a concept.
- Gigi picked the cinematic night look. 2026-12-01: five pages built in it as private files: home, battle page (face-off, judges' scorecard, verse timestamps, road to the final, a spoiler-free switch), season page (bracket, all battles, standings), duo profile (record, rating chart, solo records) and the record book (duo and solo tabs, how ratings work, battles waiting for a check). One shared style sheet; screens at desktop and phone width delivered for review.
- 2026-12-01, second round on Gigi's feedback: cards first. The home page leads with the next card (all its battles with the league's ranks, a countdown, ticket prices, a QR code to the ticket seller's page and a ticket page that redirects there). A seasons page keeps the old formats as an archive with their brackets and who won (finals not read yet say "to confirm"). The record book counts only card battles ([[ADR-0040 PvP record book counts only card battles]]); the rating chart and every rating number are gone. Screens delivered for review.
- 2026-12-01: Gigi named the champions of the three one-on-one seasons. The seasons page, the home page and the duo profile now show them, so no old final says "to confirm" any more.

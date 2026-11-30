---
type: project
status: active
created: 2026-11-30
updated: 2026-11-30
tags: [project, pvp, agent, youtube]
---
# PvP Record Book

Reads who won each PvP rap battle (FlowFlow Magazine YouTube channel, host Koa Mohawke) so records, ratings and seasons can be kept UFC style. Plan: https://claude.ai/artifact/7qLkABoNjJ4NDqeAvStby5 (open questions to Gigi: Card 01 winner, whether Season Off counts, where the record page lives).

## How a battle is read
- Host side calls: "ჩემგან ხელმარჯვნივ / ხელმარცხნივ" (from me on the right / left). Judges vote "ჩემი ხმა მარცხნივ" etc.
- Left and right are always the host's left and right. Never mirror the judges, and never map a side to a team from lyrics or praise. The side-to-team link needs a sure source: the host naming them, a frame, the bracket (who reached the next round) or Gigi.
- Skill: `pvp-battle-results` (Claude skill, saved by Gigi).

## The agent
- Claude Platform agent "PvP Battle Results" (Opus 5.5, medium effort), environment `game-art-env` (unrestricted network), credential vault "Transcripts" in the Console.
- YouTube blocks cloud machines (cloud sessions, agent sandboxes, GitHub Actions), so the agent gets captions from TranscriptAPI ([[ADR-0039 PvP agent gets YouTube captions from TranscriptAPI]]). The key lives only in that credential vault as the environment variable `TRANSCRIPT_API_KEY`, limited to transcriptapi.com.
- Use: start a session with the "Transcripts" vault, send a YouTube link. About $0.23 and 1 TranscriptAPI credit per battle.

## Known results (B2B Season 1)
- 1/4 IKKA x ID vs TAHA x BXNNY: TAHA x BXNNY (host's left), 3 judges.
- 1/4 BOTANIKOSI x SHIO vs KAMI x MOSKA: KAMI x MOSKA advanced (they are in the final); the captions alone don't say the side.
- 1/2 MARLO x JJ vs TAHA x BXNNY: TAHA x BXNNY (host's left).
- Final TAHA x BXNNY vs KAMI x MOSKA: KAMI x MOSKA (host's right), champions, 3-0.

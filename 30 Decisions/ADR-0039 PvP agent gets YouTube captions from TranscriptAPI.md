---
type: decision
status: accepted
created: 2026-11-30
updated: 2026-11-30
date: 2026-11-30
tags: [decision, pvp, agent, youtube]
supersedes:
superseded-by:
---
# ADR-0039 PvP agent gets YouTube captions from TranscriptAPI

## Context
The [[PvP Record Book]] agent needs a battle's local-language auto-captions. Gigi wants it to work without their PC. YouTube refuses cloud addresses: the cloud session, the agent sandbox (yt-dlp "Sign in to confirm you're not a bot", youtube-transcript-api blocked) and a GitHub Actions runner all failed on 2026-11-30.

## Options considered
1. Read captions in the desktop browser on Gigi's PC. Works, but needs the PC on.
2. A third-party transcript API. Supadata (100 a month free) or TranscriptAPI (100 free credits once, then $5 a month for 1,000).
3. Download audio and transcribe it ourselves. Also blocked by YouTube from the cloud.

## Decision
Option 2 with TranscriptAPI, Gigi's choice. Free tier first; a season is about 10 battles. It returned the local-language auto-captions on the first try (2026-11-30). The key is stored only in the Claude Console credential vault "Transcripts" (header injection for transcriptapi.com); the agent never sees or prints it.

## Consequences
- 1 credit per transcript; listing a channel's latest videos is free.
- If TranscriptAPI stops or blocks, fall back to option 1.
- It cannot help when YouTube only has wrong-language auto-captions for a video (seen on some older uploads); that needs speech-to-text from the audio.

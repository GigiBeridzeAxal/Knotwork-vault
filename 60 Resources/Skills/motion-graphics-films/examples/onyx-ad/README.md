# Onyx ad: example stage

A 21.4 s vertical (1080 x 1920, 30 fps) ad for Onyx, the assistant on gigiberidze.com, made on 2026-11-29 with the motion-graphics-films skill. No voice: Onyx speaks in typed cards, and every card line is one he really says on the site. Kept here as a second worked example for the skill (a character film without narration).

- `stage/timeline.js` holds every time in the film; `stage/film.js` draws any moment as a pure function of t (`window.seek(t)`); `stage/film.css` has the site's own colours, Onyx's shapes, the speech card and the ring.
- `stage/render.mjs` renders frames with motion blur and encodes `out/preview/onyx-ad-silent.mp4`; `stage/shots.mjs` makes contact sheets, stills and 8-frame strips; `stage/cues.mjs` writes the sound cue list.
- `cap/cap.mjs` captures the real home page at 360 x 640 (2x) at the scroll positions in `TL.site.shots`. Save the PNGs as `stage/assets/site/y<scroll>.jpg` (quality 92). The screenshots are not kept here.
- Fonts: Bricolage Grotesque, Manrope and JetBrains Mono woff2 files from the npm `@fontsource` packages into `stage/assets/fonts/`. `emoji-subset.ttf` is a five-glyph subset of Noto Color Emoji (SIL Open Font License).
- Sound: `snd/sfx.py cues.json sfx.wav` (the kit's effects plus boop, glint, wobble and a pitch field), `snd/music.py music.wav` (music made in code at 107.14 bpm, beat 0.56 s, so the 0.28 s mood cuts land on 8ths), `snd/mix.py cues.json music.wav sfx.wav mix.wav` (music ducked while Onyx types, -16 LUFS, true peak under -1.5 dBTP).
- Final version (2026-11-29): Gigi chose a generated track (Higgsfield `elevenlabs_music_v2_5`, 24 s). `snd/fit.py` fits it to the film; then `mix.py cues.json music_fit.wav sfx.wav mix.wav --music-db -3.5`. Rendered and mixed in the Higgsfield sandbox, delivered there.

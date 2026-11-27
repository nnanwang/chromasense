# ChromaSense React prototype

A front-end concept for browsing conservation stories and exploring *The Entombment* (1554) by Moretto da Brescia at The Metropolitan Museum of Art. The museum publishes an account of its treatment with real before, process, and after photographs. The prototype compares a before-treatment photograph supplied for this prototype with the public-domain current artwork image, and uses React, browser speech synthesis, and optional Web Audio cues. It needs no model training, account, backend, or image dataset.

## Run

```bash
npm install
npm run dev
```

Open the local address printed by Vite. On macOS, you can also double-click `start-website.command` to install dependencies if needed and open the local preview. Run `npm run build` for a production build.

## Collection and artwork experience

The homepage has a featured artwork, category filters, and search. *The Entombment* card opens the working audio explorer. Three other cards show original SVG concept illustrations for wall art, textiles, and works on paper; each is labeled **Concept image** and explicitly states that it is fictional. The featured story can be opened directly with `?artwork=the-entombment`, and browser Back works.

The detail page uses the collection's cream, dusty rose, and deep green visual system. Visitors can select three regions discussed in The Met's treatment account: Saint John's red drapery, Christ's loincloth, and lower-left paint losses. The account identifies old darkened retouching on the drapery; shows three treatment stages for the loincloth; and describes losses most prominently at lower left. Each region has a text description, narration, a distinct musical cue, and a link to the museum's evidence.

## Evidence and image use

- [The Met's conservation account](https://www.metmuseum.org/perspectives/moretto-da-brescia-entombment-conservation) documents removal of discolored varnish and old retouching, replacement of a failed lining, repair of seams, and filling and retouching paint losses. It includes actual before and process photographs and a before/after comparison.
- [The Met's collection record](https://www.metmuseum.org/art/collection/search/437156) marks the current artwork image **Public Domain**. The local `public/the-entombment-met.jpg` is that image.
- The local `public/the-entombment-before-treatment.png` is the user-provided image matching the photograph captioned “before conservation treatment” in The Met article. The two images have different framing and lighting; differences in their colors do not all prove a treatment effect. The collection image's Public Domain label does **not** by itself confirm the article photograph's reuse terms. Check those before publishing the prototype publicly.

## Nonvisual interaction

The page has a visible guide, a spoken introduction, and semantic region buttons. Tab reaches each control; Enter selects a region; arrow keys move between region buttons. A screen reader announces control names and state. An optional **Voice guidance** mode also speaks focused control names, but it is off by default to avoid overlapping with a screen reader. The image markers are mouse and touch extras, removed from the keyboard and screen-reader path.

Visitors can hear the current description or a full before/after comparison, and read the same text in a transcript. Narration states what the museum documents and distinguishes treatment evidence from sound-design interpretation. The interaction still needs target-user testing before claiming it improves understanding.

## Audio design

Each region has a different short motif. Within a region, the before and after versions use the same notes and rhythm. A browser low-pass filter makes the before cue more muffled and the after cue clearer. This timbre contrast is an interpretive metaphor for renewed legibility, **not** a measurement of the artwork or a reconstruction of its colors.

The optional soundscape has three phases: a quiet opening for observation, soft pulses for investigation, and the selected region's muffled-to-clear cue. It responds to the painting's documented conservation and the museum's description of grief and hope. It is original, modern sound design, not Renaissance music or a recording of treatment. Audio starts only after a visitor presses Play and includes stop and volume controls.

## Workshop materials

The `materials/` folder contains editable PowerPoint slides for both 90-minute sessions and the Session 1 Figma workboard source. Use `ChromaSense_Class2_Focused_Submission_Workshop_Editable.pptx` for the revised second class; it removes repeated Session 1 teaching content and focuses on the four screens, submission outline, and one-minute introduction. Session 2 is a submission workshop: students move from a concept to an English 3–5 page narrative and a 60-second introduction video, then rehearse a short pitch. Confirm the current Diamond Challenge rules at [diamondchallenge.org](https://diamondchallenge.org/competition/) before submission.

## Sharing

This repository is private. The user-provided before-treatment photograph is included for the local educational prototype; its reuse terms need confirmation before public deployment. The additional homepage illustrations are fictional concept images.

# Video lanes for personal content

The owner agreed ten video lanes (2026-12-03: "every lane is usable for both brrainy GTM and personal GTM"). The lanes, their reference videos, status and upgrade checklists have one home: `docs/video-lanes/` in the `brrainy-gtm` repo (source `scripts/marketing/lib/lanes.mjs`, renderer `scripts/marketing/render-reel.mjs`). Do not copy them here; that would make a second list.

Lane index (ids match the brrainy-gtm files, `docs/video-lanes/<id>.md`):

1. `motion-graphics-product-film` (VectorShift style)
2. `vox-paper-collage`
3. `illustrated-machine-explainer`
4. `line-animation-pov`
5. `voxel-3d-character-skits`
6. `ai-animated-painted-cartoon`
7. `sim-storytime`
8. `story-song-music-video-ad`
9. `talking-head-selfie`
10. `personal-reels` (gym / club): the lane this repo owns

Personal-GTM rules for any lane:

- No renderer lives in this repo. A personal film is rendered through the brrainy-gtm harness with a personal brand profile (planned, not built; lane 10 is a stub there).
- The brrainy no-founder-face rule does not apply to personal films, but they need his own footage.
- `agents/rules/reel-style-rules.md` applies to every personal reel in every lane (no push-in, no plain slideshow).
- Drafts stay `pending`; only he approves and publishes.

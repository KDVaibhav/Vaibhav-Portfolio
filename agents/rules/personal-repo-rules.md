# Personal repo rules

Version: 2
Applies from: 2026-11-17
Governs: none

Rule history: first written 2026-11-17 (commit bfed60c). The content rules themselves come from owner corrections before that date and had no single date before this file. 2026-12-21, version 2: the Governs line was added. This rule governs no file, because it governs what goes into a draft rather than a file of its own; `docs/me/denylist.json` and `docs/me/takes.md` are lists it reads, and their age says nothing about whether anyone followed these rules.

These rules apply to every agent run in this repo. Terms: a draft is a post written ahead of time and staged for the owner. A wire is a news agency such as Reuters, AP or PTI. A primary source is the original organisation behind a fact.

## Rules

1. Never publish. Drafts stay `status: pending`. The owner posts them himself.
2. Do not invent numbers. Every figure needs a named source and a date. If a number cannot be sourced, leave it out or say it is unverified.
3. Do not mention restricted company or product names. The list of restricted names is in `docs/me/denylist.json`. Run the brand check before every push (see `git-rules.md` in this folder). Notes for the main agent go in the report, not in the repo.
4. Opinions come only from approved takes in `docs/me/takes.md`. Any other opinion is sent to the main agent as a proposed take and is not written into a draft.
5. Keep private location out of public content. Bio claims need a tag showing where they came from.
6. Label each item [confirmed], [reported] or [developing]. Name each source as a primary source (the original organisation) or a wire (a news agency such as Reuters, AP or PTI).
7. Copy exact URLs from tool results. Never build or guess a URL.
8. Domestic politics is research only. No trading advice. No buy or sell calls.
9. Define every jargon, finance, policy or technical term in plain words the first time it appears in each note. Example: FII (foreign institutional investors, big overseas funds), bp (basis point, one hundredth of a percent).
10. Run `node scripts/verify.mjs` before every push. It must report no new blocked drafts.

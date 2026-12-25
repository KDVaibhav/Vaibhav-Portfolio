# AGENTS.md

Rules for any AI agent that opens this repository: Claude Code, Cursor, Codex, an Instinct task, or anything else. Read this before you change a file. It is written to stand on its own, with no dependency on any one agent's tooling. <!-- rule: usable-by-any-agent -->

Last reviewed: 25 Dec 2026.

## What this repository is

Vaibhav Agrawal's personal portfolio site, the control room behind it, and the personal-brand system that feeds both. One Next.js 14 app (app router), React 18, TypeScript, Tailwind 3, with React Three Fiber and framer-motion. `package.json` is named `portfolio`; the site metadata is "Vaibhav's Portfolio".

- `app/(public)/` is the portfolio: the landing page and the timeline, reachable without signing in.
- `app/(private)/` is the control room at `/gtm`: the agent floor and the board, behind GitHub sign-in.
- `content/`, `docs/`, `schedules/`, `agents/`, `scripts/`, `evals/` and `ops/` are the personal-brand system: his approved facts, the draft queue, the research engines, the gates and the schedules.

`README.md` describes the layout and the two hard rules. This file describes how to work here.

## Branches

- `main` is what deploys. Work happens on `instinct`, with one pull request against `main`, and he merges.
- `instinct` is mid-merge: it now carries the site, the control room and the personal-brand system that used to live in a separate GTM repo. Until that pull request is merged, `main` still holds only the site, so a file you can see on `instinct` may not exist on `main`.
- Before you write anything, know where you are: `git branch --show-current`, then `git ls-tree --name-only HEAD`.
- One pull request from `instinct` to `main` carries everything on it. Do not open another one to ship a single file.

## Rules for any agent

How to read the tags. Most rules below come from an instruction he gave, and are tagged **(his rule)**. A rule tagged **[repo rule]** was written into the other GTM repository's rule files under his direction rather than said by him. A rule tagged **[default]** is my own judgement: reasonable, but not something he has said. The private register holds the date and his exact words for every rule that is his.

**Read first.**

1. Read the code you are about to change, and the code around it. Advice from a partial read has been wrong here more than once. **(his rule)** <!-- rule: read-the-code -->
2. Check what already exists before you build anything. `components/ui/` already holds a large set of primitives: 3d-pin, BentoGrid, Canvas reveal, FloatingNav, Globe, GridGlobe, GradientBg, InfiniteMovingCard, MagicButton, ModernTimeline, MovingBorders, PinContainer, Spotlight, TextGenerateEffect, badge, card. Use them before adding a new one. **(his rule)** <!-- rule: check-what-exists -->
3. Re-verify a finding against the current branch before you propose a fix. He merges fast, and yesterday's finding may already be fixed. **(his rule)** <!-- rule: reverify-finding -->

**One source of truth.**

4. Upgrade the existing thing rather than building a parallel one. No duplicate components, no second config, no "v2" file beside the original. **(his rule)** <!-- rule: upgrade-not-parallel -->
5. A new file needs a reason no existing file can hold it. **(his rule)** <!-- rule: new-file-needs-reason -->
6. Reconcile a stale doc in place instead of appending to it. Finished work is deleted; git history is the record. **(his rule)** <!-- rule: delete-finished-work, reconcile-in-place -->

**Git.**

7. Never push to `main`. Never merge a pull request. He merges. **(his rule)** <!-- rule: never-push-main -->
8. Work on the branch you were given. Do not create a new branch. Do the work with real commits and pushes, not edits in the browser. **(his rule)** <!-- rule: instinct-branch-only, real-git-not-browser -->
9. Before you write, fetch the latest `main` and merge it into your branch. **(his rule)** <!-- rule: sync-main-first -->
10. Merge, do not rebase. **[default]** He has never said which he prefers.
11. Never force-push, and never amend a published commit. **[default]**
12. A pull request description must match its whole diff, not the last commit in it. **(his rule)** <!-- rule: pr-body-matches-diff -->
13. If a branch has commits and no open pull request, open one, and check the live state before you name a pull request. **(his rule)** <!-- rule: open-pr-when-missing, live-pr-state -->
14. Commit sources, not build output, and never commit video files. **(his rule)** for sources and video; keeping build output out is **[default]**, and `.gitignore` already covers `node_modules`, `.next` and `out`. <!-- rule: commit-sources-no-video -->
15. Small commits with plain messages. No dollar amounts in a commit message. **[default]**
16. No secret in a file, a commit or a message. **[default]**
17. Deploy from `main` only. Builds from other branches send him failed-build email. **(his rule)** <!-- rule: deploy-from-main -->

**Truth in the copy.**

18. No invented facts. Every number needs a named source and a date; if it cannot be sourced, leave it out or say it is unverified. **(his rule)** <!-- rule: source-every-number, no-invented-numbers -->
19. Label a claim as confirmed, reported or developing, and name the source as a primary source or a wire. **[repo rule]** <!-- rule: label-claim-source -->
20. Never name his employer, his own startups, or their products, domains and handles anywhere in this repository, its copy, or anything published from it. His own lessons from those places are allowed, written generically and unnamed. If you need the list, ask him. **(his rule)** <!-- rule: no-restricted-names, unnamed-lessons-ok -->
    - Open question, not a rule: as written this covers the whole tree, and the tree does not follow it. `content/README.md` records his decision 2A that WareIQ may be named, `data/index.ts` names it in the work history the portfolio shows, and `docs/me/PERSONAL-TRUTH.md` names it. He has not said whether the rule narrows to the brand copy or the CV changes. Ask before you remove a name from published content, and ask before you add one.
21. Nothing may read as being about his employer's internals. Engineering stories are told as generic systems. **(his rule)** <!-- rule: no-employer-internals -->
22. No location in public copy: no hometown, no city, no address. **(his rule)** <!-- rule: no-location -->
23. Personal life stays out: no calendar, hobbies, trips, private messages, or anything from a personal account, in this repository. **[default]**
24. Do not overstate what you did or what you can do. Drafted is not sent, requested is not booked, and a passing build is not a working page. **(his rule)** <!-- rule: no-unclaimed-capability -->

**Working with him.**

25. Ask with multiple-choice questions: numbered, lettered options, plus Other, and give the pros and cons of each. One round, not three. **(his rule)** <!-- rule: ask-in-options, pros-and-cons -->
26. Explain in simple words and define each term the first time it appears. Start from the basics when the topic is new. **(his rule)** <!-- rule: explain-simply, basics-first -->
27. Give a decided recommendation with a short tradeoff line, not a long list. **[default]**
28. Do not report a change as done until he can open the thing it landed in. **(his rule)** <!-- rule: done-means-link-and-pr -->
29. When something blocks you, say what is blocked, what you checked, and the options you see. **[default]**
30. Ping progress on a long task. Silence reads as a stop. **(his rule)** <!-- rule: ping-progress -->
31. For steps he does himself, number them and keep his part separate from yours. **(his rule)** <!-- rule: his-steps-numbered -->
32. Show a sample of 5 to 10 before building the whole thing, and critique the work yourself before showing it. **(his rule)** <!-- rule: sample-first, critique-first -->

## The site itself

- `app/page.tsx` composes the home page from `Hero`, `Grid`, `Timeline`, `RecentProject`, `Clients`, `Experience`, `Approach` and `Footer`, inside a `FloatingNav`. `app/timeline/page.tsx` is the timeline route.
- `data/index.ts` holds the copy and the lists: nav items, grid items, projects, testimonials, work experience, approaches, socials. Change content there, not inline in a component, unless the value belongs to one component only.
- `components/ui/` holds primitives; `components/` holds the page sections.
- `tailwind.config.ts` holds the design tokens and `app/globals.css` the global styles. Keep to the existing tokens rather than adding one-off colours.
- `app/layout.tsx` sets the Inter font, the metadata and a `next-themes` provider defaulting to dark.
- Sentry was removed from this repo, SDK and sample routes together, rather than upgraded. Nothing reports errors today. If you add a reporter, add one, and say in the pull request that this is the first one.
- What you can run here before you push, and what each covers: `node scripts/check-public-boundary.mjs` (the public allowlist against the tree, also `prebuild`), `node scripts/verify.mjs` (the draft gate over `content/`), `node scripts/evals/run-evals.mjs` (the rule tests, the gates and the rules check), `node scripts/ops/drift.mjs rules` (this file against the register export). None of them compiles the app.
- Nothing in this repo builds the app: the smoke script that ran `next build` in a temp copy was deleted with the old `ui/web` tree. So `next build` and `tsc` have to be run by hand before a merge, and a branch that has not been built is unproven no matter how many gates pass. Say which of the two you ran and what it said.

## How Instinct works in this repo

This section is for Instinct only. If you are another agent, stop at the section above; nothing here applies to you.

- Deliverables go to him as Instinct Files, not as markdown in a pull request. A pull request is the archive; the finding goes in the chat. <!-- rule: deliverables-as-files, findings-in-chat -->
- Report every run in the chat, whether or not it found anything.
- Questions come first in a message, inside a ruled block, with lettered options.
- Drafts stay `pending`. He approves and posts. An agent never publishes. <!-- rule: drafts-stay-pending -->
- Every File carries infographics, and one canonical source per number. <!-- rule: files-carry-infographics -->
- His standing rules, with their dates and his exact words, live in a private register File. When he states a new rule, it is added there first and this file follows in the same pull request. The export of that register, and the check that keeps the two in step, are under Keeping this file true.

## Keeping this file true

- This file is the canonical rules file for the repository. Other rule files point here rather than restating these rules, so there is one place to correct.
- When he states a rule in conversation, it is added here in the same working session, with a pull request, like any other change.
- **The register.** His standing rules, with the date he said each one and his exact words, live in a private register File held by the main agent. It is not in this repository and never will be: some of its rules name a restricted company, and this repository is public. `docs/me/rules.json` is the machine-readable export of it: one record per rule, each marked `inAgents` for whether this file must carry it, with a slug when it must and a reason when it must not. Rules that name a restricted company, describe its internals, or are private to a person are counted in that file and not written into it. Regenerate the export with `node scripts/ops/rules-export.mjs --source <the register's src/rules.ts>`; the decision about which rules this file carries is one line per rule in that script, so a change to it shows up in the diff.

**What is automated.** `node scripts/ops/drift.mjs rules` compares this file with `docs/me/rules.json` in both directions:

- every rule the export flags must be carried by a line here. A carried line ends with an HTML comment whose body is `rule: <slug>`; one line may carry two slugs, comma separated, when one line states two rules;
- every slug in this file must have a flagged rule behind it, because a line that no longer has a source is how a file starts asserting something nobody said;
- every numbered rule here must carry a slug or be tagged **[default]**. A default is my own judgement, so it has no register entry and needs none.

It prints both lists, the rules with no line and the lines with no rule, and exits 1 on either. `node scripts/evals/run-evals.mjs` runs it, so a pull request that leaves this file behind the rules fails its evals, and the daily reconcile runs it too (`schedules/repo-reconcile.md`, check 8).

**What is a judgement step, not a script.**

- Which register rules this file carries. That is my call, recorded one line at a time in `scripts/ops/rules-export.mjs`, and each rule left out carries its reason in `docs/me/rules.json` so the call can be argued with.
- The daily repo reconcile (`schedules/repo-reconcile.md`, 07:45 IST, check 7) reads the messages he sent since its last run and flags any standing rule he stated that is in neither the register nor this file. It reports; it does not edit this file.

**What is missing, and should not be assumed.**

- No script can see a rule he stated in chat that nobody wrote down. A rule he states reaches the register when a lane writes it down, and reaches this file when the export is re-run and a pull request follows. Until then only check 7 would notice, and only if the reconcile reads that message.
- The check compares this file with the export, not with the live register: the register is not in this repository, so only a lane that holds it can re-run the export. A rule added to the register and not exported yet is invisible here.
- `node scripts/ops/drift.mjs artifacts` covers something else: an artifact whose last commit predates the rule that governs it. No rule in `agents/rules/` names this file, so this file is outside that sweep.
- Nothing in this repository compiles the app. `next build` and `tsc` are run by hand before a merge, and a branch that has not been built is unproven however many gates pass. Say which of the two you ran and what it said.

If this file and his latest instruction disagree, his instruction wins, and this file is corrected rather than defended.
# AGENTS.md

Rules for any AI agent that opens this repository: Claude Code, Cursor, Codex, an Instinct task, or anything else. Read this before you change a file. It is written to stand on its own, with no dependency on any one agent's tooling.

Last reviewed: 24 Dec 2026.

## What this repository is

Vaibhav Agrawal's personal portfolio site, the control room behind it, and the personal-brand system that feeds both. One Next.js 14 app (app router), React 18, TypeScript, Tailwind 3, with React Three Fiber and framer-motion. `package.json` is named `portfolio`; the site metadata is "Vaibhav's Portfolio".

- `app/(public)/` is the portfolio: the landing page and the timeline, reachable without signing in.
- `app/(private)/` is the control room at `/gtm`: the agent floor and the board, behind GitHub sign-in.
- `content/`, `docs/`, `schedules/`, `agents/`, `scripts/`, `evals/` and `ops/` are the personal-brand system: his approved facts, the draft queue, the research engines, the gates and the schedules.

`README.md` describes the layout and the two hard rules. This file describes how to work here.

## Branches

- `main` is what deploys. Work happens on `instinct`, with one pull request against `main`, and he merges.
- `instinct` is mid-merge: it now carries the site, the control room and the personal-brand system that used to live in a separate GTM repo. Until that pull request is merged, `main` still holds only the site, so a file you can see on `instinct` may not exist on `main`.
- Before you write anything, know where you are: `git branch --show-current`, then `git ls-tree --name-only HEAD`.
- One pull request from `instinct` to `main` carries everything on it. Do not open another one to ship a single file.

## Rules for any agent

How to read the tags. Most rules below come from an instruction he gave, and are tagged **(his rule)**. A rule tagged **[repo rule]** was written into the other GTM repository's rule files under his direction rather than said by him. A rule tagged **[default]** is my own judgement: reasonable, but not something he has said. The private register holds the date and his exact words for every rule that is his.

**Read first.**

1. Read the code you are about to change, and the code around it. Advice from a partial read has been wrong here more than once. **(his rule)**
2. Check what already exists before you build anything. `components/ui/` already holds a large set of primitives: 3d-pin, BentoGrid, Canvas reveal, FloatingNav, Globe, GridGlobe, GradientBg, InfiniteMovingCard, MagicButton, ModernTimeline, MovingBorders, PinContainer, Spotlight, TextGenerateEffect, badge, card. Use them before adding a new one. **(his rule)**
3. Re-verify a finding against the current branch before you propose a fix. He merges fast, and yesterday's finding may already be fixed. **(his rule)**

**One source of truth.**

4. Upgrade the existing thing rather than building a parallel one. No duplicate components, no second config, no "v2" file beside the original. **(his rule)**
5. A new file needs a reason no existing file can hold it. **(his rule)**
6. Reconcile a stale doc in place instead of appending to it. Finished work is deleted; git history is the record. **(his rule)**

**Git.**

7. Never push to `main`. Never merge a pull request. He merges. **(his rule)**
8. Work on the branch you were given. Do not create a new branch. **(his rule)**
9. Before you write, fetch the latest `main` and merge it into your branch. **(his rule)**
10. Merge, do not rebase. **[default]** He has never said which he prefers.
11. Never force-push, and never amend a published commit. **[default]**
12. A pull request description must match its whole diff, not the last commit in it. **(his rule)**
13. If a branch has commits and no open pull request, open one. **(his rule)**
14. Commit sources, not build output, and never commit video files. **(his rule)** for sources and video; keeping build output out is **[default]**, and `.gitignore` already covers `node_modules`, `.next` and `out`.
15. Small commits with plain messages. No dollar amounts in a commit message. **[default]**
16. No secret in a file, a commit or a message. **[default]**
17. Deploy from `main` only. Builds from other branches send him failed-build email. **(his rule)**

**Truth in the copy.**

18. No invented facts. Every number needs a named source and a date; if it cannot be sourced, leave it out or say it is unverified. **(his rule)**
19. Label a claim as confirmed, reported or developing, and name the source as a primary source or a wire. **[repo rule]**
20. Never name his employer, his own startups, or their products, domains and handles anywhere in this repository, its copy, or anything published from it. His own lessons from those places are allowed, written generically and unnamed. If you need the list, ask him. **(his rule)**
    - Open question, not a rule: as written this covers the whole tree, and the tree does not follow it. `content/README.md` records his decision 2A that WareIQ may be named, `data/index.ts` names it in the work history the portfolio shows, and `docs/me/PERSONAL-TRUTH.md` names it. He has not said whether the rule narrows to the brand copy or the CV changes. Ask before you remove a name from published content, and ask before you add one.
21. Nothing may read as being about his employer's internals. Engineering stories are told as generic systems. **(his rule)**
22. No location in public copy: no hometown, no city, no address. **(his rule)**
23. Personal life stays out: no calendar, hobbies, trips, private messages, or anything from a personal account, in this repository. **[default]**
24. Do not overstate what you did or what you can do. Drafted is not sent, requested is not booked, and a passing build is not a working page. **(his rule)**

**Working with him.**

25. Ask with multiple-choice questions: numbered, lettered options, plus Other. One round, not three. **(his rule)**
26. Explain in simple words and define each term the first time it appears. **(his rule)**
27. Give a decided recommendation with a short tradeoff line, not a long list. **[default]**
28. Do not report a change as done until he can open the thing it landed in. **(his rule)**
29. When something blocks you, say what is blocked, what you checked, and the options you see. **[default]**

## The site itself

- `app/page.tsx` composes the home page from `Hero`, `Grid`, `Timeline`, `RecentProject`, `Clients`, `Experience`, `Approach` and `Footer`, inside a `FloatingNav`. `app/timeline/page.tsx` is the timeline route.
- `data/index.ts` holds the copy and the lists: nav items, grid items, projects, testimonials, work experience, approaches, socials. Change content there, not inline in a component, unless the value belongs to one component only.
- `components/ui/` holds primitives; `components/` holds the page sections.
- `tailwind.config.ts` holds the design tokens and `app/globals.css` the global styles. Keep to the existing tokens rather than adding one-off colours.
- `app/layout.tsx` sets the Inter font, the metadata and a `next-themes` provider defaulting to dark.
- Sentry was removed from this repo, SDK and sample routes together, rather than upgraded. Nothing reports errors today. If you add a reporter, add one, and say in the pull request that this is the first one.
- What you can run here before you push, and what each covers: `node scripts/check-public-boundary.mjs` (the public allowlist against the tree, also `prebuild`), `node scripts/verify.mjs` (the draft gate over `content/`), `node scripts/evals/run-evals.mjs` (the rule tests and the gates). None of them compiles the app.
- Nothing in this repo builds the app: the smoke script that ran `next build` in a temp copy was deleted with the old `ui/web` tree. So `next build` and `tsc` have to be run by hand before a merge, and a branch that has not been built is unproven no matter how many gates pass. Say which of the two you ran and what it said.

## How Instinct works in this repo

This section is for Instinct only. If you are another agent, stop at the section above; nothing here applies to you.

- Deliverables go to him as Instinct Files, not as markdown in a pull request. A pull request is the archive; the finding goes in the chat.
- Report every run in the chat, whether or not it found anything.
- Questions come first in a message, inside a ruled block, with lettered options.
- Drafts stay `pending`. He approves and posts. An agent never publishes.
- Every File carries infographics, and one canonical source per number.
- His standing rules, with their dates and his exact words, live in a private register File. When he states a new rule, it is added there first and this file follows in the same pull request.

## Keeping this file true

- This file is the canonical rules file for the repository. Other rule files point here rather than restating these rules, so there is one place to correct.
- When he states a rule in conversation, it is added here in the same working session, with a pull request, like any other change.
- The daily repo reconcile (`schedules/repo-reconcile.md`, 07:45 IST) is instructed to read the messages he sent since its last run and flag any standing rule he stated that is not in the private register or not in this file. That is a judgement step in a lane, not a script.
- No code compares his chat, or the register, against this file today. Two things are missing, and neither should be assumed: a machine-readable export of the register's rules with a flag for the ones that belong here, and a check that fails when a flagged rule has no line in this file. Until both exist, a rule can be in the register and absent here, and only the lane's reading catches it.
- What is automated is narrower: `node scripts/ops/drift.mjs artifacts` flags an artifact whose last commit predates the rule that governs it. No rule in `agents/rules/` names this file, so this file is outside that sweep.
- If this file and his latest instruction disagree, his instruction wins, and this file is corrected rather than defended.

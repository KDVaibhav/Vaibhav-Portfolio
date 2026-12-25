# Git rules for agents

Version: 2
Applies from: 2026-11-17
Governs: none

Rule history: 2026-11-17 is the first date these rules were written down in this repo (commit bfed60c). The branch rules inside them (instinct only, never main, never merge) are older, from the owner 2026-10-05 access decision; the PR check was added 2026-11-25. 2026-12-21, version 2: the Governs line was added. This rule governs no file, because it says how agents work in the repo rather than how to produce a file; `docs/me/denylist.json` is a list it reads for the brand check, and its age says nothing about whether anyone followed these rules.

These rules apply to every agent that writes to this repo. They come from the owner's instruction on 2026-11-17.

## Terms

- **main**: the default branch. The owner merges into it. Agents never push to it.
- **instinct**: the branch agents work on. It should always have an open pull request (a request to merge its changes into main, reviewed by the owner).
- **merge**: combine two branches and keep both histories. Agents merge. They do not rebase (rewrite history).
- **force-push**: overwrite the remote branch with a different history. Agents never do this without the owner's approval.

## Before every write

1. Fetch the latest main: `git fetch origin main:refs/remotes/origin/main`.
2. Merge it into instinct: `git merge --no-edit origin/main`. Use merge, not rebase.
3. If there is a conflict, resolve it per the standing rule and tell the main agent which files conflicted. If unsure, stop and ask.
4. Update instinct from its own remote: `git pull --ff-only`.
5. Then do the work.

## Pull request check

Owner instruction, 2026-11-25. Once the owner merges a pull request it is closed. Never assume the old one is still open.

1. After every push, and at the start of every run, list the open pull requests for the working branch (head instinct, base main).
2. If none is open, open one against main with a short plain title and a body that lists what changed. Do this even when you only pushed one small change.
3. Put the pull request link in the report to the main agent, and say whether it was already open or newly opened.
4. Opening a pull request is not merging it. Agents never merge.

## Writing and pushing

1. Run `node scripts/verify.mjs`. The result must not get worse.
2. Run the brand check on files you changed. It must find 0 restricted names. The names are listed in `docs/me/denylist.json`.
3. Commit with a plain message. Do not put dollar amounts in commit messages.
4. Push to instinct only: `git push origin instinct`.
5. Read the file back from the remote to confirm it landed.

## Never

- Never push to main.
- Never merge a pull request. The owner does that.
- Never create new branches.
- Never rebase, amend published commits, or force-push.
- Never put a token or password in a file, a commit or a message.

## Reporting

Every report to the main agent includes the open pull request link for the branch and one line: whether you synced with main first, and which main commit you synced to (the short commit hash). It also includes the commit hash you pushed, the live-check result, the verify counts and the brand-check result.

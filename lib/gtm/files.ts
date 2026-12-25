// What each control-room route reads from disk at request time.
//
// One list, two readers: next.config.mjs ships these paths into the serverless function
// through outputFileTracingIncludes, and scripts/evals/check-more.mjs fails the suite when
// the two disagree. A route that reads a folder without tracing it renders an error in
// production and works locally, which is the failure this list exists to prevent.
export const DRAFT_ROOT = "content";
export const DENYLIST_FILE = "docs/me/denylist.json";
export const BRIEFS_DIR = "docs/research/briefs";
export const SCHEDULES_FILE = "SCHEDULES.md";

// Written out in full rather than built from the constants above, so the eval check can
// compare this list against next.config.mjs as plain text. A path that stops matching a
// constant is caught by the readers, which use the constants.
export const TRACED: Record<string, string[]> = {
    "/gtm/drafts": ["./content/**/*.md", "./docs/me/denylist.json"],
    "/gtm/briefs": ["./docs/research/briefs/**/*.md"],
    "/gtm/briefs/[date]": ["./docs/research/briefs/**/*.md"],
    "/gtm/schedules": ["./SCHEDULES.md"],
};

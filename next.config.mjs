/** @type {import('next').NextConfig} */
const nextConfig = {
  // The control room reads these from disk at request time, and a serverless function only
  // ships what is traced into it. lib/gtm/files.ts holds the same list, and
  // scripts/evals/check-more.mjs fails the suite when the two disagree, so a route cannot
  // read a folder without it being shipped.
  outputFileTracingIncludes: {
    '/gtm/drafts': ['./content/**/*.md', './docs/me/denylist.json'],
    '/gtm/briefs': ['./docs/research/briefs/**/*.md'],
    '/gtm/briefs/[date]': ['./docs/research/briefs/**/*.md'],
    '/gtm/schedules': ['./SCHEDULES.md'],
  },
};

export default nextConfig;

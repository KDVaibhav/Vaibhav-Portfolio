/** @type {import('next').NextConfig} */
const nextConfig = {
  // The drafts view reads these from disk at request time, and a serverless function only
  // ships what is traced into it. scripts/evals/check-more.mjs fails the suite when this
  // list and lib/gtm/drafts.ts disagree, so a folder cannot be read without being traced.
  outputFileTracingIncludes: {
    '/gtm/drafts': ['./content/**/*.md', './docs/me/denylist.json'],
  },
};

export default nextConfig;

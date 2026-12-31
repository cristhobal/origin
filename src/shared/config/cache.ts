/**
 * Cache policy for the pages that show GitHub data (home and /projects).
 *
 * They are rendered on the server (prerender = false) instead of at build time, so a change on GitHub
 * (a new repo, a new description or website URL…) shows up without redeploying. Vercel's CDN keeps each
 * render for 60 s; after that, `stale-while-revalidate` serves the cached page instantly while a fresh
 * one is rendered in the background. Browsers always revalidate (Vercel sends them `max-age=0` when
 * `s-maxage` is used).
 *
 * The CDN keeps one copy per detected language (see src/middleware.ts), so `getGitHubProjects` also
 * shares the GitHub data between renders for the same 60 s.
 */
export const GITHUB_PAGES_CACHE_CONTROL = "public, s-maxage=60, stale-while-revalidate=600";

/** Pages that only change with a deploy, which already clears Vercel's CDN. */
export const STATIC_PAGES_CACHE_CONTROL = "public, s-maxage=86400, stale-while-revalidate=604800";

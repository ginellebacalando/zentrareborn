/**
 * Runs in the browser before any page code (Next.js `instrumentation-client`).
 *
 * Zod, in the staff pages' bundles, builds faster validators with Function(), which the site's
 * Content-Security-Policy does not allow (lib/content-security-policy.ts). Zod falls back on its
 * own, but its first try is reported as a policy violation. Zod reads this global setting when it
 * loads, so `jitless` is set here, before any page module builds a schema, without loading Zod on
 * the public pages.
 */
const zodGlobal = globalThis as typeof globalThis & {
  __zod_globalConfig?: Record<string, unknown>;
};
zodGlobal.__zod_globalConfig = { ...zodGlobal.__zod_globalConfig, jitless: true };

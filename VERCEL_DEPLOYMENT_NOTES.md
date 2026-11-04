# Meridexglobal — Vercel deployment notes

Changes: `vite.config.ts` selects Nitro `vercel` preset inside Vercel; `vercel.json` declares TanStack Start; `supabase/config.toml` points to your new project; `.env.example` documents required keys without including secrets.

1. Revoke/rotate the prior exposed Supabase secret in Supabase Dashboard, then update local secret file and Vercel setting.
2. Copy source changes into your GitHub clone, do not commit the private `.env` or any `.env.local`.
3. In Vercel Settings > Environment Variables set all seven variables in `.env.example` for Production (VITE_* are public build-time; other SUPABASE_* are server-side; the privileged key is server-only).
4. Set Vercel Framework Preset to TanStack Start or leave Auto if Vercel detects it. Build command `npm run build`, default output directory (do not set `dist`). Redeploy.
5. Verify homepage, `/admin`, server functions, and image access. Check Vercel runtime logs for 500 responses.
6. Update Supabase Auth site URL and redirect allowlist for the Vercel URL, then your actual domain.

NOTE: Vite config fix addresses a known deployment target mismatch; it does not prove absence of other runtime errors. Neither build nor production hosting was verified by this document.

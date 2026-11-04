<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture rules

- Public pages live under the `src/routes/_site` pathless layout (header/footer/maintenance gate); admin lives under `src/routes/admin*` with a client-only gate. Why: keeps admin chrome and links entirely off public pages.
- All website content (sections, slides, products, certificates, steps, directors, FAQs, pages, settings, nav, SEO) is read from the database via public server functions in `src/lib/content.functions.ts`; never hardcode content in components. Why: everything must be editable from /admin.
- Admin reads/writes use the browser client directly and rely on RLS (`is_staff` for content, `has_role(...,'admin')` for enquiries/settings/users). Why: authorization is enforced at the database, not the UI.
- Staff roles are granted only by DB triggers when a verified email matches `admin_allowlist`. Why: no self-registration path to admin.
- Enquiries are inserted only by the `submitEnquiry` server function (validation, honeypot, rate limit) using the service role. Why: no public insert access to private lead data.
- Uploaded media is stored in the private `media` bucket and served through `/api/public/media/*`. Why: the workspace blocks public buckets; never upload SVG (script risk).
- Certificates can only be published when verified (DB trigger enforces it) and public reads require both flags. Why: no unverified credentials on the site.
- Seed images live in `public/images` and are referenced by path from DB rows. Why: stable URLs stored in content tables.
- The opening screen is rendered by the `_site` layout (CSS-animated so it shows before hydration, with a CSS failsafe); the home hero reports its first image via `IntroContext` and delays its entrance until the screen leaves. Why: no flash of unstyled hero, and the site is never blocked.
- Content photos use `useImageStatus`/`FadeImage` (white surface, fade-in, white fallback on error). Why: no coloured placeholder flash while images load.

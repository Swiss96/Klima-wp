# KLIMA-WP Deutschland / Österreich

Separate Cloudflare Worker `klima-wp-dach`, separate Wrangler config. No edits to the Swiss website or its deployment config. Both markets use the same code; their country, canonical URLs, language tags, sitemaps and default project country are selected by hostname.

## Preview

```sh
npm install --no-audit --no-fund
node --test tests/dach.test.mjs
npx wrangler dev --config wrangler.dach.jsonc
npx wrangler deploy --config wrangler.dach.jsonc
```

The deploy command creates a separate Worker (workers.dev preview); it does not change the .ch deployment or connect any domains. Preview is noindex, disallows crawlers and does not accept inquiries. Use ?market=at on the preview URL to inspect Austrian localization. Restrict preview access with Cloudflare Access if desired.

## Production gates

Imprint and privacy information are intentionally deferred. Keep DACH_PUBLIC=false and keep the current .de/.at redirects until approved legal information and live delivery checks are ready. Domain ownership can be verified in Search Console before launch. No advertising is planned for DE/AT.


1. Verify actual Swiss legal entity, business address, registration and contact details; have the cross-border B2B imprint and data protection information reviewed for Germany and Austria. Store the full approved plain-text documents as `DACH_IMPRINT` and `DACH_PRIVACY` Worker variables/secrets. Do not store personal details in the public repository. Legal text must describe the actual data flow including Cloudflare and inquiry processing in Switzerland.
2. Confirm distribution rights, delivery conditions and obligations for the respective destination country before accepting orders. Site does not promise nationwide on-site service.
3. Verify preview on mobile and desktop; confirm the existing `klima-wp` Worker is accessible via service binding CH_BACKEND. The inquiry route forwards validated multipart submissions and records source domain + selected project country in the existing inquiry field `anfragekanal`.
4. Add four custom domains to the new Worker: klima-wp.de, www.klima-wp.de, klima-wp.at, www.klima-wp.at. Verify DNS/TLS and remove only the current .de/.at redirect rules pointing to .ch (at Cloudflare or the registrar, wherever configured). Do not touch .ch records or redirects. The www hosts redirect to their respective apex.
5. Set DACH_PUBLIC to true in the deployment config (or equivalent controlled deployment environment), deploy again, and check that both apex domains have proper canonical, robots and sitemap responses. The inquiry endpoint refuses to operate unless the public flag is true, the hostname is valid, and both legal documents are present. Do not treat mere document presence as legal approval.
6. Submit a clearly labeled test inquiry on each domain, confirm real email delivery, correct country/source and attachment handling. No paid campaigns are planned for DE or AT. Create separate Google Search Console Domain properties for klima-wp.de and klima-wp.at, verify each using its own Google-provided DNS TXT record at the authoritative DNS provider, then submit each domain's sitemap.xml only after the legal/public launch gate is cleared. No tracking scripts are included by default. Keep the .ch property, analytics and advertising unchanged.
7. Do not publish the Swiss-specific planning calculator on the EU domains until national requirements are validated.

Rollback: set DACH_PUBLIC=false, redeploy the DACH worker, and restore the previous .de/.at redirect rules if needed. No change to the Swiss worker is necessary.

## International English site

Preview: https://klima-wp-dach.sweet-grass-0da4.workers.dev/?market=com

The .com version is limited to industrial CO₂ heat pumps, high-temperature heating, waste heat recovery and international equipment supply. The same worker and design are used, but it has separate English URLs, canonical tags, sitemap, and launch gate. No advertising or tracking is enabled. International inquiries use the existing CH form backend with the source and destination recorded; the system type is fixed to HEAT.

Before launch, confirm ownership and DNS management of klima-wp.com, connect klima-wp.com and www.klima-wp.com to the worker, review destination-specific export and manufacturer rights, and provide approved English legal notice and privacy information as INT_IMPRINT and INT_PRIVACY. Set INT_PUBLIC=true only after approval and adjust the preview workflow to a reviewed production deployment. Test actual enquiry delivery and submit https://klima-wp.com/sitemap.xml to the separately verified Google Search Console property. Do not promise unrestricted delivery to all countries. DE/AT and CH release decisions remain independent.

## SEO release preparation
The approved SEO rollout sets DACH_PUBLIC and INT_PUBLIC to true in the international deployment configuration. The deployment workflow checks the currently published legal documents first and fails closed if they are missing or placeholders. Existing legal-document variables are preserved; document presence does not establish legal compliance or professional approval. Preview hosts remain noindex and cannot accept inquiries. After a successful deployment, each sitemap URL and page is checked for canonical and indexing directives. Submit sitemaps in the corresponding Search Console properties only after these checks pass.

# First Visit product

The live product is at [firstvisit.ajnasnb.com](https://firstvisit.ajnasnb.com/). It covers a Kerala scholarship workflow that requires an income certificate and college letter. The application ranks the next action based on confirmed facts and replaces old guidance with a prompt to recheck the remaining working days.

## Use the planner

1. Focus the update field and use Wispr Flow to dictate in Malayalam or English. Try the fictional samples to see the first recommendation and then update it. Wispr Flow has its own account, network, and microphone settings.
2. Review the three facts, edit them if needed, and choose **Update my plan**. The device copy stores the three confirmed fields and the last-checked date. Edit the fields and update again to recalculate.
3. **Back up plan** opts into a private 30-day copy in Cloudflare D1. The secure, host-only browser cookie is required to restore this copy. Clearing the cookie ends access. If a backup changed in another tab, you can choose which copy to keep. **Delete backup** erases the server row and browser session cookie. The device copy has its own clear action.
4. Select an unencrypted PDF to reorder, rotate, or remove pages in the browser. Export creates a new copy. Keep signed and fillable originals. Compare the exported file with the applicable portal limits.

The planner receives suggested text from the existing system dictation field. It holds the transcript in memory. The backup sends only working days, the two document statuses, the last-checked date, and an update version. PDF data stays in browser memory. No government account access is required. Verify requirements and file in the appropriate official portal.

## Develop and deploy

```sh
cd product
npm ci
npm test
npm run build
npx wrangler d1 migrations apply PLANS --local
npx wrangler dev --port 8790
```

`web/` contains the static frontend, translations, common plan freshness rules, and the PDF editor. The build includes the existing Malayalam parser and bundles the pinned PDF library. `worker.mjs` serves assets, applies response headers, and implements the same-origin plan API. Writes use a version check so stale copies cannot silently overwrite a backup. A daily Cloudflare trigger removes expired rows. No secrets are required for a local run.

The checked-in deployment configuration targets the First Visit subdomain. To run your own deployment, create a D1 database in your Cloudflare account, replace the database ID and route in `wrangler.jsonc`, apply the remote migrations, and run `npm run deploy`.

- [Kerala e-District FAQ](https://edistrict.kerala.gov.in/generalService.htm?event=faq)
- [e-Grantz FAQ](https://egrantz.kerala.gov.in/Registration/get_allfaqs/)
- [Example e-Grantz circular](https://egrantz.kerala.gov.in/egrantz_uploads/b7195b613dbb45e8c959460f864ef71c.pdf)

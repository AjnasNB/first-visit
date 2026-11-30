# First Visit product · 1.2.0

The live product is at [firstvisit.ajnasnb.com](https://firstvisit.ajnasnb.com/). It covers a Kerala scholarship workflow that requires an income certificate and college letter. The application ranks the next action based on confirmed facts and replaces old guidance with a prompt to recheck the remaining working days.

Open [the Malayalam planner](https://firstvisit.ajnasnb.com/ml) to start in Malayalam. Switching languages keeps the current draft and changes the shareable page address.

## Use the planner

1. Focus the update field and dictate using Wispr Flow. Use its desktop shortcut, iPhone keyboard, or Android Flow Bubble. For Malayalam, search for Malayalam in Flow's own language settings. Keep the field focused until the text appears. If insertion fails, paste the recovered transcript or fill in the form below.
2. Choose **Review update**, check the three fields, and select **Update my plan**. Use **Enter manually** to go directly to the fields. The days field accepts Malayalam and Latin digits. Conflicting statements and questions about the deadline require review. A follow-up can fill one field without changing the other confirmed facts. While edits are pending, the result panel identifies the last saved plan. Saving clears the transcript and keeps only the three confirmed fields and the last-checked date. If the date changes in India, re-enter the remaining working days.
3. **Back up plan** opts into a private 30-day copy in Cloudflare D1. The secure, host-only browser cookie is required to restore this copy. Clearing the cookie ends access. If a backup changed in another tab, you can choose which copy to keep. **Delete backup** erases the server row and browser session cookie. The device copy has its own clear action.
4. Select an unencrypted PDF to reorder, rotate, or remove pages in the browser. Export creates a new copy. Keep signed and fillable originals. Compare the exported file with the applicable portal limits.

Wispr Flow handles microphone access, transcription, and its own history. First Visit processes the text in the page. The optional backup sends only working days, the two document statuses, the last-checked date, and an update version. PDF data stays in browser memory. Verify requirements and file in the appropriate official portal.

## Reproduce the demo

1. Dictate **നാല് പ്രവൃത്തി ദിവസങ്ങൾ ബാക്കി. പഴയ വരുമാന സർട്ടിഫിക്കറ്റ് ഉണ്ട്. കോളേജ് കത്ത് കിട്ടിയിട്ടില്ല.** Review and save. Expect **Check the existing certificate first**.
2. Dictate **വരുമാന സർട്ടിഫിക്കറ്റ് കോളേജ് സ്വീകരിക്കും. കോളേജ് കത്ത് കിട്ടിയിട്ടില്ല.** Review and save. Expect **Request the college letter**, with four working days still showing.
3. Try a correction that gives two distinct working-day counts. The planner clears the days field and asks for the exact count before saving.

**Try a sample** and **Try a follow-up** run the first two scenarios with fictional text in the selected interface language. These exercises verify what the planner does with text. A live voice test starts in the installed Wispr Flow client.

## Develop and deploy

```sh
cd product
npm ci
npm test
npm run build
npx wrangler d1 migrations apply PLANS --local
npx wrangler dev --port 8790
```

`web/dictation.mjs` parses formatted or plain Malayalam and English updates into draft facts. `web/plan.mjs` validates the confirmed facts and applies plan freshness and deadline rules. The build renders one initial HTML page per language using the copy in `web/copy.mjs`. `worker.mjs` serves those pages and implements the same-origin plan API. Writes use a version check to protect newer backups, and a daily Cloudflare trigger removes expired rows. No secrets are required for a local run.

The checked-in deployment configuration targets the First Visit subdomain. To run your own deployment, create a D1 database in your Cloudflare account, replace the database ID and route in `wrangler.jsonc`, apply the remote migrations, and run `npm run deploy`.

- [Kerala e-District FAQ](https://edistrict.kerala.gov.in/generalService.htm?event=faq)
- [e-Grantz FAQ](https://egrantz.kerala.gov.in/Registration/get_allfaqs/)
- [e-Grantz notice board](https://egrantz.kerala.gov.in/#scholarships)
- [Example e-Grantz circular](https://egrantz.kerala.gov.in/egrantz_uploads/b7195b613dbb45e8c959460f864ef71c.pdf)
- [Wispr Flow dictation setup](https://docs.wisprflow.ai/articles/6409258247-starting-your-first-dictation)

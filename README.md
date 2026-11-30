# First Visit

## Product release

The [First Visit product](https://firstvisit.ajnasnb.com/) adds a bilingual interface, editable plans with private same-browser backup, and a PDF page editor. [Open the product setup guide](product/README.md).

Scaler's verified Round 2 build is the [submitted snapshot](https://github.com/AjnasNB/first-visit/tree/274e22edda7c125205c4c1085be1cf40740ae628) and its [demo](https://ajnasnb.github.io/first-visit/). This product release was developed after that entry was submitted.

## Round 2 prototype

First Visit helps Kerala scholarship applicants decide what to do today. It compares confirmed document readiness and the time left with Kerala e-District’s published income-certificate issuance window. The original Malayalam Akshaya visit checklist remains available from the header.

## Run locally

```sh
docker compose up --build
```

Open [First Visit](http://127.0.0.1:8770/). Docker needs internet access the first time it pulls the base image. The application needs no `.env` file, secrets, backend, or account. Stop it with `docker compose down`. For a zero-install preview, open `index.html` in a modern browser.

## Try the voice flow

1. In Wispr Flow select Malayalam explicitly. Focus **Your update**, use the Flow shortcut, and say **നാല് പ്രവൃത്തി ദിവസങ്ങൾ ബാക്കി. പഴയ വരുമാന സർട്ടിഫിക്കറ്റ് ഉണ്ട്. കോളേജ് കത്ത് കിട്ടിയിട്ടില്ല.**
2. Choose **Review update**, verify the three fields, then select **Save and calculate**. First Visit recommends checking whether the existing income certificate is accepted for the current scheme.
3. Dictate **വരുമാന സർട്ടിഫിക്കറ്റ് കോളേജ് സ്വീകരിക്കും. കോളേജ് കത്ത് കിട്ടിയിട്ടില്ല.** Review and save. The next action becomes **Request the college letter**, with the original time estimate preserved. Use the labelled fictional samples to reproduce the two steps without the microphone.

Flow handles transcription through its own app and needs internet access. First Visit receives the inserted text and processes it in the browser. For the demo, use fictional requests and document types only. [Wispr Flow setup](https://docs.wisprflow.ai/articles/3152211871-setup-guide)

## Official handoff

This prototype models one scholarship path that requires both a valid income certificate and college proof. The e-District FAQ lists a six-working-day issuance window and one year of general validity. The e-Grantz example circular shows both branches for a defined subset of students. Always check the currently applicable scheme notice. Timings are advisory, and plan status is self-reported. Enter remaining working days again as time passes. The browser saves only the three confirmed choices and can clear them from the page. It does not store transcripts or contact government systems.

- [Kerala e-District FAQ](https://edistrict.kerala.gov.in/generalService.htm?event=faq)
- [Example e-Grantz circular](https://egrantz.kerala.gov.in/egrantz_uploads/b7195b613dbb45e8c959460f864ef71c.pdf)
- [Official e-Grantz FAQ](https://egrantz.kerala.gov.in/Registration/get_allfaqs/)

## Automated checks

```sh
node --test first-visit.test.cjs planner.test.cjs
```

Tests cover transcript fixtures, ambiguous corrections, deadline branches and validation, alongside the original checklist. The Malayalam font is bundled under the SIL Open Font License in `fonts/OFL.txt`.

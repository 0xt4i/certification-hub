# Content Import

All JSON imports must be validated against versioned Zod schemas. Markdown imports must be sanitized before rendering.

Imported content is untrusted and must not be represented as leaked or confidential exam material.

## Built-in learning content

Use the certification ID from `src/modules/certifications/catalog.ts` in asset paths.

- Question banks live at `public/question-banks/<certification-id>.json`. A registered assessment loads that file and validates the question IDs, options and answer keys.
- To make another language selectable, add its lowercase language code to a question's `translations` object. Each entry contains `prompt` and an `options` object keyed by the original option IDs. Supply a translation for every option. You can set `sourceLanguage` to identify the original text. Existing `promptVi` and option `translationVi` fields also supply Vietnamese text.
- Theory and lab Markdown live in the [Obsidian vault](../content/README.md). `npm run content:sync` validates the YAML properties and generates the web index and Markdown assets. `npm run dev`, `npm test` and the Pages build run this step automatically.

## Refresh the SAA-C03 practice bank

The static export includes `public/question-banks/aws-saa-c03.json`. To refresh it from a local `aws-saa-c03/data` checkout, run `node --experimental-strip-types scripts/build-saa-question-bank.mjs` with Node.js 22 or later and commit the generated file.
The refresh retains Vietnamese question and option text when the corresponding original text and IDs still match.

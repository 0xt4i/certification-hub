# Content Import

All JSON imports must be validated against versioned Zod schemas. Markdown imports must be sanitized before rendering.

Imported content is untrusted and must not be represented as leaked or confidential exam material.

## Built-in SAA-C03 practice bank

The static export includes `public/question-banks/aws-saa-c03.json`. To refresh it from a local `aws-saa-c03/data` checkout, run `node --experimental-strip-types scripts/build-saa-question-bank.mjs` with Node.js 22 or later and commit the generated file.

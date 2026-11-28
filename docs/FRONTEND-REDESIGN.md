# Certification Hub frontend redesign

- [x] Inventory the repository, current UI, data model, deployment and skills.
- [x] Capture the production-export baseline on desktop, mobile and reduced motion.
- [x] Build the shared light/dark shell, navigation, search and certification switcher.
- [x] Connect all eleven learning views to certification-scoped data.
- [x] Run the build and browser matrix, fix regressions, and compare screenshots.

## Audit and priorities

1. **Navigation and mobile usability.** The baseline overflowed horizontally at 390 px. The sticky header prioritized backup actions, and the tab strip hid destinations off-screen. Keep one consistent hierarchy and expose all destinations in a mobile menu.
2. **Useful study context.** The dashboard repeated lab progress while burying the next lesson. Make the active certification, real progress, next action and roadmap visible together.
3. **Shared styles and semantics.** Light and dark modes relied on substring selectors that overrode utility classes across unrelated controls. Replace them with semantic Slate/Indigo tokens and reuse the same control, panel, and empty-state patterns across views.
4. **Functional coverage.** The current root route renders six sections. Add the missing views as in-app destinations, use the existing IndexedDB flashcard API, and keep planner entries in certification-scoped settings so they travel with backups.
5. **Evidence.** Verify responsive layouts, both themes, keyboard/modal behavior, local persistence, simulated exam flows, accessibility and static export under the Pages base path.

The frontend was a single large client component alongside a provider-neutral registry, an IndexedDB repository and a separate Prisma scaffold. UI rendering, database startup and exam logic shared the same component. Workspace changes were debounced and could be dropped when the active certification changed before the write. The redesign narrows view boundaries, preserves the local repository, and writes progress after state changes without a switch-sensitive debounce.

## Direction

Learners need to resume a lesson, practice, and see what they have completed. The design uses a compact desktop workspace, a narrow sidebar, a low-noise toolbar, and a dashboard centered on the active certification. The study pathway is a timeline, durable data is shown in lists, and metrics represent actual browser-local activity. A compact mobile header opens the same navigation in a modal drawer. Geist handles UI and Vietnamese reading text. JetBrains Mono serves exam codes, shortcuts and numerical detail. Indigo `#6366F1` marks active states and progress, with stronger contrast for text and solid buttons. Motion is limited to short control feedback and disabled for reduced-motion users.

The reference review informed desktop density, knowledge organization, component states and ordered learning paths. No Stitch reference was present in the checkout. [Linear Method](https://linear.app/method) · [Notion Help](https://www.notion.com/help/guides) · [Vercel Geist](https://vercel.com/geist/introduction) · [Roadmap.sh](https://roadmap.sh/)

The existing root route, certification identifiers, provider-neutral content registry, storage schema, backup format and Pages configuration are the compatibility boundaries. The baseline source is Git commit `4e56c18`.

## Implementation

- `src/app/globals.css`, `src/app/layout.tsx`, `src/app/favicon.ico` and `src/app/fonts/` define the responsive shell, semantic color tokens, original workspace icon and self-hosted fonts with licenses.
- `src/components/hub-ui.tsx` supplies the shared controls, section headings, icons and empty states.
- `src/modules/learning/workspace.tsx`, `workspace-shell.tsx`, `workspace-navigation.ts` and `workspace-search.ts` own app composition, keyboard navigation, focus and on-device search across certifications.
- `dashboard.tsx`, `theory-section.tsx`, `assessment-views.tsx`, `workspace-views.tsx` and `src/modules/materials/material-library.tsx` supply the twelve in-app destinations. These include the eleven requested areas and the existing question bank.
- `content-registry.ts`, `domain.ts` and `study-plan.ts` retain content and record boundaries. Local flashcards use the existing store, and certification-scoped study plans use a namespaced setting backed up by the existing version-1 format.
- `content-registry.test.ts`, `study-plan.test.ts`, `playwright.config.ts` and `e2e/learning-workspace.pw.ts` cover unseeded certifications, stored planner input and the browser regressions. Playwright uses the local app on port 3000 and can reuse an already running development server.

## Verification scope

The verification commands are `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e` and `npm run build`. The production export was built with `NEXT_PUBLIC_BASE_PATH=/certification` and served on a local loopback address under that prefix. The browser evidence was collected separately from the development-server E2E suite.

Type checking and the production build passed. Vitest passed 23 tests across nine files, and Playwright passed both checked-in E2E tests. ESLint completed with four existing warnings under `Codex-Skills/`. The production browser run passed 84 view and viewport combinations, 23 automated accessibility scans, and ten workflow scenarios with zero horizontal overflows or unexpected browser errors.

Chromium checks cover desktop at 1440 px, tablet at 768 px, phones at 390 px and a narrow light viewport at 320 px. The flows cover keyboard and modal focus, Vietnamese search, certification isolation, notes and lesson completion from the previous build, materials, flashcards, planning, valid and invalid backups, new-browser restoration, and mock exam submission and expiration. Reduced motion was captured on the desktop dashboard.

The progress ring text needed manual contrast inspection because its decoration overlapped the automated scan area. The two text colors on the solid ring center measured 15.1:1 and 9.9:1. The browser evidence is a local Chromium sample. Physical devices, Safari, Firefox, screen readers and production field performance were outside the executed matrix.

The 390 px baseline screenshot measured 527 × 1932 px because of overflow. The settled redesign screenshot measured 390 × 1492 px. Desktop and mobile screenshot pairs are saved in `node_modules/.hub-qa/before/` and `node_modules/.hub-qa/complete-settled/`. The report and dark/tablet captures are in `node_modules/.hub-qa/complete/`.

| Cold local Chromium at 390 px | Baseline | Redesign |
| --- | ---: | ---: |
| Median FCP, five runs | 96 ms | 44 ms |
| Median LCP, five runs | 144 ms | 176 ms |
| CLS | 0 | 0.000094 |
| Initial JavaScript | 655,487 bytes | 641,015 bytes |
| Initial CSS | 64,537 bytes | 42,087 bytes |
| Initial fonts | 76,904 bytes | 77,660 bytes |

The seeded curriculum remains SAA-specific. Custom certifications from any vendor support the same local roadmap, notes, documents, flashcards and planner. Questions, labs and timed simulations require registered content for the selected certification.

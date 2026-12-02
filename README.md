# Certification Hub

**Learn. Practice. Certify.**

Certification Hub is a modular, multi-vendor certification learning platform. It supports AWS and non-AWS certifications through provider-neutral learning, assessment, credential, and integration models.

## Development

Requirements:
- Node.js 22+
- npm 10+
- Docker with Docker Compose

```bash
npm install
docker compose up -d postgres
cp .env.example .env
npx prisma generate
npx prisma migrate dev
npm run dev
```

Open http://localhost:3000.

## Author and preview labs

Open `content/` as the Obsidian vault and start with the [authoring guide](content/README.md). It covers shared SAA-C03 and CKA templates, local drafts, English translations, images, and the workflow for previewing and publishing labs. The Markdown preview only requires Node.js and npm.

Use **Lab Journal** in the website to record results and attach evidence to an existing lab. Published instructions are edited in the lab's README in the vault.

## GitHub Pages

The project supports a static export for GitHub Pages. Push to the `main` branch after enabling **Settings → Pages → Build and deployment → GitHub Actions**; the workflow publishes `out/`. To test the static export locally, run:

```bash
npm run build
```

Uploaded learning documents and notes are stored only in the current browser's IndexedDB. Export a backup from the app before changing devices or clearing browser data. Do not commit backup files or private documents.

## Documentation

- [PRD](docs/PRD.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Domain model](docs/DOMAIN-MODEL.md)
- [Database](docs/DATABASE.md)
- [Implementation status](docs/IMPLEMENTATION-STATUS.md)
- [Roadmap](docs/ROADMAP.md)

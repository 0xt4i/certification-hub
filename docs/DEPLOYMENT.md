# Deployment

# Deployment

## Static-first deployment

The current learning workspace is a browser application and can be exported as static files for GitHub Pages. The GitHub Actions workflow runs tests, lint, type checking, and `next build`, then deploys the generated `out/` directory.

In repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The workflow applies the repository name as `basePath`; for a custom domain deployed at the domain root, set `NEXT_PUBLIC_BASE_PATH` to an empty value in the workflow.

Learning data and uploaded PDF/Markdown/TXT files live in IndexedDB on the user's device. They are not sent to GitHub or committed to the repository. Use the in-app backup export to move data between devices; backup files contain private notes and uploaded documents and should be stored securely.

## Future backend

The data access interface is separate from the UI so a Supabase adapter can be added later. Backend synchronization and authentication are not enabled in the static-first phase. Do not put credentials, API keys, or private documents in public repository files or build-time variables.

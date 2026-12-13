# Afro Plus concept demo

Concept demonstrations for `theafroplus.com` and `theafroplusfest.app`. Not an official Afro Plus site. See [PROJECT_PLAN.md](PROJECT_PLAN.md) and [docs/decision-log.md](docs/decision-log.md).

```sh
npm install
npm run dev          # http://localhost:3000
npm test             # lifecycle unit tests
npm run typecheck && npm run lint
npm run build:pages  # static export to out/ with a sample /afroplus-demo base path
```

Deployment: `.github/workflows/pages.yml` builds on push to `main` (or manual run) and deploys `out/` to GitHub Pages, using `/<repo-name>` as the base path. In the repo settings, set Pages → Source to **GitHub Actions**.

Rules: no secrets in this repo or the bundle; every non-confirmed event record carries `dataStatus` and must be labeled in the UI.

# SONAPSE / SUPERMIX Flagship Research Pipeline

An evidence-led research workspace for comparing model versions, recording reproducible runs, and tracking release readiness across SONAPSE and Supermix.

The seed records include historical evidence, experiment protocols, source links and candidate integrations. Reported observations retain their original cohort and evidence status. The workspace uses receipt-backed records to track verification and independent replication.

## Run locally

Use Node.js 22.13 or newer. This project has no package dependencies.

```sh
npm run build
npm run dev
```

Open http://localhost:3000. The local preview uses an in-memory SQLite database and a local test identity. Export workspace JSON before restarting the preview if you want to keep local edits.

## Deploy

Build output is a Cloudflare Worker ES module at `dist/server/index.js`. The hosted workspace expects a D1 binding named `DB` and a trusted authentication gateway that supplies `oai-authenticated-user-id`. Apply the SQL migrations in `drizzle/` before deploying. With ChatGPT Sites, register your own private Site and use its project ID in your local hosting manifest. See `.openai/hosting.example.json` for the manifest format.

## Research repositories

- [SONAPSE-central](https://github.com/kai9987kai/SONAPSE-central)
- [SUPERMIX-central](https://github.com/kai9987kai/SUPERMIX-central)

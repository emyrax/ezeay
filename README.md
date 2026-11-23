# Yuinx

AI-powered adaptive learning platform. Monorepo managed with npm workspaces + Turbo.

```
apps/mobile/   Expo React Native app (native + Expo web fallback)
apps/web/      Next.js web app (canonical web target)
packages/      Shared @yuinx packages
server/        Express API
db/, drizzle/  Drizzle schema + migrations
```

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start what you need

   ```bash
   npm run dev:mobile     # Expo dev server (apps/mobile)
   npm run dev:web        # Next.js dev server (apps/web)
   npm run dev:server     # Express API (server/)
   ```

3. Checks

   ```bash
   npm run typecheck
   npm run lint
   npm test
   ```

Mobile screens live in `apps/mobile/app/` and use [file-based routing](https://docs.expo.dev/router/introduction). Web routes live in `apps/web/app/`.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

## Deployment

See `docs/DEPLOY.md` for the full step-by-step production deployment guide (accounts, EAS setup, signing credentials, Fly.io secrets, acceptance checklist).

### App builds (EAS)

Profiles live in `apps/mobile/eas.json`: `development` (dev-client), `preview` (internal test builds), `production` (store: AAB + App Store). CI runs lint, typechecks, and a web export on every PR; a tag `v*` (or manual `workflow_dispatch`) triggers internal iOS + Android preview builds via `.github/workflows/eas-build.yml`.

One-time setup (requires an Expo account — run locally from `apps/mobile`, never in CI):

```bash
npx eas init        # links the project, writes extra.eas.projectId into apps/mobile/app.json
npx eas credentials # iOS signing certs/profiles + Android keystore
```

> Do **not** run `eas build:configure` — it overwrites the checked-in `apps/mobile/eas.json`.

Set the production envs in EAS (dashboard → project → Environment variables or `eas env`):

| Variable | Value |
|---|---|
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | live Clerk publishable key (`pk_live_...`) |
| `EXPO_PUBLIC_API_URL` | production API origin, e.g. `https://api.your-domain.com` |

`.env.example` mirrors what CI needs. EAS store submissions: `eas submit --platform all --profile production`.

### Web (Vercel / Next.js)

`apps/web` is the canonical web app. The root `vercel.json` builds it (`npm run build --workspace @yuinx/web`, output `apps/web/.next`). Set `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, and `CLERK_SECRET_KEY` in the Vercel project. Expo web export (`npm run export:web`) remains available as a rollback path.

### Server (Fly.io)

The server is an Express app run via `tsx` (same as `npm run start:server`). `fly.toml` + `Dockerfile` are checked in.

```bash
# one-time: create the app (needs flyctl + Fly account); do NOT run fly launch
fly apps create yuinx
fly volume create uploads --region iad --size 1   # before first deploy; must match fly.toml region

# env & secrets (never in git)
fly secrets set NEON_DATABASE_URL=... CLERK_SECRET_KEY=... GEMINI_API_KEY=...
fly secrets set OPENAI_API_KEY=... ANTHROPIC_API_KEY=... OPENROUTER_API_KEY=...
fly secrets set EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=... EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=...
fly secrets set CORS_ORIGINS=https://ezeay.vercel.app GLOBAL_RATE_LIMIT=300 STRICT_RATE_LIMIT=20
fly secrets set STUDY_FETCH_ALLOWLIST=
fly secrets list

fly deploy --remote-only   # builds + deploys; uploads persist on the "uploads" volume
fly volumes snapshot list  # backup the uploads volume as needed
```

Continuous deployment: on every push to `main`, `.github/workflows/ci.yml` runs lint/typecheck/tests and, if they pass, the `deploy` job runs `flyctl deploy --remote-only`. Pull requests never deploy. One-time: create a token and store it as the `FLY_API_TOKEN` repo secret:

```bash
fly tokens create deploy -a yuinx
```

`fly.toml` sets `[deploy] release_command = "npm run db:migrate"`, so committed Drizzle migrations are applied before machines boot; a failed migration aborts the deploy.

Notes:
- Images (avatar/community/course thumbnails) go through `POST /api/uploads/cloudinary`, so the server needs `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME` + `EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET` (or `CLOUDINARY_API_KEY`/`CLOUDINARY_API_SECRET` for signed uploads).
- Study files go through `POST /api/study/upload` and persist at `/app/server/uploads` on a Fly volume (survives redeploys).
- Health check hits `/api/health` (also verifies Neon + AI keys).
- Deploy with `NODE_ENV=production` (already set in `fly.toml`) so CORS is locked to `CORS_ORIGINS` plus the hardcoded app/web origins.

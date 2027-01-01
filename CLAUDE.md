# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

La tablée is a French recipe-sharing web app. pnpm monorepo with a NestJS backend (MongoDB/Mongoose) and a React frontend (Vite + TanStack Router).

## Commands

### Root (runs across all workspaces)
```bash
pnpm install          # install all dependencies
pnpm lint             # lint backend + frontend
pnpm test             # test backend + frontend
pnpm build            # build backend + frontend
```

### Backend (`backend/`)
```bash
pnpm start:dev        # dev server with watch (port 5000)
pnpm test             # run all Jest specs
pnpm test -- --testPathPattern=auth   # run a single spec file by pattern
pnpm test:cov         # coverage report
pnpm lint             # eslint with --fix
```

### Frontend (`frontend/`)
```bash
pnpm dev              # Vite dev server
pnpm test             # run all Vitest specs
pnpm test -- src/features/auth   # run tests in a specific directory
pnpm test:watch       # watch mode
pnpm lint             # eslint
pnpm build            # tsc + vite build
```

## Architecture

### Backend (NestJS)
- **Modules**: `auth`, `recipes`, `users`, `upload`, `favorites` — each with controller/service/entity/dto pattern
- **Database**: MongoDB via Mongoose. Schemas in `entities/` with decorators (`@Schema`, `@Prop`)
- **Auth**: JWT in httpOnly cookies (access 15min, refresh 7d). `@Public()` decorator exempts routes from auth. Refresh tokens are single-use and stored as SHA-256. `@Roles()` + `RolesGuard` for RBAC (USER, ADMIN). `JwtStrategy` extracts token from cookies
- **Emails**: `mail/` (nodemailer). `AccountLinksService` sends the links that confirm an address or reset a password. They work once and are stored as SHA-256. Without `SMTP_HOST`, `MAIL_ADDRESS` and `MAIL_PASSWORD`, emails go to the console, and are off in production. `MailService` caps the emails sent per hour, with a separate share for sign-ups (`signup`) and for members (`member`)
- **Recipe photos**: `recipe-photos/` asks the Claude API to fill in the recipe form from up to 4 photos, which are not kept. Only the account of `RECIPE_PHOTOS_EMAIL` can use it, whatever its role, as each photo is paid. Off without `ANTHROPIC_API_KEY`
- **Limits**: `resizeImage` handles one photo at a time, as the container has 512 MB. `DiskSpaceGuard` refuses writes in production when the disk is nearly full
- **Validation**: `class-validator` + `class-transformer` on DTOs. Zod for env validation (`config/env.validation.ts`)
- **Image processing**: Sharp for resizing/thumbnails in `upload/`
- **Search engines**: `WebsitePages` (`website-pages.ts`) writes the title, description, canonical address and schema.org data in the HTML, and the sitemap. A page that is not described there is `noindex`. Nothing private may reach it: it reads the data as a visitor
- **Security**: Helmet, CORS (FRONTEND_URL), ThrottlerGuard (100 req/60s global), `originCheck` (writes only accepted from FRONTEND_URL)

### Frontend (React 19 + TypeScript)
- **Routing**: TanStack Router with file-based convention in `src/routes/`. Route tree auto-generated (`routeTree.gen.ts` — do not edit)
- **Feature structure**: `src/features/{name}/` with `api.ts` (service layer), `hooks.ts`, `schema.ts` (Zod), `types.ts`, `components/`
- **Forms**: React Hook Form + Zod resolvers. Schemas shared in `schema.ts` per feature
- **API client**: `src/lib/api-client.ts` — custom `apiFetch()` with error classes (`ApiError`, `NetworkError`), 10s timeout, renews the session and replays the request on 401
- **Styling**: Tailwind CSS 4 with a custom dark palette ("Plein écran": near-black ground, off-white buttons, paprika accent). The `warm-*`, `gray-*` and `white` names are inverted: `bg-white` is a dark surface and `text-white` is dark text for light buttons, so write `text-[#fff]` for white text over a photo. Young Serif for titles and Instrument Sans for text. Component utilities in `src/index.css` (`@layer components`), layout and page styles in `src/site.css`
- **Titles**: `usePageTitle()` sets the title of the tab. Use the same one as in `website-pages.ts`
- **Path aliases**: `@/*` = `src/*`, `@recipes/*` = `src/features/recipes/*`

### Environment Variables
- Backend: `MONGO_URI`, `PORT`, `JWT_SECRET` (min 32 chars), `FRONTEND_URL`, `BACKEND_URL` (its path prefixes every route), `FRONTEND_DIR` and `TRUST_PROXY` (production image), `SMTP_HOST`, `SMTP_PORT`, `MAIL_ADDRESS` and `MAIL_PASSWORD` (emails), `ANTHROPIC_API_KEY` and `RECIPE_PHOTOS_EMAIL` (recipe photos)
- Frontend: `VITE_API_URL` (defaults to `http://localhost:5000`)

## Production
- One Docker image serves the frontend and the API under `/api`, behind Caddy, with MongoDB beside it (`server/`)
- `pnpm test:e2e` (`frontend/`) runs Cypress on that image. Node 26 and pnpm 10 in the CI and the image
- Pull requests with a green CI are merged automatically unless `.github/scripts/needs-review.mjs` asks for a review

## Code Style
- Prettier: no semicolons, double quotes, trailing comma none
- Backend test files: `*.spec.ts` (Jest). Frontend test files: `*.test.ts(x)` (Vitest + Testing Library)
- UI text is in French

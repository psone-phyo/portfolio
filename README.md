# Portfolio

Personal portfolio with a private admin dashboard. Projects, blog, skills and experience are all editable from the dashboard, with no code changes needed.

**Stack:** Next.js (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · PostgreSQL (Supabase) · Drizzle ORM · Supabase Auth (GitHub) & Storage · Tiptap · Nodemailer (SMTP)

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run db:generate          # only after changing src/db/schema.ts
npm run db:migrate           # apply migrations
npm run dev
```

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / run |
| `npm run lint` / `npm run typecheck` | Code quality checks |
| `npm run db:generate` / `db:migrate` / `db:studio` | Drizzle migrations and data browser |

## Deploy (VPS + Docker)

```bash
cp .env.example .env.local    # production values, NEXT_PUBLIC_SITE_URL=https://your-domain
docker compose up -d --build  # app on 127.0.0.1:3001
```

**Behind an existing nginx (default):** install `deploy/nginx/pyaesone-phyo.com.conf`
as an nginx site and run certbot (steps are in that file's header).

**Fresh server, nothing on 80/443:** `docker compose --profile caddy up -d --build`
starts Caddy too, which gets HTTPS certificates automatically.

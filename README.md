# Daily's

A calm, responsive to-do app for keeping personal lists and tasks together. Each
account has private lists; items can be added, edited, checked off, and removed.

Live demo: [dailyzz.netlify.app](https://dailyzz.netlify.app/)

## Stack

- Next.js App Router, React, and TypeScript
- Tailwind CSS 4 and shadcn/ui-style components
- Auth.js credentials sign-in with bcrypt password hashing
- Prisma and Neon Postgres for server-side user, list, and item data

## Run locally

Requires Node.js 22 or newer, npm, the Neon CLI, and access to the Neon project.

1. Install dependencies:

   ```sh
   npm install
   ```

2. Link this checkout to the production branch. This also pulls its connection
   strings into `.env`:

   ```sh
   npm install -g neon@latest
   neon link --project-id billowing-waterfall-42470448 --branch production
   ```

   Keep `DATABASE_URL` (pooled) for app queries and
   `DATABASE_URL_UNPOOLED` (direct) for migrations. Set `AUTH_SECRET` to a
   unique random value, for example with `openssl rand -base64 32`. Keep `.env`
   private.

3. Apply the database migrations:

   ```sh
   npm run db:deploy
   ```

4. Start the development server:

   ```sh
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000), create an account, and add
a list. The data is stored in the linked Neon branch.

## Deploy

The included Dockerfile runs database migrations at startup and listens on port
3000. Configure `DATABASE_URL` with Neon's pooled connection string and
`DATABASE_URL_UNPOOLED` with its direct connection string, plus a strong,
unique `AUTH_SECRET`. Configure `AUTH_TRUST_HOST=true` only when the app is
behind a trusted HTTPS reverse proxy. The Docker image uses placeholder
connection strings during build only; deployment must provide both real Neon
URLs at runtime.

### Netlify environment variables

Set these variables for the production runtime and trigger a new deploy after
changing them:

- `AUTH_SECRET`: a unique random secret of at least 32 characters.
- `DATABASE_URL`: the pooled Neon connection string used by the running app.
- `DATABASE_URL_UNPOOLED`: the direct Neon connection string used by migrations.

The Auth.js config explicitly trusts Netlify's reverse proxy. `AUTH_URL` is not
required for Auth.js v5 because it derives the host from the request.

## Checks

```sh
npm run lint
npx tsc --noEmit
npm run build
```

## Known limitations

- There is no password reset or social sign-in.
- Authentication uses a 30-day signed session cookie; signing out clears it.

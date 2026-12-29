# Shoot location finder (working name: Recce)

Film teams describe a scene and get places that suit it. Built with Next.js, TypeScript and MySQL.

## Run it on a computer

1. `npm install`
2. Copy `.env.example` to `.env.local`. Set `AUTH_SECRET` to any random text of 32 characters or more.
3. `npm run db:dev` starts a private MySQL on port 3511 and prints the `DATABASE_URL` to use. Leave it running.
4. `npm run dev`, then open http://localhost:3510

Without email settings, sign-in codes are written to `.dev-mail/`.

## Put it on Hostinger

1. hPanel, Websites, Add website, I need a new site, Web app, Continue with temporary domain.
2. Import this repository and choose the `main` branch. Node 22 or newer, build `npm run build`, start `npm start`.
3. Create a MySQL database under Databases. Check that `DATABASE_URL` uses `127.0.0.1`.
4. Add the settings from `.env.example`. Set `APP_URL` to the temporary address.
5. Redeploy. Tables are created or updated when the app starts.

Every push to `main` deploys again. Files written on the server are lost at each deploy, so nothing may be stored there.
Preview deployments must not use the live database.

The site asks search engines to stay away until `SITE_LIVE=true`.

## Where things are

- `data/places.json`: the starting places. `data/photos.json`: photo authors and licences.
- `src/modules/search/vocab.ts`: kinds of place, scene words and what each kind usually offers. Add words here to improve search.
- `src/modules/search/ai.ts`: optional AI reading of scenes, used only when `ANTHROPIC_API_KEY` is set.
- `src/modules/accounts`: sign-in, roles and permissions.
- `messages/en.json`: all text on the site.

## Checks

- `npm run typecheck`, `npm run lint`, `npm test`
- `npx playwright install chromium`, then `npm run test:e2e` with the app and database running

Places come from public map data. Their owners have not joined, so places cannot be booked.

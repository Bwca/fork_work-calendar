# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Work Calendar is a work-time and presence planning tool. It is a monorepo with no root `package.json`, so run every npm command inside `backend/` or `frontend/`. Both use Node 24.

- `backend/`: NestJS 12 (Express 5) + Mongoose 9, TypeScript 6. Tests use Jest, lint uses ESLint (flat config).
- `frontend/`: Angular 22 (esbuild `application` builder, NgModules, Material MDC components, ng-bootstrap datepicker, Bootstrap 5 CSS). Tests use Vitest, lint uses angular-eslint. It is a PWA (service worker).
- `docker/`: a docker-compose file for local MongoDB 8 (root/root, db `calendar`), mongo-express (:8081) and MinIO (:9005).
- `deploy/`: Ansible playbooks, nginx config and Windows `.cmd` deploy scripts (Heroku, GitHub Pages, Docker).

Code comments and commit messages are in English (older commits are in Russian). User-facing text is localized, and code never names a language: each deployment picks its languages in the backend env file (`LANGUAGES = en,fr`, `DEFAULT_LANGUAGE = en`, which defaults to the first; the repo's env files use `ru,en`). The frontend reads them from the unauthenticated `/settings` before bootstrapping. Translations exist for `ru`, `en` and `fr`. To add a language, add `frontend/src/assets/i18n/<code>.json`, `frontend/src/app/core/i18n/locales/<code>.ts` (Angular and moment locale data, loaded on demand) and `backend/resources/i18n/<code>.json`. The backend refuses to start when a configured language has no translations.

- Frontend: ngx-translate 18 (standalone `TranslatePipe` exported from `SharedModule`). Templates use `| translate`, code uses `TranslateService.instant`. `core/i18n/language.ts` `initLanguage()` runs in `main.ts` before bootstrap; it picks the language (saved choice in localStorage, then browser, then the default) and fixes `LOCALE_ID` and the date adapters, so switching reloads the page. `UserLanguageService` syncs with the user's profile `language`: the profile wins, except for a choice made on the login page. Language names come from `Intl.DisplayNames` (`languageName` pipe).
- Backend: `I18nService` reads `resources/i18n/*.json` for e-mails, push notifications, the birthday image and the `/presence` export. It writes in the recipient's profile language (`userLanguage(user)`); otherwise it uses the request's `Accept-Language`, set by `LanguageMiddleware` in AsyncLocalStorage, or the default. Errors and logs are English. `PUT /users/current/language` saves the profile language.
- Reference data is translatable: job positions, subdivisions, offices and skills store `name` (skills also `hint`) as a Mongoose `Map` of language code to text (migration `20261220120000-translatable-reference-names.js` moves old strings into the default language). The frontend `LanguageInterceptor` sends `Accept-Language`. DTOs return `name` in that language, falling back to the default and then to any language, plus `names` for editing. Writes keep only configured languages and require the default (`localizedInput`). Projects keep a single `name`. Filter by `_id`, never by name.
- `npm run lint` in either package also runs `scripts/check-hardcoded-text.mjs`, which fails on Cyrillic anywhere in `.ts`/`.html`/`.scss`/`.js` sources, comments included, and on language codes of the translations (`'ru'`, `{ en: … }`) outside comments; specs, `testing/` and translation files are skipped. It also runs `scripts/check-translations.mjs`, which requires every translation file to have the same keys and `{{parameters}}`, and the frontend to have locale data and the same languages as the backend. Data that must stay Russian (the Russian production calendar CSV headers in the holidays importer) is listed in its `ALLOWED`.

## Commands

Backend (`cd backend`):

- `npm run start:dev`: watch mode with `NODE_ENV=dev`, which reads `environments/dev.env`. Create it from `environments/test.env`; it is gitignored. With the compose MongoDB use `DATABASE_URL = mongodb://root:root@localhost:27017/calendar?authSource=admin`.
- `npm run seed:dev` (`-- --reset` to replace the data): fills the dev DB with sample data via `scripts/seed-dev.ts`. Reference names are seeded in the configured `LANGUAGES`; people, cities, offices and projects come from a sample set for the default language (Cyrillic for `ru`, otherwise Latin), so `LANGUAGES = en,fr` gives a database without Cyrillic. The Latin set has Quebec (default) and Ontario holiday calendars for the Montréal and Toronto offices, the Cyrillic set one Russian calendar; holidays are computed from rules for last, this and next year. Every user's password is `password`; `admin` is an administrator. `ng serve` does not see a newly added `core/i18n/locales/<code>.ts` until it is restarted.
- `npm run lint`, `npx tsc --noEmit -p tsconfig.build.json`
- `npm test` / `npm test -- path/to/file.spec.ts` / `npm test -- -t "name"`. Jest `rootDir` is `src`. The scripts set `NODE_OPTIONS=--experimental-vm-modules`, because NestJS 12 ships ES modules; plain `npx jest` cannot load them.
- `npm run build:prod`: a webpack bundle with all `node_modules` into `dist/main.js`; `NODE_ENV` is baked in at build time. The Docker image copies `backend/` without `node_modules` (so `resources/`, including translations, is there) and runs that bundle, so new dependencies that load optional modules lazily may need entries in the `lazyImports` list in `webpack.config.js`.
- `npm run migrate:local`: runs migrate-mongo migrations from `migrations/`.
- Swagger UI is served at `/api`.

Frontend (`cd frontend`):

- `npm start`: `ng serve` on :4200. It proxies `/backend/*` to `http://localhost:3000` (`proxy.conf.json`). `prestart` writes `src/assets/git-info.json`.
- `npm test` (`ng test`, Vitest via `@angular/build:unit-test`; `--watch=false` for one run, `--include path/to/file.spec.ts` for one file)
- `npm run lint` (`ng lint`). Modernization rules such as `prefer-inject`, `prefer-standalone` and OnPush, plus existing a11y findings, are warnings on purpose.
- `npm run build[:prod|:preprod|:test]`. Output goes to `dist/work-calendar` (no `browser/` subfolder), which Travis, the Dockerfile and the deploy scripts expect.
- A husky 9 pre-commit hook (`frontend/.husky/pre-commit`) runs `pretty-quick --staged` with Prettier 3.

Formatting: Prettier (`.prettierrc`): single quotes, 120 columns, 2 spaces, LF line endings, `trailingComma: es5`. The backend is not fully Prettier-formatted yet, so don't reformat whole files you aren't otherwise changing.

## Backend architecture

- **Config**: `src/config/config.ts` `getConfig()` parses `./environments/${NODE_ENV || 'dev'}.env` with dotenv. It does not use `process.env`. Paths are relative to the working directory, so run the backend from `backend/`. The `Config` class is the DI token and also the list of every setting; to add one, add it there and to `environments/test.env`.
- **Feature toggles** in the env file (`FEATURE_AUTH_TYPE` PASSWORD|LDAP, `FEATURE_AVATAR_SOURCE` NO|CONFLUENCE, `FEATURE_FILE_STORAGE` NO|YES (MinIO), `FEATURE_SEND_MAIL`, `FEATURE_WEB_PUSH`) pick implementations when modules are defined. For example, `FileStorageModule` provides `MinioStorageService` or `FileStorageService` under the `FileStorageService` token, and `ProfileModule` picks the Confluence or default `AvatarsService`.
- **Persistence**: every Mongoose schema is registered once in `src/entity/entity.module.ts` under a string model name (`'Users'`, `'Tasks'`, …). Modules import `EntityModule` and inject with `@InjectModel('<Name>')`. Entity interfaces (`entity/entities`) extend `Document`; Mongoose 9 typings don't declare the `id` virtual, so add `id: string` to an entity when code uses `.id`.
- **DTO mapping**: `CustomMapper` (`shared/services`) turns Mongoose documents into plain objects (`toObject`, recursively) and then uses class-transformer `plainToInstance` with `excludeExtraneousValues`, so DTO fields need `@Expose()`. Don't pass documents to `plainToInstance` directly: with nested DTOs it fails with "reading 'tree'". `@Transform` callbacks take `({ value, obj })`.
- **Holiday calendars** (`HolidayCalendars`): each has a translatable `name`, `isDefault` (exactly one), `weekendDays` (ISO 1–7) and `days` (`date` YYYY-MM-DD, `type` HOLIDAY | SHORT | WORKING, optional `name` per language); anything not listed follows the weekly days off. An office's `holidayCalendar` picks the calendar of its people; others follow the default. The server only stores and validates (writes need `AdminActionGuard`): imports run in the admin's browser (`admin/components/holidays/importers`: canada-holidays.ca API, iCalendar files, the Russian production calendar CSV) and replace whole years through `PUT /holiday-calendars/:id/years/:year`. The frontend decides a date's kind and computes year totals in `shared/utils/holiday-calendar.utils.ts`. Migration `20261221120000-holiday-calendars.js` turns the old single `holidays` document into the default calendar.
- **Auth**: `WorkCalendarModule` applies `AuthMiddleware` to all routes (`{*splat}`). A request passes without a token only if its path is in the JSON array `UNAUTH_URLS` (a `/**` suffix is supported). JWT access/refresh tokens are handled by `TokenService`; refresh tokens are stored in Mongo. Passwords are HMAC-SHA256 (`AuthService`); LDAP login uses `ldapts`. Per-action authorization uses guards in each module's `guards/index.ts`.
- **Modules**: `work-calendar` (auth, tasks/absences, presence, vacation resolution documents), `profile` (users, follow/subscriptions, avatars, birthdays), `dictionary` (job positions, projects, offices, subdivisions, sharing `dictionary-base.controller.ts`), `holidays` (holiday calendars), `settings`, `skills`, `mail`, `web-push`, `file-storage`.
- **Birthday images**: rendered with Puppeteer from `resources/birthday/birthday.html`. In Docker set `PUPPETEER_IN_DOCCKER=YES` (system Chromium). Locally, npm 11 blocks Puppeteer's browser download script unless approved.

## Frontend architecture

- Feature areas are lazy NgModules under `src/app/` (`presense`, `team-presense`, `people`, `profile`, `projects-teams`, `admin`, `login`, `winter-snow`). Components are `standalone: false`. Routing is in `routing/app-routing.module.ts`.
- `core/` contains the HTTP API services (all built on `environment.baseUrl`, which is `/backend` in dev), route guards, and `AuthInterceptor`. The interceptor stores the JWT and refresh token in `localStorage` and refreshes on 401.
- State lives in `core/store/context-store.service.ts`, a singleton built on RxJS `BehaviorSubject`s. The app does not use NgRx.
- `shared/` contains reusable components (including the app's own `app-avatar` and `app-file-input`, whose form value is `InputFile[]`), pipes, models and constants.
- `strictTemplates` is off, so a renamed `@Output` that collides with a DOM event name (e.g. ng-bootstrap `select` → `dateSelect`) fails silently. Check outputs when upgrading component libraries.
- Dates use moment. Locale data for moment and Angular is imported per language in `core/i18n/locales/<code>.ts` (esbuild bundles each as a lazy chunk), never in shared code.
- Subdivision colors are keyed by hardcoded production ObjectIds in `shared/const/subdivision-colors.const.ts`; the seed script reuses those ids.
- Build environments (`dev`, `test`, `preprod`, `prod`) are swapped through `fileReplacements` in `angular.json`. The `test` build is the GitHub Pages demo (`--base-href /work-calendar/`).

## CI

Travis (`.travis.yml`, Node 24) builds only the frontend (`npm run build:test`) on `master`, deploys it to GitHub Pages and deploys the backend to Heroku (`heroku-postbuild` runs a webpack build with `NODE_ENV=test`).

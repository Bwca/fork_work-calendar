# Work Calendar

[![Build Status](https://travis-ci.com/IT3G/work-calendar.svg?branch=master)](https://travis-ci.com/IT3G/work-calendar)
[![Codacy Badge](https://api.codacy.com/project/badge/Grade/9652ea8ad13444c8888bae386d5b7ce8)](https://www.codacy.com/app/enrey/work-calendar?utm_source=github.com&utm_medium=referral&utm_content=enrey/work-calendar&utm_campaign=Badge_Grade)
![](https://img.shields.io/badge/code_style-prettier-ff69b4.svg?style=flat-square)
![](https://img.shields.io/badge/TypeScript-blue.svg)
![](https://img.shields.io/badge/NestJS-red.svg)
![](https://img.shields.io/badge/Angular-22-red.svg)

Worktime planning tool.

## --> [LIVE-DEMO](https://IT3G.github.io/work-calendar/) <--

Maybe u need to refresh page some times to start free dyno heroku servers.

login: 5, password: 5, or register

## Developer

Requires Node.js 24 and Docker.

1. Run `npm ci` in `frontend/` and in `backend/` to get dependencies.

2. Run `docker compose -f docker/docker-compose.yml up -d mongo` to start MongoDB.

3. Create `backend/environments/dev.env` from `test.env`. For the compose MongoDB use
   `DATABASE_URL = mongodb://root:root@localhost:27017/calendar?authSource=admin`.

4. Run `npm run seed:dev` in `backend/` to fill the database with sample data
   (`npm run seed:dev -- --reset` replaces it). Log in as `admin` (administrator) or `ivanov`; the password is `password`.

5. Run `npm run start:dev` in `backend/` to run the backend on port 3000.

6. Run `npm start` in `frontend/` and open `http://localhost:4200/`.

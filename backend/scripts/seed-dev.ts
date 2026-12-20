/**
 * Fills a development database with sample data.
 *
 *   npm run seed:dev            # adds data only if the database has no users yet
 *   npm run seed:dev -- --reset # drops the app's collections first
 *
 * Reads DATABASE_URL from environments/${NODE_ENV}.env, like the app does.
 * Refuses to run when NODE_ENV is prod or preprod.
 *
 * Every seeded user can log in (FEATURE_AUTH_TYPE = PASSWORD) with the
 * password "password"; "admin" is an administrator.
 */
import { createHmac } from 'crypto';
import * as moment from 'moment';
import * as mongoose from 'mongoose';
import { Types } from 'mongoose';
import { getConfig } from '../src/config/config';
import { parseLanguageSettings } from '../src/i18n/language';
import { FollowSchema } from '../src/entity/schemas/follow.schemas';
import { HolidayCalendarSchema } from '../src/entity/schemas/holiday-calendar.schemas';
import { JobPositionSchema } from '../src/entity/schemas/job-position.schemas';
import { ProjectOfficeSchema } from '../src/entity/schemas/project-office.schemas';
import { ProjectSchema } from '../src/entity/schemas/project.schemas';
import { SettingsSchema } from '../src/entity/schemas/settings.schema';
import { SkillsSchema } from '../src/entity/schemas/skills.schemas';
import { SubdivisionSchema } from '../src/entity/schemas/subdivision.schemas';
import { TaskSchema } from '../src/entity/schemas/task.schemas';
import { UserSchema } from '../src/entity/schemas/user.schemas';

const PASSWORD = 'password';
const DATE = 'YYYY-MM-DD';

const env = process.env.NODE_ENV || 'dev';
if (['prod', 'preprod'].includes(env)) {
  console.error(`Refusing to seed NODE_ENV=${env}.`);
  process.exit(1);
}
const reset = process.argv.includes('--reset');

// Model names must match EntityModule, so the collections are the ones the app reads.
const Users = mongoose.model('Users', UserSchema);
const JobPosition = mongoose.model('JobPosition', JobPositionSchema);
const ProjectOffice = mongoose.model('ProjectOffice', ProjectOfficeSchema);
const Project = mongoose.model('Project', ProjectSchema);
const Tasks = mongoose.model('Tasks', TaskSchema);
const Subdivision = mongoose.model('Subdivision', SubdivisionSchema);
const HolidayCalendars = mongoose.model('HolidayCalendars', HolidayCalendarSchema);
const Follow = mongoose.model('Follow', FollowSchema);
const Settings = mongoose.model('Settings', SettingsSchema);
const Skills = mongoose.model('Skills', SkillsSchema);
const allModels = [
  Users,
  JobPosition,
  ProjectOffice,
  Project,
  Tasks,
  Subdivision,
  HolidayCalendars,
  Follow,
  Settings,
  Skills,
];

type Text = Record<string, string>;

/**
 * The frontend colours subdivisions by these exact ids
 * (frontend/src/app/shared/const/subdivision-colors.const.ts), so reuse them.
 */
const SUBDIVISIONS = [
  { _id: new Types.ObjectId('5e454e0ecd5ae500129ed283'), name: { ru: 'Аналитика', en: 'Analytics', fr: 'Analyse' } },
  {
    _id: new Types.ObjectId('5e3d7163a1d401001269988f'),
    name: { ru: 'Проектный офис', en: 'Project office', fr: 'Bureau de projets' },
  },
  {
    _id: new Types.ObjectId('5de66bd9d96c72001240557b'),
    name: { ru: 'Разработка', en: 'Development', fr: 'Développement' },
  },
  { _id: new Types.ObjectId('5f644d11b12e720013569ad5'), name: { ru: 'СТП', en: 'Support', fr: 'Support' } },
];

// Reference data in every language we have translations for; seeding keeps the deployment's LANGUAGES.
const JOB_POSITIONS: Text[] = [
  { ru: 'Аналитик', en: 'Analyst', fr: 'Analyste' },
  { ru: 'Разработчик', en: 'Developer', fr: 'Développeur' },
  { ru: 'Тестировщик', en: 'QA engineer', fr: 'Ingénieur QA' },
  { ru: 'Руководитель проекта', en: 'Project manager', fr: 'Chef de projet' },
  { ru: 'Инженер поддержки', en: 'Support engineer', fr: 'Ingénieur support' },
];
const SKILLS: Array<{ name: Text; hint: Text }> = [
  { name: { ru: 'Angular', en: 'Angular', fr: 'Angular' }, hint: { ru: 'Фронтенд', en: 'Frontend', fr: 'Frontend' } },
  { name: { ru: 'NestJS', en: 'NestJS', fr: 'NestJS' }, hint: { ru: 'Бэкенд', en: 'Backend', fr: 'Backend' } },
  {
    name: { ru: 'MongoDB', en: 'MongoDB', fr: 'MongoDB' },
    hint: { ru: 'База данных', en: 'Database', fr: 'Base de données' },
  },
  { name: { ru: 'Docker', en: 'Docker', fr: 'Docker' }, hint: { ru: 'DevOps', en: 'DevOps', fr: 'DevOps' } },
  {
    name: { ru: 'Тестирование', en: 'Testing', fr: 'Tests' },
    hint: { ru: 'Обеспечение качества', en: 'QA', fr: 'Assurance qualité' },
  },
];

/** Comments people write on their absences (user text, so in the default language). */
const COMMENTS: Record<string, Record<string, string>> = {
  ru: { CUSTOM: 'Работаю из дома', LEFT: 'Отгул', VACATION: 'Ежегодный отпуск', SICK: 'Больничный' },
  en: { CUSTOM: 'Working from home', LEFT: 'Day off', VACATION: 'Annual vacation', SICK: 'Sick leave' },
  fr: { CUSTOM: 'Télétravail', LEFT: 'Jour de congé', VACATION: 'Congés annuels', SICK: 'Arrêt maladie' },
};

/** A holiday: its name and the date it falls on in a given year. */
interface HolidayRule {
  name: Text;
  date: (year: number) => moment.Moment;
}

const fixed = (month: number, day: number) => (year: number) => moment({ year, month: month - 1, day });
/** The n-th given ISO weekday of a month, e.g. the 1st Monday of September. */
const nthWeekday = (n: number, isoWeekday: number, month: number) => (year: number) => {
  const date = moment({ year, month: month - 1, day: 1 });
  while (date.isoWeekday() !== isoWeekday) {
    date.add(1, 'day');
  }
  return date.add(n - 1, 'weeks');
};
/** The last Monday before a date, e.g. Victoria Day: the Monday before May 25. */
const mondayBefore = (month: number, day: number) => (year: number) => {
  const date = moment({ year, month: month - 1, day }).subtract(1, 'day');
  while (date.isoWeekday() !== 1) {
    date.subtract(1, 'day');
  }
  return date;
};
/** Easter Sunday (Gregorian, anonymous algorithm) plus an offset in days. */
const easter = (offset: number) => (year: number) => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return moment({ year, month: month - 1, day }).add(offset, 'days');
};

const NEW_YEAR = { name: { ru: 'Новый год', en: "New Year's Day", fr: "Jour de l'An" }, date: fixed(1, 1) };
const CANADA: HolidayRule[] = [
  NEW_YEAR,
  { name: { ru: 'Страстная пятница', en: 'Good Friday', fr: 'Vendredi saint' }, date: easter(-2) },
  { name: { ru: 'День Канады', en: 'Canada Day', fr: 'Fête du Canada' }, date: fixed(7, 1) },
  { name: { ru: 'День труда', en: 'Labour Day', fr: 'Fête du Travail' }, date: nthWeekday(1, 1, 9) },
  { name: { ru: 'День благодарения', en: 'Thanksgiving', fr: 'Action de grâce' }, date: nthWeekday(2, 1, 10) },
  { name: { ru: 'Рождество', en: 'Christmas Day', fr: 'Noël' }, date: fixed(12, 25) },
];
const QUEBEC: HolidayRule[] = [
  ...CANADA,
  {
    name: { ru: 'Национальный день патриотов', en: "National Patriots' Day", fr: 'Journée nationale des patriotes' },
    date: mondayBefore(5, 25),
  },
  {
    name: { ru: 'Национальный праздник Квебека', en: 'Saint-Jean-Baptiste Day', fr: 'Fête nationale du Québec' },
    date: fixed(6, 24),
  },
];
const ONTARIO: HolidayRule[] = [
  ...CANADA,
  { name: { ru: 'День семьи', en: 'Family Day', fr: 'Fête de la famille' }, date: nthWeekday(3, 1, 2) },
  { name: { ru: 'День Виктории', en: 'Victoria Day', fr: 'Fête de la Reine' }, date: mondayBefore(5, 25) },
  { name: { ru: 'День подарков', en: 'Boxing Day', fr: 'Lendemain de Noël' }, date: fixed(12, 26) },
];
const RUSSIA: HolidayRule[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((day) => ({
    name: { ru: 'Новогодние каникулы', en: 'New Year holidays', fr: 'Vacances du Nouvel An' },
    date: fixed(1, day),
  })),
  {
    name: {
      ru: 'День защитника Отечества',
      en: 'Defender of the Fatherland Day',
      fr: 'Jour du défenseur de la patrie',
    },
    date: fixed(2, 23),
  },
  {
    name: {
      ru: 'Международный женский день',
      en: "International Women's Day",
      fr: 'Journée internationale des femmes',
    },
    date: fixed(3, 8),
  },
  {
    name: { ru: 'Праздник Весны и Труда', en: 'Spring and Labour Day', fr: 'Fête du printemps et du travail' },
    date: fixed(5, 1),
  },
  { name: { ru: 'День Победы', en: 'Victory Day', fr: 'Jour de la Victoire' }, date: fixed(5, 9) },
  { name: { ru: 'День России', en: 'Russia Day', fr: 'Jour de la Russie' }, date: fixed(6, 12) },
  { name: { ru: 'День народного единства', en: 'Unity Day', fr: "Jour de l'unité nationale" }, date: fixed(11, 4) },
];

interface SampleCalendar {
  name: Text;
  rules: HolidayRule[];
  /** Russian style: the working day before a holiday is shortened; holidays on a weekend do not move. */
  shortenDayBefore?: boolean;
  /** Indexes into the sample set's offices that follow this calendar (the first calendar is the default). */
  offices: number[];
}

/** Calendar days for a year: holidays, moved to the next working day when they fall on a weekend (unless Russian style). */
function calendarDays(calendar: SampleCalendar, year: number) {
  const days = new Map<string, { date: string; type: string; name?: Text }>();
  const isWeekend = (date: moment.Moment) => date.isoWeekday() >= 6;
  const holidays = calendar.rules
    .map((rule) => ({ name: rule.name, date: rule.date(year) }))
    .sort((a, b) => a.date.valueOf() - b.date.valueOf());
  for (const { name, date } of holidays) {
    const observed = date.clone();
    if (!calendar.shortenDayBefore) {
      while (isWeekend(observed) || days.has(observed.format(DATE))) {
        observed.add(1, 'day');
      }
    } else if (isWeekend(observed)) {
      continue;
    }
    days.set(observed.format(DATE), { date: observed.format(DATE), type: 'HOLIDAY', name });
  }
  if (calendar.shortenDayBefore) {
    for (const holiday of [...days.values()]) {
      const before = moment(holiday.date).subtract(1, 'day');
      if (!isWeekend(before) && !days.has(before.format(DATE))) {
        days.set(before.format(DATE), { date: before.format(DATE), type: 'SHORT' });
      }
    }
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** [login, full name, subdivision index, position index, city, admin?, remote?] */
type Person = [string, string, number, number, string, boolean?, boolean?];

/**
 * People, cities, offices and projects are not translated: a deployment has its own. The seed
 * picks the set of its default language (the first of LANGUAGES with a set, otherwise "en").
 */
interface SampleSet {
  people: Person[];
  /** [login, full name, city] of a former employee */
  former: [string, string, string];
  offices: Text[];
  projects: string[];
  phone: (i: number) => string;
  calendars: SampleCalendar[];
}
const SAMPLE_SETS: Record<string, SampleSet> = {
  ru: {
    people: [
      ['admin', 'Администратов Админ', 1, 3, 'Москва', true],
      ['ivanov', 'Иванов Иван', 2, 1, 'Москва'],
      ['petrova', 'Петрова Мария', 0, 0, 'Саратов'],
      ['sidorov', 'Сидоров Алексей', 2, 1, 'Самара', false, true],
      ['kuznetsova', 'Кузнецова Анна', 3, 4, 'Краснодар'],
      ['smirnov', 'Смирнов Дмитрий', 2, 2, 'Москва'],
      ['popova', 'Попова Елена', 0, 0, 'Тюмень'],
      ['volkov', 'Волков Сергей', 2, 1, 'Кемерово', false, true],
      ['sokolova', 'Соколова Ольга', 1, 3, 'Москва'],
      ['lebedev', 'Лебедев Павел', 3, 4, 'Саратов'],
      ['novikova', 'Новикова Татьяна', 2, 2, 'Самара'],
      ['morozov', 'Морозов Никита', 2, 1, 'Москва'],
    ],
    former: ['former', 'Уволенный Олег', 'Москва'],
    offices: [
      { ru: 'Москва, Тверская', en: 'Moscow, Tverskaya', fr: 'Moscou, Tverskaïa' },
      { ru: 'Саратов, Центральный', en: 'Saratov, Central', fr: 'Saratov, centre' },
    ],
    projects: ['Портал клиента', 'Мобильный банк', 'CRM', 'Внутренние сервисы'],
    phone: (i) => `+7 900 000-00-${String(10 + i).padStart(2, '0')}`,
    calendars: [
      { name: { ru: 'Россия', en: 'Russia', fr: 'Russie' }, rules: RUSSIA, shortenDayBefore: true, offices: [] },
    ],
  },
  en: {
    people: [
      ['admin', 'Alex Admin', 1, 3, 'Montréal', true],
      ['tremblay', 'Gabriel Tremblay', 2, 1, 'Montréal'],
      ['roy', 'Chloé Roy', 0, 0, 'Québec'],
      ['smith', 'Liam Smith', 2, 1, 'Toronto', false, true],
      ['gagnon', 'Léa Gagnon', 3, 4, 'Ottawa'],
      ['brown', 'Noah Brown', 2, 2, 'Montréal'],
      ['wilson', 'Emma Wilson', 0, 0, 'Calgary'],
      ['cote', 'Félix Côté', 2, 1, 'Halifax', false, true],
      ['martin', 'Olivia Martin', 1, 3, 'Montréal'],
      ['bouchard', 'Thomas Bouchard', 3, 4, 'Québec'],
      ['lee', 'Sophie Lee', 2, 2, 'Toronto'],
      ['morin', 'William Morin', 2, 1, 'Montréal'],
    ],
    former: ['former', 'Jacob Pelletier', 'Montréal'],
    offices: [
      { ru: 'Монреаль, центр', en: 'Montréal, Downtown', fr: 'Montréal, centre-ville' },
      { ru: 'Торонто, Кинг-стрит', en: 'Toronto, King Street', fr: 'Toronto, rue King' },
    ],
    projects: ['Client portal', 'Mobile banking', 'CRM', 'Internal services'],
    phone: (i) => `+1 514 555-01${String(10 + i).padStart(2, '0')}`,
    calendars: [
      { name: { ru: 'Квебек', en: 'Quebec', fr: 'Québec' }, rules: QUEBEC, offices: [0] },
      { name: { ru: 'Онтарио', en: 'Ontario', fr: 'Ontario' }, rules: ONTARIO, offices: [1] },
    ],
  },
};

/** Manual subscriptions by index into the people of a sample set: [follower, following, type]. */
const FOLLOWS: Array<[number, number, 'add' | 'remove']> = [
  [1, 2, 'add'],
  [1, 4, 'add'],
  [0, 1, 'add'],
  [3, 7, 'remove'],
];

function hash(password: string): string {
  // Same scheme as AuthService.authLocal.
  return createHmac('sha256', password).digest('hex');
}

/** Deterministic pseudo-random numbers, so every seed produces the same data. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

async function main() {
  const config = getConfig();
  const { languages, defaultLanguage } = parseLanguageSettings(config);
  const sampleLanguage = [defaultLanguage, ...languages].find((language) => SAMPLE_SETS[language]) ?? 'en';
  const sample = SAMPLE_SETS[sampleLanguage];
  const comments = COMMENTS[defaultLanguage] ?? COMMENTS.en;
  /** Only the deployment's languages, unless none of them has a text (then the display falls back to any). */
  const text = (value: Text): Text => {
    const kept = Object.fromEntries(Object.entries(value).filter(([language]) => languages.includes(language)));
    return Object.keys(kept).length ? kept : value;
  };

  await mongoose.connect(config.DATABASE_URL);
  console.log(`Connected (NODE_ENV=${env}, languages ${languages.join(', ')}, sample people "${sampleLanguage}").`);

  if (reset) {
    for (const model of allModels) {
      await model.collection.drop().catch(() => undefined);
    }
    console.log('Dropped existing collections.');
  } else if (await Users.exists({})) {
    console.log('Users already exist; nothing seeded. Re-run with --reset to replace the data.');
    return;
  }

  const random = rng(42);
  const today = moment().startOf('day');

  await Subdivision.insertMany(SUBDIVISIONS.map((sub) => ({ ...sub, name: text(sub.name) })));
  const positions = await JobPosition.insertMany(JOB_POSITIONS.map((name) => ({ name: text(name) })));
  const offices = await ProjectOffice.insertMany(sample.offices.map((name) => ({ name: text(name) })));
  const projects = await Project.insertMany(sample.projects.map((name) => ({ name })));
  const skills = await Skills.insertMany(
    SKILLS.map((skill) => ({ name: text(skill.name), hint: text(skill.hint), logoName: null }))
  );
  await Settings.create({ title: 'Work Calendar (dev)', logoName: null });
  for (const [index, calendar] of sample.calendars.entries()) {
    const years = [today.year() - 1, today.year(), today.year() + 1];
    const created = await HolidayCalendars.create({
      name: text(calendar.name),
      isDefault: index === 0,
      weekendDays: [6, 7],
      days: years
        .flatMap((year) => calendarDays(calendar, year))
        .map((day) => ({ ...day, ...(day.name && { name: text(day.name) }) })),
    });
    await ProjectOffice.updateMany(
      { _id: { $in: calendar.offices.map((i) => offices[i]._id) } },
      { holidayCalendar: created._id }
    );
  }

  // Project participation for the last 6 months, which the project/team pages read.
  const months = Array.from({ length: 6 }, (_, i) => today.clone().subtract(5 - i, 'months'));

  const users = await Users.insertMany(
    sample.people.map(([login, name, sub, pos, location, isAdmin, remote], i) => {
      const project = projects[i % projects.length];
      const secondProject = projects[(i + 1) % projects.length];
      const birthday = moment({ year: 1980 + (i % 20), month: (i * 5) % 12, day: 1 + ((i * 7) % 27) });
      return {
        username: name,
        patronymic: null,
        location,
        position: JOB_POSITIONS[pos][defaultLanguage] ?? JOB_POSITIONS[pos].en, // free-text title, as LDAP fills it
        whenCreated: today
          .clone()
          .subtract(1 + i, 'years')
          .toISOString(),
        email: `${login}@example.com`,
        telNumber: sample.phone(i),
        telegram: `@${login}`,
        skype: null,
        mattermost: login,
        physicalDeliveryOfficeName: null,
        mailNickname: login,
        isAdmin: !!isAdmin,
        hasMailing: false,
        subdivision: SUBDIVISIONS[sub]._id,
        jobPosition: positions[pos]._id,
        projectOffice: offices[i % offices.length]._id,
        // No skills: their logos need FEATURE_FILE_STORAGE, otherwise the UI shows broken images.
        skills: [],
        authType: 'hash',
        hashPassword: hash(PASSWORD),
        terminationDate: null,
        birthday: birthday.format(DATE),
        birthdayHideYear: i % 4 === 0,
        remoteWork: !!remote,
        lastTimeOnline: today.clone().subtract(i, 'hours').toISOString(),
        projectsNew: [
          {
            project_id: project._id,
            project_name: project.name,
            metadata: months.map((m) => ({ month: m.month() + 1, year: m.year(), percent: i % 3 === 0 ? 50 : 100 })),
          },
          ...(i % 3 === 0
            ? [
                {
                  project_id: secondProject._id,
                  project_name: secondProject.name,
                  metadata: months.map((m) => ({ month: m.month() + 1, year: m.year(), percent: 50 })),
                },
              ]
            : []),
        ],
      };
    })
  );

  // One former employee, to exercise the "terminated" filters.
  const [formerLogin, formerName, formerCity] = sample.former;
  await Users.create({
    username: formerName,
    location: formerCity,
    mailNickname: formerLogin,
    email: `${formerLogin}@example.com`,
    authType: 'hash',
    hashPassword: hash(PASSWORD),
    isAdmin: false,
    subdivision: SUBDIVISIONS[2]._id,
    whenCreated: today.clone().subtract(3, 'years').toISOString(),
    terminationDate: today.clone().subtract(2, 'months').toISOString(),
    projectsNew: [],
  });

  // Absences, vacations and sick days around today, created by the person or by admin.
  const tasks = [];
  const types = ['CUSTOM', 'LEFT', 'VACATION', 'SICK'];
  for (const user of users) {
    for (let n = 0; n < 4; n++) {
      const type = types[Math.floor(random() * types.length)];
      const start = today.clone().add(Math.floor(random() * 60) - 30, 'days');
      const length =
        type === 'VACATION' ? 5 + Math.floor(random() * 10) : type === 'SICK' ? 2 + Math.floor(random() * 4) : 0;
      tasks.push({
        type,
        employee: user.mailNickname,
        employeeCreated: random() < 0.8 ? user.mailNickname : 'admin',
        dateStart: start.format(DATE),
        dateEnd: start.clone().add(length, 'days').format(DATE),
        dtCreated: start.clone().subtract(7, 'days').toISOString(),
        comment: comments[type],
        approved: type === 'VACATION' ? random() < 0.5 : undefined,
      });
    }
  }
  await Tasks.insertMany(tasks);

  // A few manual subscriptions and one blacklisted one.
  await Follow.insertMany(
    FOLLOWS.map(([follower, following, followType]) => ({
      followerId: users[follower]._id,
      followingId: users[following]._id,
      followType,
    }))
  );

  console.log(
    `Seeded ${users.length + 1} users, ${tasks.length} tasks, ${projects.length} projects, ` +
      `${SUBDIVISIONS.length} subdivisions, ${skills.length} skills, ` +
      `${sample.calendars.length} holiday calendars for 3 years.`
  );
  console.log(`Log in as "admin" (administrator) or e.g. "${sample.people[1][0]}"; every password is "${PASSWORD}".`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

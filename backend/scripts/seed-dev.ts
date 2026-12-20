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
import { HolidaysSchema } from '../src/entity/schemas/holidays.schemas';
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
const Holidays = mongoose.model('Holidays', HolidaysSchema);
const Follow = mongoose.model('Follow', FollowSchema);
const Settings = mongoose.model('Settings', SettingsSchema);
const Skills = mongoose.model('Skills', SkillsSchema);
const allModels = [Users, JobPosition, ProjectOffice, Project, Tasks, Subdivision, Holidays, Follow, Settings, Skills];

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
  },
};

/** Manual subscriptions by index into the people of a sample set: [follower, following, type]. */
const FOLLOWS: Array<[number, number, 'add' | 'remove']> = [
  [1, 2, 'add'],
  [1, 4, 'add'],
  [0, 1, 'add'],
  [3, 7, 'remove'],
];

/** Russian public holidays (month, day); the days before them are shortened ("pre-holiday"). */
const PUBLIC_HOLIDAYS: Array<[number, number]> = [
  [1, 1],
  [1, 2],
  [1, 3],
  [1, 4],
  [1, 5],
  [1, 6],
  [1, 7],
  [1, 8],
  [2, 23],
  [3, 8],
  [5, 1],
  [5, 9],
  [6, 12],
  [11, 4],
];
const MONTH_KEYS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];

function hash(password: string): string {
  // Same scheme as AuthService.authLocal.
  return createHmac('sha256', password).digest('hex');
}

/** One year in the format the holiday calendar import produces: "1,2,7*,..." per month. */
function holidayYear(year: number) {
  const result: Record<string, string> = { year: String(year), fileName: 'seed' };
  let holidaysTotal = 0;
  let workTotal = 0;

  MONTH_KEYS.forEach((key, monthIndex) => {
    const days: string[] = [];
    const daysInMonth = moment({ year, month: monthIndex }).daysInMonth();

    for (let day = 1; day <= daysInMonth; day++) {
      const date = moment({ year, month: monthIndex, day });
      const isWeekend = date.isoWeekday() >= 6;
      const isPublic = PUBLIC_HOLIDAYS.some(([m, d]) => m === monthIndex + 1 && d === day);
      const next = date.clone().add(1, 'day');
      const isPreHoliday =
        !isWeekend && !isPublic && PUBLIC_HOLIDAYS.some(([m, d]) => m === next.month() + 1 && d === next.date());

      if (isWeekend || isPublic) {
        days.push(String(day));
        holidaysTotal++;
      } else {
        days.push(...(isPreHoliday ? [`${day}*`] : []));
        workTotal++;
      }
    }
    result[key] = days.join(',');
  });

  result.allDays = String(holidaysTotal);
  result.allWork = String(workTotal);
  result.hours40 = String(workTotal * 8);
  result.hours36 = String(Math.round(workTotal * 7.2));
  result.hours24 = String(Math.round(workTotal * 4.8));
  return result;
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
  await Holidays.create({
    data: [today.year() - 1, today.year(), today.year() + 1].map(holidayYear),
  });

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
      `${SUBDIVISIONS.length} subdivisions, ${skills.length} skills, holidays for 3 years.`
  );
  console.log(`Log in as "admin" (administrator) or e.g. "${sample.people[1][0]}"; every password is "${PASSWORD}".`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

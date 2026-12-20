// Moves the single production calendar (collection "holidays": per year and month a list of days
// off such as "1,2,7*,8", "*" marking a shortened day) into a default holiday calendar that stores
// only the days differing from a Saturday/Sunday weekend. The old collection is kept, so down()
// just removes the new data.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
const WEEKEND = [6, 7];

/** ISO weekday (1 = Monday ... 7 = Sunday) of a date. */
function isoWeekday(year, month, day) {
  return new Date(Date.UTC(year, month, day)).getUTCDay() || 7;
}

function pad(n) {
  return String(n).padStart(2, '0');
}

/** The days of one stored year that differ from the normal week. */
function daysOfYear(entry) {
  const year = Number(entry.year);
  if (!Number.isInteger(year)) {
    return [];
  }
  const days = [];
  MONTHS.forEach((key, month) => {
    const listed = String(entry[key] || '')
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);
    if (!listed.length) {
      return; // no data for this month: keep the normal week
    }
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const date = `${year}-${pad(month + 1)}-${pad(day)}`;
      const isWeekend = WEEKEND.includes(isoWeekday(year, month, day));
      if (listed.includes(`${day}*`)) {
        days.push({ date, type: 'SHORT' });
      } else if (listed.includes(String(day)) && !isWeekend) {
        days.push({ date, type: 'HOLIDAY' });
      } else if (!listed.includes(String(day)) && isWeekend) {
        days.push({ date, type: 'WORKING' });
      }
    }
  });
  return days;
}

module.exports = {
  async up(db) {
    if (await db.collection('holidaycalendars').countDocuments()) {
      return;
    }
    const old = await db.collection('holidays').findOne();
    const years = (old && old.data) || [];
    if (!years.length) {
      return; // the app creates an empty default calendar on first use
    }
    const days = years.flatMap(daysOfYear).sort((a, b) => a.date.localeCompare(b.date));
    await db.collection('holidaycalendars').insertOne({
      name: {},
      isDefault: true,
      weekendDays: WEEKEND,
      source: { provider: 'ru-production-calendar' },
      days,
    });
  },

  async down(db) {
    await db.collection('holidaycalendars').deleteMany({});
    await db.collection('projectoffices').updateMany({}, { $unset: { holidayCalendar: 1 } });
  },
};

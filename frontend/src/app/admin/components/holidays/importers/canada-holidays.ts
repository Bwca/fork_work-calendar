import { LocalizedText } from '../../../../shared/models/dictionary.model';
import { HolidayDay } from '../../../../shared/models/holiday-calendar.model';
import { groupByYear, ImportResult } from './import-result';

/**
 * Statutory holidays from https://canada-holidays.ca (open source, MIT), which links each province's
 * official source. Called with fetch, not HttpClient, so the app's interceptors don't send our auth
 * token to a third party. It allows cross-origin requests, so the admin's browser calls it directly
 * and the server needs no internet access.
 */
const API = 'https://canada-holidays.ca/api/v1';
export const CANADA_HOLIDAYS_PROVIDER = 'canada-holidays';
/** Region id for the federal list (Canada Labour Code employers and the federal public service). */
export const FEDERAL = 'federal';

export interface CanadaRegion {
  id: string;
  /** Name per language code, from the API's nameEn, nameFr, ... fields */
  names: LocalizedText;
}

/** The API names things in fields like nameEn and nameFr: collect them per language code. */
function namesOf(item: Record<string, unknown>): LocalizedText {
  const names: LocalizedText = {};
  for (const [key, value] of Object.entries(item)) {
    const match = /^name([A-Z][a-z])$/.exec(key);
    if (match && typeof value === 'string' && value.trim()) {
      names[match[1].toLowerCase()] = value.trim();
    }
  }
  return names;
}

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${API}${path}`, { credentials: 'omit' });
  if (!response.ok) {
    throw new Error(`canada-holidays.ca answered ${response.status}`);
  }
  return response.json();
}

/** Provinces and territories. */
export async function fetchCanadaRegions(): Promise<CanadaRegion[]> {
  const { provinces } = await get<{ provinces: Record<string, unknown>[] }>('/provinces');
  return provinces.map((province) => ({ id: String(province['id']), names: namesOf(province) }));
}

/** A year's holidays for a province or territory, or the federal list; days off on the observed date. */
export async function fetchCanadaHolidays(region: string, year: number): Promise<ImportResult> {
  const holidays =
    region === FEDERAL
      ? (await get<{ holidays: Record<string, unknown>[] }>(`/holidays?year=${year}&federal=true`)).holidays
      : (await get<{ province: { holidays: Record<string, unknown>[] } }>(`/provinces/${region}?year=${year}`)).province
          .holidays;
  const days: HolidayDay[] = holidays.map((holiday) => ({
    date: String(holiday['observedDate'] ?? holiday['date']),
    type: 'HOLIDAY',
    names: namesOf(holiday),
  }));
  return { years: groupByYear(days), source: { provider: CANADA_HOLIDAYS_PROVIDER, region }, skipped: 0 };
}

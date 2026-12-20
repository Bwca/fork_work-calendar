import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { LocalizedText } from '../../shared/models/dictionary.model';
import { HolidayCalendar, HolidayDay } from '../../shared/models/holiday-calendar.model';

export interface HolidayCalendarInput {
  names?: LocalizedText;
  isDefault?: boolean;
  weekendDays?: number[];
}

@Injectable({ providedIn: 'root' })
export class HolidayCalendarsApiService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.baseUrl}/holiday-calendars`;

  public getAll(): Observable<HolidayCalendar[]> {
    return this.http.get<HolidayCalendar[]>(this.url);
  }

  public create(input: HolidayCalendarInput): Observable<HolidayCalendar> {
    return this.http.post<HolidayCalendar>(this.url, input);
  }

  public update(id: string, input: HolidayCalendarInput): Observable<HolidayCalendar> {
    return this.http.put<HolidayCalendar>(`${this.url}/${id}`, input);
  }

  public delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  public setDay(id: string, day: HolidayDay): Observable<HolidayCalendar> {
    return this.http.put<HolidayCalendar>(`${this.url}/${id}/days/${day.date}`, {
      type: day.type,
      names: day.names,
    });
  }

  public clearDay(id: string, date: string): Observable<HolidayCalendar> {
    return this.http.delete<HolidayCalendar>(`${this.url}/${id}/days/${date}`);
  }

  /** Replaces one year's days, e.g. after an import. */
  public replaceYear(
    id: string,
    year: number,
    days: HolidayDay[],
    source?: HolidayCalendar['source']
  ): Observable<HolidayCalendar> {
    return this.http.put<HolidayCalendar>(`${this.url}/${id}/years/${year}`, { days, source });
  }

  public setOffices(id: string, officeIds: string[]): Observable<HolidayCalendar> {
    return this.http.put<HolidayCalendar>(`${this.url}/${id}/offices`, { officeIds });
  }
}

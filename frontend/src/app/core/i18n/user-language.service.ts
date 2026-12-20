import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { EMPTY, Observable } from 'rxjs';
import { catchError, distinctUntilChanged, filter, first } from 'rxjs/operators';

import { environment } from '../../../environments/environment';
import { Employee } from '../../shared/models/employee.model';
import { ContextStoreService } from '../store/context-store.service';
import {
  currentLanguage,
  languageSettings,
  matchLanguage,
  switchLanguage,
  takeLanguageChosenBeforeLogin,
} from './language';

/**
 * Keeps the UI language and the logged-in user's profile language in step. The profile wins
 * (it follows the user across devices), except right after a choice made on the login page.
 * The server sends e-mails and push notifications in the profile language.
 */
@Injectable({ providedIn: 'root' })
export class UserLanguageService {
  private readonly http = inject(HttpClient);
  private readonly contextStore = inject(ContextStoreService);

  /** Call once at startup. */
  public syncWithProfile(): void {
    this.contextStore
      .getCurrentUser$()
      .pipe(
        filter((user): user is Employee => !!user),
        distinctUntilChanged((a, b) => a._id === b._id)
      )
      .subscribe((user) => {
        const saved = matchLanguage(user.language, languageSettings().languages);
        if (takeLanguageChosenBeforeLogin() || !saved) {
          if (user.language !== currentLanguage()) {
            this.save(currentLanguage()).subscribe();
          }
        } else if (saved !== currentLanguage()) {
          switchLanguage(saved);
        }
      });
  }

  /** Switches the UI language, saving it to the profile when someone is logged in. */
  public select(language: string): void {
    if (!this.contextStore.getCurrentUser()) {
      switchLanguage(language, { chosenBeforeLogin: true });
      return;
    }
    this.save(language)
      .pipe(first())
      .subscribe({ complete: () => switchLanguage(language) });
  }

  private save(language: string): Observable<unknown> {
    return this.http.put(`${environment.baseUrl}/users/current/language`, { language }).pipe(catchError(() => EMPTY)); // the device keeps the choice even if saving fails
  }
}

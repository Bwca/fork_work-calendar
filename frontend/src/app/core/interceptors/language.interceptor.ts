import { HTTP_INTERCEPTORS, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable, Provider } from '@angular/core';
import { Observable } from 'rxjs';

import { currentLanguage } from '../i18n/language';

/** Tells the backend the UI language, so reference data (positions, departments, ...) comes localized. */
@Injectable()
export class LanguageInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const language = currentLanguage();
    return language ? next.handle(req.clone({ setHeaders: { 'Accept-Language': language } })) : next.handle(req);
  }
}

export const LanguageInterceptorProvider: Provider = {
  provide: HTTP_INTERCEPTORS,
  useClass: LanguageInterceptor,
  multi: true,
};

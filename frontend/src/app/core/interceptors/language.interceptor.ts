import { HTTP_INTERCEPTORS, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { inject, Injectable, Provider } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';

import { getInitialLanguage } from '../i18n/language';

/** Tells the backend the UI language, so reference data (positions, departments, ...) comes localized. */
@Injectable()
export class LanguageInterceptor implements HttpInterceptor {
  private readonly translate = inject(TranslateService);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const language = this.translate.getCurrentLang() ?? getInitialLanguage();
    return next.handle(req.clone({ setHeaders: { 'Accept-Language': language } }));
  }
}

export const LanguageInterceptorProvider: Provider = {
  provide: HTTP_INTERCEPTORS,
  useClass: LanguageInterceptor,
  multi: true,
};

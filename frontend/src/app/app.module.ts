import { LayoutModule } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { APP_INITIALIZER, LOCALE_ID, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import { ServiceWorkerModule } from '@angular/service-worker';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { firstValueFrom } from 'rxjs';
import { environment } from '../environments/environment';
import { AppComponent } from './app.component';
import { CoreModule } from './core/core.module';
import { AuthInterceptorProvider } from './core/interceptors/auth.interceptor';
import { LanguageInterceptorProvider } from './core/interceptors/language.interceptor';
import { AuthApiService } from './core/services/auth-api.service';
import { CustomDateAdapter } from './core/services/custom-date-adapter.service';
import { currentLanguage, languageSettings } from './core/i18n/language';
import { LoginModule } from './login/login.module';
import { PeopleModule } from './people/people.module';
import { PresenseModule } from './presense/presense.module';
import { ProfileModule } from './profile/profile.module';
import { ProjectsTeamsModule } from './projects-teams/projects-teams.module';
import { AppRoutingModule } from './routing/app-routing.module';
import { AppLoadService } from './shared/services/app-load.service';
import { SharedModule } from './shared/shared.module';
import { TeamPresenseModule } from './team-presense/team-presense.module';

export function onInit(appLoadService: AppLoadService) {
  return () => appLoadService.initializeApp();
}

/** Loads the translations before the first render, so TranslateService.instant() works in code. */
export function loadTranslations(translate: TranslateService) {
  return async () => {
    const { defaultLanguage } = languageSettings();
    translate.setFallbackLang(defaultLanguage);
    try {
      await firstValueFrom(translate.use(currentLanguage()));
    } catch {
      console.error(`No translations for "${currentLanguage()}": add assets/i18n/${currentLanguage()}.json`);
      await firstValueFrom(translate.use(defaultLanguage));
    }
  };
}

@NgModule({
  declarations: [AppComponent],
  exports: [],
  bootstrap: [AppComponent],
  imports: [
    BrowserModule,
    LoginModule,
    CoreModule,
    PresenseModule,
    ProfileModule,
    TeamPresenseModule,
    ProjectsTeamsModule,
    CommonModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    FormsModule,
    LayoutModule,
    ReactiveFormsModule,
    SharedModule,
    RouterModule,
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: environment.production,
      registrationStrategy: 'registerImmediately',
    }),
    PeopleModule,
  ],
  providers: [
    // initLanguage() (main.ts) has picked the language and registered its locale data by now.
    { provide: MAT_DATE_LOCALE, useFactory: currentLanguage },
    { provide: LOCALE_ID, useFactory: currentLanguage },
    provideTranslateService({
      loader: provideTranslateHttpLoader({ prefix: './assets/i18n/', suffix: '.json', useHttpBackend: true }),
    }),
    { provide: APP_INITIALIZER, useFactory: loadTranslations, deps: [TranslateService], multi: true },
    AuthApiService,
    AppLoadService,
    AuthInterceptorProvider,
    LanguageInterceptorProvider,
    { provide: APP_INITIALIZER, useFactory: onInit, deps: [AppLoadService], multi: true },
    { provide: DateAdapter, useClass: CustomDateAdapter },
    provideHttpClient(withXhr(), withInterceptorsFromDi()),
  ],
})
export class AppModule {}

import { Component, HostBinding, OnDestroy, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { UserLanguageService } from './core/i18n/user-language.service';
import { Title } from '@angular/platform-browser';
import { NavigationStart, Router } from '@angular/router';
import { SwPush } from '@angular/service-worker';

import moment from 'moment';
import { combineLatest, EMPTY, from, Subscription } from 'rxjs';
import { catchError, filter, switchMap } from 'rxjs/operators';

import { ConfigurationApiService } from './core/services/configuration-api.service';
import { GitInfoService } from './core/services/git-info.service';
import { PushApiService } from './core/services/push-api.service';
import { ContextStoreService } from './core/store/context-store.service';
import { Employee } from './shared/models/employee.model';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly translate = inject(TranslateService);
  private readonly userLanguage = inject(UserLanguageService);

  public userSession: string;
  public subscription = new Subscription();

  public currentUser: Employee;
  constructor(
    private title: Title,
    private gitInfo: GitInfoService,
    private contextStoreService: ContextStoreService,
    private configurationApi: ConfigurationApiService,
    private swPush: SwPush,
    private pushApi: PushApiService,
    private route: Router
  ) {}

  @HostBinding('class.thirdSeptember') isThirdSeptember = false;

  ngOnInit() {
    this.userLanguage.syncWithProfile();
    this.getSettings();
    this.initWebPush();
    this.thirdSeptemberAnimations();

    this.contextStoreService.settings$.subscribe((s) => this.addGitVersionToPageTitle(s?.TITLE));
  }

  /** Sends the last time online to the backend */

  private thirdSeptemberAnimations() {
    const now = moment();
    const isThirdSeptember = now.date() === 3 && now.month() === 8;

    if (isThirdSeptember) {
      this.subscription.add(
        this.route.events.pipe(filter((event) => event instanceof NavigationStart)).subscribe(() => {
          this.isThirdSeptember = !this.isThirdSeptember;
        })
      );
    }
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  private initWebPush() {
    combineLatest([this.contextStoreService.getCurrentUser$(), this.contextStoreService.settings$])
      .pipe(
        filter(() => this.swPush.isEnabled),
        filter(([user, config]) => !!user && !!config && config.FEATURE_WEB_PUSH === 'YES'),
        switchMap(([user, config]) =>
          from(this.swPush.requestSubscription({ serverPublicKey: config.PUSH_PUBLIC_KEY }))
        ),
        switchMap((sub) =>
          this.pushApi.createSubscription(this.contextStoreService.getCurrentUser().mailNickname, sub)
        ),
        catchError((err) => {
          console.log(err);
          return EMPTY;
        })
      )
      .subscribe();
  }

  private getSettings() {
    this.configurationApi.loadSettings().subscribe((res) => this.contextStoreService.settings$.next(res));
  }

  /** Adds the version to the page title */
  private addGitVersionToPageTitle(title: string): void {
    const currentTitle = title || this.title.getTitle();

    this.gitInfo.getVersionAsString().subscribe((version) => {
      this.title.setTitle(this.translate.instant('app.titleWithVersion', { title: currentTitle, version }));
    });
  }
}

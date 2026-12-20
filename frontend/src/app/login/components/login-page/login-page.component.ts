import { ChangeDetectorRef, Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { filter } from 'rxjs/operators';
import { AuthApiService } from '../../../core/services/auth-api.service';
import { ContextStoreService } from '../../../core/store/context-store.service';
import { SettingsModel } from '../../../shared/models/settings.model';
import { LoginService } from '../../services/login.service';

@Component({
  selector: 'app-login-page',
  templateUrl: './login-page.component.html',
  styleUrls: ['./login-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LoginPageComponent implements OnInit {
  private readonly translate = inject(TranslateService);

  public loginForm: UntypedFormGroup;
  public settings$: Observable<SettingsModel>;

  constructor(
    private authService: AuthApiService,
    private contextStoreService: ContextStoreService,
    private loginService: LoginService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.initForm();
    this.settings$ = this.contextStoreService.settings$.pipe(filter((s) => !!s));
    /** Искуственное обнаружение изменений, чтоб подхватилось браузерное автозаполнение */
    setTimeout(() => this.cdr.detectChanges(), 150);
  }

  public login() {
    const info = this.loginForm.value;
    info.username = info.username.toLowerCase();
    this.authService.login(info).subscribe(
      (res) => this.loginService.onSuccessedLogin(res),
      (err) => this.loginService.onError(this.translate.instant('login.invalidCredentials'))
    );
  }

  private initForm(): void {
    this.loginForm = new UntypedFormGroup({
      username: new UntypedFormControl(null, Validators.required),
      password: new UntypedFormControl(null, Validators.required),
    });
  }
}

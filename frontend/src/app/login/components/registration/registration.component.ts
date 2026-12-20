import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { switchMap } from 'rxjs/operators';
import { AuthApiService } from '../../../core/services/auth-api.service';
import { LoginService } from '../../services/login.service';

@Component({
  selector: 'app-registration',
  templateUrl: './registration.component.html',
  styleUrls: ['./registration.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RegistrationComponent implements OnInit {
  private readonly translate = inject(TranslateService);

  public registrationForm: UntypedFormGroup;

  constructor(
    private authService: AuthApiService,
    private loginService: LoginService
  ) {}

  ngOnInit() {
    this.initForm();
  }
  public registry() {
    const formData = this.registrationForm.value;
    const credentials = {
      username: formData.username,
      password: formData.password,
      name: `${formData.lastName} ${formData.firstName}`,
    };
    this.authService
      .registration(credentials)
      .pipe(switchMap(() => this.authService.login({ username: credentials.username, password: credentials.password })))
      .subscribe(
        (res) => this.loginService.onSuccessedLogin(res),
        () => this.loginService.onError(this.translate.instant('registration.error'))
      );
  }

  private initForm(): void {
    this.registrationForm = new UntypedFormGroup({
      username: new UntypedFormControl(null, Validators.required),
      password: new UntypedFormControl(null, Validators.required),
      firstName: new UntypedFormControl(null, Validators.required),
      lastName: new UntypedFormControl(null, Validators.required),
    });
  }
}

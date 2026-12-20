import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';

import { TokensPayload } from 'src/app/shared/models/tokens-payload.model';

import { ContextStoreService } from '../../core/store/context-store.service';
import { SnackbarService } from '../../shared/services/snackbar.service';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private readonly translate = inject(TranslateService);

  constructor(
    private contextStoreService: ContextStoreService,
    private router: Router,
    private snackbar: SnackbarService
  ) {}

  onSuccessedLogin(res: TokensPayload): void {
    localStorage.setItem('Authorization', res.accessToken);
    localStorage.setItem('RefreshToken', res.refreshToken);
    this.contextStoreService.setCurrentUser(res.user);
    this.router.navigate(['presence', res?.user?.mailNickname]);
  }

  onError(errText = this.translate.instant('common.error')) {
    this.snackbar.showErrorSnackBar(errText);
  }

  onLogOut(): void {
    localStorage.removeItem('Authorization');
    localStorage.removeItem('RefreshToken');
    this.contextStoreService.setCurrentUser(null);
    this.router.navigate(['login']);
  }

  onTokenRefresh({ accessToken, refreshToken }: TokensPayload): void {
    localStorage.setItem('Authorization', accessToken);
    localStorage.setItem('RefreshToken', refreshToken);
  }
}

import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { Observable } from 'rxjs';
import { filter, tap } from 'rxjs/operators';

import { ContextStoreService } from '../store/context-store.service';

@Injectable({
  providedIn: 'root',
})
export class IsAdminGuardService {
  constructor(
    public contextStoreService: ContextStoreService,
    public router: Router
  ) {}

  public canActivate(): Observable<boolean> {
    return this.contextStoreService.isCurrentUserAdmin$().pipe(
      tap((u) => {
        if (!u) {
          this.router.navigate(['team-presence']);
        }
      }),
      filter((u) => !!u)
    );
  }
}

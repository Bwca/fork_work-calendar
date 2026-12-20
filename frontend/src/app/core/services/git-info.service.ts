import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import moment from 'moment';
import { BehaviorSubject, interval, Observable, of } from 'rxjs';
import { catchError, filter, map, switchMap, tap } from 'rxjs/operators';

/** Git info about the build's last commit */
@Injectable({
  providedIn: 'root',
})
export class GitInfoService {
  private initializationTimestamp = moment().format('YYYY-MM-DD HH:mm:SS');
  private version$ = new BehaviorSubject(null);
  private isVersionUpdated$ = new BehaviorSubject(false);

  constructor(private http: HttpClient) {
    this.http
      .get<any>('assets/git-info.json')
      .pipe(
        tap((version) => {
          this.version$.next(version.git);
          this.addGitInfoToConsole();
        }),
        switchMap(() => interval(2 * 60 * 1000)),
        switchMap(() => this.http.get('assets/git-info.json').pipe(catchError((err) => of(err))))
      )
      .subscribe((res: any) => {
        if (res.sha && this.version$.getValue().git.sha !== res.git.sha) {
          this.isVersionUpdated$.next(true);
        }
      });
  }

  /** Whether a newer version has been deployed */
  public checkIsVersionUpdated(): Observable<boolean> {
    return this.isVersionUpdated$;
  }

  /** Resets the version check */
  public removeVersionUpdated(): void {
    this.isVersionUpdated$.next(false);
  }

  /** The info as a string */
  public getVersionAsString(): Observable<string> {
    return this.version$.pipe(
      filter((v) => !!v),
      map((version) => {
        const date = moment(version.committerDate);
        const result = `${date.format('DD.MM.YYYY HH:mm:ss')}`;

        return result;
      })
    );
  }

  /** Makes the git info available from the browser console */
  private addGitInfoToConsole(): void {
    window['gitInfo'] = () => {
      const info = {
        ...this.version$.getValue(),
        app: {
          initializationTimestamp: this.initializationTimestamp,
        },
      };
      console.log(info);
    };
  }
}

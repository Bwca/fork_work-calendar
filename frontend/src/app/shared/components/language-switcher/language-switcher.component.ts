import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { currentLanguage, languageSettings } from '../../../core/i18n/language';
import { UserLanguageService } from '../../../core/i18n/user-language.service';

@Component({
  selector: 'app-language-switcher',
  templateUrl: './language-switcher.component.html',
  styleUrls: ['./language-switcher.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class LanguageSwitcherComponent {
  private readonly userLanguage = inject(UserLanguageService);

  public readonly languages = languageSettings().languages;
  public readonly current = currentLanguage();

  public select(language: string): void {
    if (language !== this.current) {
      this.userLanguage.select(language);
    }
  }
}

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { Language, SUPPORTED_LANGUAGES, switchLanguage } from '../../../core/i18n/language';

@Component({
  selector: 'app-language-switcher',
  templateUrl: './language-switcher.component.html',
  styleUrls: ['./language-switcher.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class LanguageSwitcherComponent {
  private readonly translate = inject(TranslateService);

  public readonly languages = SUPPORTED_LANGUAGES;
  public readonly current = this.translate.getCurrentLang() as Language;

  public select(language: Language): void {
    if (language !== this.current) {
      switchLanguage(language);
    }
  }
}

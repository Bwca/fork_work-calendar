// Date and number formats for this UI language, loaded on demand by loadLocaleData().
// Moment includes English, so only Angular's locale data is registered.
import { registerLocaleData } from '@angular/common';
import localeData from '@angular/common/locales/en';

registerLocaleData(localeData);

import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

import { I18nService } from './i18n.service';
import { Language, requestLanguage, resolveLanguage } from './language';

/** The first supported language of an Accept-Language header, by quality and order. */
export function languageFromHeader(header: string | undefined): Language | null {
  const tags = (header ?? '')
    .split(',')
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      return { tag, index, quality: q ? Number(q.slice(2)) : 1 };
    })
    .filter(({ tag, quality }) => tag && quality > 0)
    .sort((a, b) => b.quality - a.quality || a.index - b.index);

  for (const { tag } of tags) {
    const language = resolveLanguage(tag);
    if (language) {
      return language;
    }
  }
  return null;
}

/** Runs the rest of the request with its language available through currentRequestLanguage(). */
@Injectable()
export class LanguageMiddleware implements NestMiddleware {
  constructor(private i18n: I18nService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const language = languageFromHeader(req.headers['accept-language']) ?? this.i18n.language;
    requestLanguage.run(language, next);
  }
}

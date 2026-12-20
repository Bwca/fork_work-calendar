import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

import { languageSettings, requestLanguage, resolveLanguage } from './language';

/** The first configured language of an Accept-Language header, by quality and order. */
export function languageFromHeader(header: string | undefined): string | null {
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
  use(req: Request, res: Response, next: NextFunction): void {
    const language = languageFromHeader(req.headers['accept-language']) ?? languageSettings().defaultLanguage;
    requestLanguage.run(language, next);
  }
}

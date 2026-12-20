import { Injectable } from '@nestjs/common';
import { ClassConstructor, plainToInstance } from 'class-transformer';

/**
 * Mongoose documents expose nested paths through getters that break when class-transformer walks
 * them, so documents are turned into plain objects first, also inside arrays and plain objects.
 */
function toPlain(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(toPlain);
  }
  const doc = value as { toObject?: (options: object) => unknown };
  if (typeof doc?.toObject === 'function') {
    return doc.toObject({ virtuals: true, flattenMaps: true });
  }
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, toPlain(child)]));
  }
  return value;
}

@Injectable()
export class CustomMapper {
  map<TOut, TIn>(clazz: ClassConstructor<TOut>, entity: TIn): TOut {
    return plainToInstance(clazz, toPlain(entity), { excludeExtraneousValues: true });
  }

  mapArray<TOut, TIn>(clazz: ClassConstructor<TOut>, entities: TIn[]): TOut[] {
    return entities.map((e) => this.map(clazz, e));
  }
}

import { Injectable } from '@nestjs/common';
import { ClassConstructor, plainToInstance } from 'class-transformer';

@Injectable()
export class CustomMapper {
  map<TOut, TIn>(clazz: ClassConstructor<TOut>, entity: TIn): TOut {
    return plainToInstance(clazz, entity, { excludeExtraneousValues: true });
  }

  mapArray<TOut, TIn>(clazz: ClassConstructor<TOut>, entities: TIn[]): TOut[] {
    return entities.map(e => this.map(clazz, e));
  }
}

import { Controller } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CustomMapper } from '../shared/services/custom-mapper.service';
import { DictionaryBaseController } from './dictionary-base.controller';
import { SubdivisionService } from './services/subdivision.service';

@ApiBearerAuth()
@ApiTags('Subdivision')
@Controller('subdivision')
export class SubdivisionController extends DictionaryBaseController {
  constructor(subdivisionService: SubdivisionService, mapper: CustomMapper) {
    super(subdivisionService, mapper, true);
  }
}

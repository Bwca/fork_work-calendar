import { Controller } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CustomMapper } from '../shared/services/custom-mapper.service';
import { DictionaryBaseController } from './dictionary-base.controller';
import { ProjectOfficeService } from './services/project-office.service';

@ApiBearerAuth()
@ApiTags('Project office')
@Controller('projectOffice')
export class ProjectOfficeController extends DictionaryBaseController {
  constructor(projectOffiveService: ProjectOfficeService, mapper: CustomMapper) {
    super(projectOffiveService, mapper, true);
  }
}

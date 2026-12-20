import { Controller } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CustomMapper } from '../shared/services/custom-mapper.service';
import { DictionaryBaseController } from './dictionary-base.controller';
import { ProjectService } from './services/project.service';

@ApiBearerAuth()
@ApiTags('Project')
@Controller('project')
export class ProjectController extends DictionaryBaseController {
  constructor(projectService: ProjectService, mapper: CustomMapper) {
    super(projectService, mapper);
  }
}

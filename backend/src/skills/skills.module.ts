import { SharedModule } from '../shared/shared.module';
import { Module } from '@nestjs/common';
import { EntityModule } from '../entity/entity.module';
import { FileStorageModule } from '../file-storage/file-storage.module';
import { SkillsController } from './skills.controller';
import { SkillsService } from './skills.service';

@Module({
  imports: [EntityModule, FileStorageModule, SharedModule],
  controllers: [SkillsController],
  providers: [SkillsService],
})
export class SkillsModule {}

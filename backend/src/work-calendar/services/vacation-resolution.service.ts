import { Injectable, NotAcceptableException, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Config } from '../../config/config';
import { AttachmentEntity, TaskEntity } from '../../entity/entities/task.entity';
import { FileStorageService } from '../../file-storage/services/file-storage.service';
import { TaskService } from './task.service';

@Injectable()
export class VacationResolutionService {
  private readonly resolutionsFolderName = 'resolutions/';

  constructor(
    private taskService: TaskService,
    private fileStorage: FileStorageService,
    private config: Config
  ) {}

  async getFileByTaskId(taskId: string): Promise<{ name: string; file: Buffer }> {
    try {
      const task = await this.taskService.getTaskById(taskId);
      const file = await this.fileStorage.getObject(`${this.resolutionsFolderName}${task.attachment.fileName}`);

      return {
        name: task.attachment.originalName,
        file,
      };
    } catch (e) {
      throw new NotFoundException('File not found');
    }
  }

  async updateTaskResolutionById(taskId: string, file): Promise<TaskEntity> {
    if (this.config.FEATURE_FILE_STORAGE === 'YES' && !file) {
      throw new NotAcceptableException('A file must be attached');
    }

    const task = await this.taskService.getTaskById(taskId);

    if (!task) {
      throw new NotFoundException('Data not found');
    }

    const attachment = await this.saveFileAndCreateAttachmentEntity(file);

    return await this.taskService.udpdateOne(taskId, { attachment, approved: true });
  }

  private async saveFileAndCreateAttachmentEntity(file?): Promise<AttachmentEntity> {
    if (!file) {
      return null;
    }

    const fileName = randomUUID();

    try {
      await this.fileStorage.putObject(`${this.resolutionsFolderName}${fileName}`, file.buffer);
    } catch (e) {
      throw new NotAcceptableException('Failed to upload the file');
    }

    return {
      fileName,
      originalName: file.originalname,
    };
  }
}

import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { DEFAULT_LANGUAGE } from '../i18n/language';
import { toLocalizedText } from '../i18n/localized-text';
import { CustomMapper } from '../shared/services/custom-mapper.service';
import { SkillsDto, SkillsInputDto } from './dto/skills.dto';
import { SkillsService } from './skills.service';

const encodeUrl = require('encodeurl');

@Controller('skills')
export class SkillsController {
  constructor(
    private skillsService: SkillsService,
    private mapper: CustomMapper
  ) {}

  @Get(':id')
  async getSkillById(@Param('id') id: string): Promise<SkillsDto> {
    return this.mapper.map(SkillsDto, await this.skillsService.getOneSkill(id));
  }

  @Get()
  async getSkills(): Promise<SkillsDto[]> {
    return this.mapper.mapArray(SkillsDto, await this.skillsService.getSkills());
  }

  @Get('/logo/:name')
  async getLogo(@Res() res: Response, @Param('name') name: string) {
    const logo = await this.skillsService.getLogo(name);

    res
      .set('content-disposition', `attachment; filename="${encodeUrl(name)}"`)
      .status(HttpStatus.OK)
      .send(logo);
  }

  @Post()
  async createSkill(@Body() skill: SkillsInputDto): Promise<SkillsDto> {
    const input = this.toInput(skill);
    if (!input.name?.[DEFAULT_LANGUAGE]) {
      throw new BadRequestException(`names.${DEFAULT_LANGUAGE} is required`);
    }
    return this.mapper.map(SkillsDto, await this.skillsService.createSkill(input));
  }

  @Put(':id')
  async updateSkill(@Param('id') id: string, @Body() skill: SkillsInputDto): Promise<SkillsDto> {
    const input = this.toInput(skill);
    if (input.name && !input.name[DEFAULT_LANGUAGE]) {
      throw new BadRequestException(`names.${DEFAULT_LANGUAGE} is required`);
    }
    return this.mapper.map(SkillsDto, await this.skillsService.updateSkill(id, input));
  }

  @Post('/logo')
  @UseInterceptors(FileInterceptor('file'))
  async uploadLogo(@UploadedFile() file): Promise<void> {
    await this.skillsService.saveLogo(file);
  }

  @Delete('logo/:name')
  deleteLogo(@Param('name') name: string): Promise<void> {
    return this.skillsService.deleteLogo(name);
  }

  @Delete(':id')
  deleteSkill(@Param('id') id: string): Promise<void> {
    return this.skillsService.deleteSkill(id);
  }

  /** Keeps only the fields sent, so a logo-only update doesn't clear the texts. */
  private toInput(skill: SkillsInputDto) {
    return {
      ...(skill.logoName !== undefined && { logoName: skill.logoName }),
      ...(skill.names !== undefined && { name: toLocalizedText(skill.names) }),
      ...(skill.hints !== undefined && { hint: toLocalizedText(skill.hints) }),
    };
  }
}

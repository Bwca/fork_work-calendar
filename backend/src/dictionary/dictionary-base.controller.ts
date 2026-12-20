import { BadRequestException, Body, Delete, Get, NotFoundException, Param, Post, Put } from '@nestjs/common';
import { ClassConstructor } from 'class-transformer';
import { Document } from 'mongoose';

import { currentRequestLanguage, DEFAULT_LANGUAGE } from '../i18n/language';
import { toLocalizedText } from '../i18n/localized-text';
import { CustomMapper } from '../shared/services/custom-mapper.service';
import { DictionaryInputDto } from './dto/dictionary-input.dto';
import { DictionaryDto } from './dto/dictionary.dto';
import { LocalizedDictionaryDto } from './dto/localized-dictionary.dto';
import { DictionaryBaseService, DictionaryRecord } from './services/dictionary-base.service';

type DictionaryOutput = DictionaryDto | LocalizedDictionaryDto;

/**
 * CRUD for a dictionary. Translatable dictionaries (localized = true) store `name` as { ru, en }
 * and answer with the name in the request's language; projects keep a single name.
 */
export class DictionaryBaseController {
  constructor(
    private apiService: DictionaryBaseService,
    private mapper: CustomMapper,
    private readonly localized = false
  ) {}

  private get dto(): ClassConstructor<DictionaryOutput> {
    return this.localized ? LocalizedDictionaryDto : DictionaryDto;
  }

  @Get()
  async getAll(): Promise<DictionaryOutput[]> {
    const result = this.mapper.mapArray(this.dto, await this.apiService.getAll());
    const language = currentRequestLanguage();
    return result.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? '', language));
  }

  @Get('/:id')
  async getById(@Param('id') id): Promise<DictionaryOutput> {
    const result = await this.apiService.getById(id);

    if (!result) {
      throw new NotFoundException('Record not found');
    }

    return this.map(result);
  }

  @Post()
  async add(@Body() request: DictionaryInputDto): Promise<DictionaryOutput> {
    const result = await this.apiService.add(this.toRecord(request));

    if (!result) {
      throw new NotFoundException('Failed to save');
    }

    return this.map(result);
  }

  @Put()
  async update(@Body() request: DictionaryInputDto): Promise<DictionaryOutput> {
    const result = await this.apiService.update(this.toRecord(request));

    if (!result) {
      throw new NotFoundException('Failed to update');
    }

    return this.map(result);
  }

  @Delete('/:id')
  async delete(@Param('id') id): Promise<DictionaryOutput> {
    const result = await this.apiService.delete(id);

    return this.map(result);
  }

  private map(entity: Document): DictionaryOutput {
    return this.mapper.map(this.dto, entity);
  }

  private toRecord(request: DictionaryInputDto): DictionaryRecord {
    if (!this.localized) {
      return { _id: request._id, name: request.name };
    }
    const names = toLocalizedText(request.names ?? request.name);
    if (!names[DEFAULT_LANGUAGE]) {
      throw new BadRequestException(`names.${DEFAULT_LANGUAGE} is required`);
    }
    return { _id: request._id, name: names };
  }
}

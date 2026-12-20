import { Document, Model } from 'mongoose';
import { LocalizedText } from '../../i18n/localized-text';

/** What gets stored: a single name for projects, names per language for the other dictionaries. */
export interface DictionaryRecord {
  _id?: string;
  name: string | LocalizedText;
}

export class DictionaryBaseService {
  constructor(private readonly entity: Model<Document>) {}

  async getAll(): Promise<Document[]> {
    const result = await this.entity.find().sort({ name: 'asc' }).exec();

    return result;
  }

  async getById(id: string): Promise<Document> {
    const result = await this.entity.findById(id).exec();
    return result;
  }

  async add(request: DictionaryRecord): Promise<Document> {
    const result = await this.entity.create(request);
    return result.save();
  }

  async update(request: DictionaryRecord): Promise<Document> {
    await this.entity.findByIdAndUpdate(request._id, request);
    return await this.entity.findById(request._id);
  }

  async delete(id: number): Promise<Document> {
    return await this.entity.findByIdAndDelete(id);
  }
}

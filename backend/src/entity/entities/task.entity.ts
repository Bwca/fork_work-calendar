import { Document } from 'mongoose';

export interface TaskEntity extends Document {
  comment: string;
  dateEnd: string;
  dateStart: string;
  dtCreated: string;
  /** Login of the employee the entry belongs to */
  employee: string;
  type: string;
  approved: boolean;
  /** Login of the employee who created the entry */
  employeeCreated: string;
  /** Attached file */
  attachment: AttachmentEntity;
}

export interface AttachmentEntity {
  fileName: string;
  originalName: string;
}

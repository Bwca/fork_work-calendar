/** A file picked in app-file-input, sent to the API services as multipart form data. */
export interface InputFile {
  id?: number;
  file?: File;
  /** Data URL of an image file, for the preview. */
  preview?: string;
}

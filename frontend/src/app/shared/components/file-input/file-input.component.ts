import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  forwardRef,
  Input,
  Output,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import { InputFile } from '../../models/input-file.model';

/**
 * Drop zone / file picker. Its form value is an array of InputFile;
 * each accepted file is also emitted through `acceptedFile`.
 */
@Component({
  selector: 'app-file-input',
  templateUrl: './file-input.component.html',
  styleUrls: ['./file-input.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FileInputComponent), multi: true }],
  standalone: false,
})
export class FileInputComponent implements ControlValueAccessor {
  @Input() fileLimit = 1;
  /** Same syntax as the `accept` attribute, e.g. "image/*". */
  @Input() fileAccept = '';
  @Input() disabled = false;

  @Output() acceptedFile = new EventEmitter<InputFile>();

  public files: InputFile[] = [];
  public isDragOver = false;

  private nextId = 0;
  private onChange: (value: InputFile[]) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private cdr: ChangeDetectorRef) {}

  writeValue(value: unknown): void {
    this.files = Array.isArray(value) ? value : [];
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: InputFile[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  public get canAdd(): boolean {
    return !this.disabled && this.files.length < this.fileLimit;
  }

  public onPicked(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.addFiles(input.files);
    input.value = '';
  }

  public onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = this.canAdd;
  }

  public onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
    this.addFiles(event.dataTransfer?.files);
  }

  public remove(file: InputFile): void {
    this.files = this.files.filter((f) => f !== file);
    this.emitValue();
  }

  private addFiles(list: FileList | null | undefined): void {
    if (!list || !this.canAdd) {
      return;
    }

    const accepted = Array.from(list)
      .filter((file) => this.isAccepted(file))
      .slice(0, this.fileLimit - this.files.length)
      .map((file) => ({ id: this.nextId++, file }) as InputFile);

    if (!accepted.length) {
      return;
    }

    this.files = [...this.files, ...accepted];
    this.emitValue();
    accepted.forEach((inputFile) => {
      this.acceptedFile.emit(inputFile);
      this.loadPreview(inputFile);
    });
  }

  private emitValue(): void {
    this.onTouched();
    this.onChange(this.files);
    this.cdr.markForCheck();
  }

  private loadPreview(inputFile: InputFile): void {
    if (!inputFile.file.type.startsWith('image/')) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      inputFile.preview = reader.result as string;
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(inputFile.file);
  }

  private isAccepted(file: File): boolean {
    if (!this.fileAccept) {
      return true;
    }
    return this.fileAccept.split(',').some((rule) => {
      const pattern = rule.trim().toLowerCase();
      if (pattern.startsWith('.')) {
        return file.name.toLowerCase().endsWith(pattern);
      }
      if (pattern.endsWith('/*')) {
        return file.type.startsWith(pattern.slice(0, -1));
      }
      return file.type === pattern;
    });
  }
}

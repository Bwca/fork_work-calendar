import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';

import { InputFile } from '../../models/input-file.model';
import { FileInputComponent } from './file-input.component';

@Component({
  template: `
    <app-file-input
      [(ngModel)]="files"
      [fileLimit]="limit"
      fileAccept="image/*"
      (acceptedFile)="accepted.push($event)"
    ></app-file-input>
  `,
  standalone: false,
})
class HostComponent {
  files: InputFile[] = [];
  limit = 1;
  accepted: InputFile[] = [];
}

describe('FileInputComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  function pick(...files: File[]) {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[type=file]');
    Object.defineProperty(input, 'files', { value: files, configurable: true });
    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [FileInputComponent, HostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('adds an accepted file to the model and emits it', () => {
    const logo = new File(['x'], 'logo.png', { type: 'image/png' });
    pick(logo);

    expect(host.files.map((f) => f.file)).toEqual([logo]);
    expect(host.accepted.map((f) => f.file)).toEqual([logo]);
  });

  it('ignores files that do not match fileAccept', () => {
    pick(new File(['x'], 'notes.txt', { type: 'text/plain' }));

    expect(host.files).toEqual([]);
    expect(host.accepted).toEqual([]);
  });

  it('hides the drop zone once fileLimit is reached and shows it again after removal', () => {
    pick(new File(['x'], 'a.png', { type: 'image/png' }));
    expect(fixture.nativeElement.querySelector('.drop-zone')).toBeNull();

    fixture.nativeElement.querySelector('.remove').click();
    fixture.detectChanges();

    expect(host.files).toEqual([]);
    expect(fixture.nativeElement.querySelector('.drop-zone')).not.toBeNull();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AvatarComponent } from './avatar.component';

describe('AvatarComponent', () => {
  let fixture: ComponentFixture<AvatarComponent>;

  function render(inputs: { src?: string; value?: string; size?: number | string }) {
    Object.entries(inputs).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('.avatar-circle') as HTMLElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ declarations: [AvatarComponent] }).compileComponents();
    fixture = TestBed.createComponent(AvatarComponent);
  });

  it('shows initials on a colour derived from the text when there is no image', () => {
    const circle = render({ value: 'ИИ', size: 60 });

    expect(circle.textContent.trim()).toBe('ИИ');
    expect(circle.querySelector('img')).toBeNull();
    expect(circle.style.width).toBe('60px');
    expect(circle.style.fontSize).toBe('20px');
    expect(circle.style.backgroundColor).not.toBe('');
  });

  it('gives the same text the same colour', () => {
    const first = render({ value: 'АБ' }).style.backgroundColor;
    const other = TestBed.createComponent(AvatarComponent);
    other.componentRef.setInput('value', 'АБ');
    other.detectChanges();

    expect(other.nativeElement.querySelector('.avatar-circle').style.backgroundColor).toBe(first);
  });

  it('shows the image and falls back to initials when it fails to load', () => {
    const circle = render({ src: '/avatar.png', value: 'ИИ' });
    const img = circle.querySelector('img');
    expect(img.getAttribute('src')).toBe('/avatar.png');

    img.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(circle.querySelector('img')).toBeNull();
    expect(circle.textContent.trim()).toBe('ИИ');
  });
});

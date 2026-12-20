import { ChangeDetectionStrategy, Component, Input, OnChanges } from '@angular/core';

/** Palette the previous avatar library used; kept so users keep their colours. */
const AVATAR_COLORS = ['#1abc9c', '#3498db', '#f1c40f', '#8e44ad', '#e74c3c', '#d35400', '#2c3e50', '#7f8c8d'];

/**
 * Round avatar: shows the image from `src`, or `value` (initials) on a colour
 * derived from the text when there is no image or it fails to load.
 */
@Component({
  selector: 'app-avatar',
  templateUrl: './avatar.component.html',
  styleUrls: ['./avatar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class AvatarComponent implements OnChanges {
  @Input() src: string;
  @Input() value = '';
  @Input() size: number | string = 50;

  public imageFailed = false;
  public background: string;

  public get sizePx(): number {
    return Number(this.size) || 50;
  }

  ngOnChanges(): void {
    this.imageFailed = false;
    this.background = AVATAR_COLORS[this.hash(this.value || '') % AVATAR_COLORS.length];
  }

  public onImageError(): void {
    this.imageFailed = true;
  }

  private hash(text: string): number {
    let sum = 0;
    for (let i = 0; i < text.length; i++) {
      sum += text.charCodeAt(i);
    }
    return sum;
  }
}

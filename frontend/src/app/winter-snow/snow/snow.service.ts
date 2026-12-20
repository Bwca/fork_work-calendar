import { Injectable, OnDestroy } from '@angular/core';
import Snowflakes from 'magic-snowflakes';

@Injectable()
export class SnowService implements OnDestroy {
  private readonly snowflakes = new Snowflakes();

  ngOnDestroy(): void {
    this.snowflakes.destroy();
  }
}
